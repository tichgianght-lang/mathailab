/*
 * Lịch thi & kiểm tra và ghi chú theo ngày. Mỗi con một bản riêng trong hồ sơ của con:
 * students/{sid}/exams/{id}, students/{sid}/calnotes/{id}. Chỉ bố mẹ ghi; không xóa (cancelled = true).
 */
import { collection, doc, onSnapshot, writeBatch, type Unsubscribe } from 'firebase/firestore';
import { db } from './firebase';
import type { Student } from './model';
import { vnDateOf, type Task } from './tasks';

export type ExamKind = '15p' | '1-tiet' | 'giua-ky' | 'cuoi-ky' | 'thi-ngoai' | 'khac';
export const EXAM_KINDS: { id: ExamKind; label: string }[] = [
  { id: '15p', label: 'Kiểm tra 15 phút' },
  { id: '1-tiet', label: 'Kiểm tra 1 tiết' },
  { id: 'giua-ky', label: 'Thi giữa kỳ' },
  { id: 'cuoi-ky', label: 'Thi cuối kỳ' },
  { id: 'thi-ngoai', label: 'Thi ngoài (IC3, VioEdu, UMS…)' },
  { id: 'khac', label: 'Khác' },
];
export const kindLabel = (k: string) => EXAM_KINDS.find((x) => x.id === k)?.label ?? k;

export interface Exam {
  id: string;
  familyId: string;
  sid: string;
  slug: string;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  kind: ExamKind;
  at: number;
  note: string;
  remindDays: number;
  score?: string;
  scoreNote?: string;
  cancelled: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CalNote {
  id: string;
  familyId: string;
  sid: string;
  slug: string;
  date: string;
  text: string;
  cancelled: boolean;
  createdAt: number;
  updatedAt: number;
}

export function watchExams(sid: string, cb: (e: Exam[]) => void, onErr: (e: Error) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'students', sid, 'exams'),
    (s) => cb(s.docs.map((d) => ({ ...(d.data() as Exam), id: d.id })).sort((a, b) => a.at - b.at)),
    onErr,
  );
}
export function watchNotes(sid: string, cb: (e: CalNote[]) => void, onErr: (e: Error) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'students', sid, 'calnotes'),
    (s) => cb(s.docs.map((d) => ({ ...(d.data() as CalNote), id: d.id })).sort((a, b) => a.date.localeCompare(b.date))),
    onErr,
  );
}

/** Thêm lịch thi cho một hoặc nhiều con (mỗi con một bản) */
export async function addExam(
  fid: string,
  students: Student[],
  f: Pick<Exam, 'subjectId' | 'subjectName' | 'subjectColor' | 'kind' | 'at' | 'note' | 'remindDays'>,
) {
  const b = writeBatch(db);
  const now = Date.now();
  for (const s of students) {
    b.set(doc(collection(db, 'students', s.id, 'exams')), { ...f, familyId: fid, sid: s.id, slug: s.slug, cancelled: false, createdAt: now, updatedAt: now });
  }
  await b.commit();
}

export async function updateExam(e: Exam, patch: Partial<Exam>) {
  const b = writeBatch(db);
  b.update(doc(db, 'students', e.sid, 'exams', e.id), { ...patch, updatedAt: Date.now() });
  await b.commit();
}

export async function addNote(fid: string, students: Student[], date: string, text: string) {
  const b = writeBatch(db);
  const now = Date.now();
  for (const s of students) {
    b.set(doc(collection(db, 'students', s.id, 'calnotes')), { familyId: fid, sid: s.id, slug: s.slug, date, text: text.trim(), cancelled: false, createdAt: now, updatedAt: now });
  }
  await b.commit();
}

export async function updateNote(n: CalNote, patch: Partial<CalNote>) {
  const b = writeBatch(db);
  b.update(doc(db, 'students', n.sid, 'calnotes', n.id), { ...patch, updatedAt: Date.now() });
  await b.commit();
}

/* ---------- Mục trên lịch ---------- */
export interface CalItem {
  key: string;
  date: string;
  type: 'deadline' | 'assign' | 'exam' | 'note';
  title: string;
  sub: string;
  color: string;
  done: boolean;
  sid: string;
}

export function calendarItems(tasks: Task[], exams: Exam[], notes: CalNote[], timeOf: (ms: number) => string): CalItem[] {
  const out: CalItem[] = [];
  for (const t of tasks) {
    if (t.status === 'cancelled') continue;
    const done = t.status === 'completed' || t.status === 'submitted' || t.status === 'review';
    out.push({ key: 'd' + t.id, date: vnDateOf(t.deadline), type: 'deadline', title: t.title, sub: `${timeOf(t.deadline)} · ${t.subjectName}`, color: t.subjectColor, done, sid: t.sid });
    if (t.assignDate !== vnDateOf(t.deadline))
      out.push({ key: 'a' + t.id, date: t.assignDate, type: 'assign', title: t.title, sub: t.subjectName, color: t.subjectColor, done, sid: t.sid });
  }
  for (const e of exams) {
    if (e.cancelled) continue;
    out.push({
      key: 'e' + e.id,
      date: vnDateOf(e.at),
      type: 'exam',
      title: `${kindLabel(e.kind)}: ${e.subjectName}`,
      sub: `${timeOf(e.at)}${e.note ? ' · ' + e.note : ''}${e.score ? ' · Điểm: ' + e.score : ''}`,
      color: e.subjectColor,
      done: e.at < Date.now(),
      sid: e.sid,
    });
  }
  for (const n of notes) {
    if (n.cancelled) continue;
    out.push({ key: 'n' + n.id, date: n.date, type: 'note', title: n.text, sub: 'của bố mẹ', color: '#c79a2b', done: false, sid: n.sid });
  }
  return out;
}

/** Số ngày (theo lịch Việt Nam) từ hôm nay đến mốc t */
export function daysUntil(t: number, now = Date.now()) {
  const a = Date.parse(vnDateOf(now) + 'T00:00:00Z');
  const b = Date.parse(vnDateOf(t) + 'T00:00:00Z');
  return Math.round((b - a) / 86400_000);
}
