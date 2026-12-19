/*
 * Parent Control Center: môn học, lần giao (assignments), nhiệm vụ của từng con (tasks) và lịch sử.
 * Mỗi con có một bản nhiệm vụ riêng ở students/{sid}/tasks/{id}; mọi lần ghi đều kèm history/r{rev}
 * trong cùng một lần lưu (firestore.rules bắt buộc điều này).
 */
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import type { Student } from './model';

export type Category = 'chinh-khoa' | 'ngoai-khoa' | 'minglab';
export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'chinh-khoa', label: 'Chính khóa' },
  { id: 'ngoai-khoa', label: 'Ngoại khóa' },
  { id: 'minglab', label: 'MING LAB' },
];
export const catLabel = (c: string) => CATEGORIES.find((x) => x.id === c)?.label ?? c;

export type Priority = 'low' | 'normal' | 'high';
export const PRIORITIES: { id: Priority; label: string }[] = [
  { id: 'high', label: 'Ưu tiên cao' },
  { id: 'normal', label: 'Bình thường' },
  { id: 'low', label: 'Thấp' },
];
export const prioLabel = (p: string) => PRIORITIES.find((x) => x.id === p)?.label ?? p;

export type TaskStatus = 'assigned' | 'in_progress' | 'submitted' | 'review' | 'completed' | 'cancelled';
/** Tên hiển thị cho bố mẹ */
export const STATUS_LABEL: Record<TaskStatus | 'draft' | 'overdue', string> = {
  draft: 'Bản nháp',
  assigned: 'Đã giao',
  in_progress: 'Đang làm',
  submitted: 'Con đã nộp',
  review: 'Chờ bố mẹ kiểm tra',
  completed: 'Hoàn thành',
  overdue: 'Quá hạn',
  cancelled: 'Đã hủy',
};
/** Tên hiển thị cho con (không dùng chữ "quá hạn") */
export const STATUS_KID: Record<TaskStatus | 'overdue', string> = {
  assigned: 'Chưa bắt đầu',
  in_progress: 'Con đang làm',
  submitted: 'Con đã nộp',
  review: 'Đã nộp, chờ bố mẹ xem',
  completed: 'Hoàn thành',
  overdue: 'Cần làm tiếp',
  cancelled: 'Đã hủy',
};

export interface Subject {
  id: string;
  name: string;
  category: Category;
  color: string;
  students: string[]; // slug
  active: boolean;
  createdAt: number;
  updatedAt: number;
}

/** Nội dung chung của form ADD NEW TASK (dùng cho bản nháp, lần giao, nhiệm vụ) */
export interface TaskFields {
  category: Category;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  assignDate: string; // YYYY-MM-DD giờ Việt Nam
  deadline: number; // ms
  title: string;
  content: string;
  parentMessage: string;
  priority: Priority;
  estMinutes: number;
  notes: string;
  needsReview: boolean;
  links: string[];
}

export interface Assignment extends TaskFields {
  id: string;
  familyId: string;
  status: 'draft' | 'assigned' | 'discarded';
  slugs: string[];
  taskRefs: { sid: string; tid: string }[];
  createdAt: number;
  updatedAt: number;
}

export interface Task extends TaskFields {
  id: string;
  familyId: string;
  sid: string;
  slug: string;
  assignmentId: string;
  status: TaskStatus;
  studentNote: string;
  parentFeedback: string;
  rev: number;
  createdAt: number;
  updatedAt: number;
  updatedBy: 'parent' | 'student';
  startedAt?: number;
  submittedAt?: number;
  completedAt?: number;
  cancelReason?: string;
  transferredFrom?: string;
}

export interface HistoryEntry {
  id: string;
  familyId: string;
  sid: string;
  tid: string;
  rev: number;
  at: number;
  by: 'parent' | 'student';
  uid: string;
  action: string;
  title: string;
  changes: { field: string; from: unknown; to: unknown }[];
  reason?: string;
}

export const ACTION_LABEL: Record<string, string> = {
  assign: 'Giao nhiệm vụ',
  edit: 'Sửa nhiệm vụ',
  cancel: 'Hủy nhiệm vụ',
  'transfer-in': 'Nhận nhiệm vụ chuyển sang',
  'transfer-out': 'Chuyển nhiệm vụ sang con khác',
  complete: 'Bố mẹ xác nhận hoàn thành',
  return: 'Bố mẹ trả lại để làm tiếp',
  start: 'Con bắt đầu làm',
  submit: 'Con nộp bài',
  note: 'Con ghi chú',
};

export const FIELD_LABEL: Record<string, string> = {
  title: 'Tiêu đề',
  content: 'Nội dung',
  parentMessage: 'Lời nhắn',
  deadline: 'Deadline',
  assignDate: 'Ngày giao',
  priority: 'Ưu tiên',
  estMinutes: 'Thời gian dự kiến',
  notes: 'Ghi chú',
  subjectName: 'Môn',
  category: 'Phân loại',
  needsReview: 'Cần bố mẹ kiểm tra',
  links: 'Liên kết',
  status: 'Trạng thái',
  studentNote: 'Ghi chú của con',
  parentFeedback: 'Nhận xét của bố mẹ',
  name: 'Tên môn',
  color: 'Màu',
  active: 'Đang sử dụng',
  students: 'Dành cho',
  count: 'Số môn',
};

/* ---------- Giờ Việt Nam ---------- */
const VN = 7 * 3600_000;
/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD */
export function vnToday(t = Date.now()) {
  return new Date(t + VN).toISOString().slice(0, 10);
}
export function vnDateOf(ms: number) {
  return vnToday(ms);
}
/** Ghép ngày + giờ (giờ Việt Nam) thành mốc thời gian */
export function vnToMs(date: string, time: string) {
  return Date.parse(`${date}T${time || '20:00'}:00+07:00`);
}
export function msToVnParts(ms: number) {
  const iso = new Date(ms + VN).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}
export function fmtVn(ms: number) {
  const { date, time } = msToVnParts(ms);
  const [y, m, d] = date.split('-');
  return `${time} ${d}/${m}/${y}`;
}
export function fmtDate(date: string) {
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}
export function addDays(date: string, n: number) {
  const t = Date.parse(date + 'T00:00:00Z') + n * 86400_000;
  return new Date(t).toISOString().slice(0, 10);
}

/** Trạng thái hiển thị: thêm "overdue" khi deadline đã qua mà chưa nộp */
export function shownStatus(t: Pick<Task, 'status' | 'deadline'>, now = Date.now()): TaskStatus | 'overdue' {
  if ((t.status === 'assigned' || t.status === 'in_progress') && t.deadline < now) return 'overdue';
  return t.status;
}
export const isOpen = (t: Task) => t.status === 'assigned' || t.status === 'in_progress';

/* ---------- Môn học ---------- */
const subjCol = (fid: string) => collection(db, 'families', fid, 'subjects');

export function watchSubjects(fid: string, cb: (s: Subject[]) => void, onErr: (e: Error) => void): Unsubscribe {
  return onSnapshot(
    subjCol(fid),
    (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as Subject), id: d.id })).sort((a, b) => a.name.localeCompare(b.name, 'vi'))),
    onErr,
  );
}

export const SUGGESTED_SUBJECTS: { name: string; category: Category; color: string; students: string[] }[] = [
  { name: 'Toán', category: 'chinh-khoa', color: '#5b7cfa', students: ['chau', 'tu', 'ha'] },
  { name: 'Tiếng Việt', category: 'chinh-khoa', color: '#e2557b', students: ['chau', 'tu', 'ha'] },
  { name: 'Tiếng Anh', category: 'chinh-khoa', color: '#2bb3a3', students: ['chau', 'tu', 'ha'] },
  { name: 'Khoa học', category: 'chinh-khoa', color: '#3aa757', students: ['chau'] },
  { name: 'Tin học', category: 'chinh-khoa', color: '#7a5af5', students: ['chau', 'tu', 'ha'] },
  { name: 'Ôn thi UMS', category: 'ngoai-khoa', color: '#f2994a', students: ['chau'] },
  { name: 'Năng lực số (IC3)', category: 'ngoai-khoa', color: '#9b6b43', students: ['chau'] },
  { name: 'Toán nâng cao', category: 'minglab', color: '#5b4ef5', students: ['chau', 'tu', 'ha'] },
  { name: 'AI & Công nghệ', category: 'minglab', color: '#178a7d', students: ['chau', 'tu', 'ha'] },
];

function audit(b: ReturnType<typeof writeBatch>, fid: string, action: string, target: string, changes: HistoryEntry['changes']) {
  b.set(doc(collection(db, 'families', fid, 'audit')), { at: Date.now(), uid: auth.currentUser?.uid ?? '', action, target, changes });
}

export async function saveSubject(fid: string, s: Omit<Subject, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }, before?: Subject) {
  const b = writeBatch(db);
  const ref = s.id ? doc(subjCol(fid), s.id) : doc(subjCol(fid));
  const now = Date.now();
  const data = { name: s.name.trim(), category: s.category, color: s.color, students: s.students, active: s.active, updatedAt: now };
  if (before) {
    b.update(ref, data);
    audit(b, fid, 'subject-edit', ref.id, diffFields(before as unknown as Record<string, unknown>, data));
  } else {
    b.set(ref, { ...data, createdAt: now });
    audit(b, fid, 'subject-add', ref.id, [{ field: 'name', from: null, to: data.name }]);
  }
  await b.commit();
  return ref.id;
}

export async function seedSubjects(fid: string, students: Student[]) {
  const slugs = students.map((s) => s.slug);
  const b = writeBatch(db);
  const now = Date.now();
  for (const s of SUGGESTED_SUBJECTS) {
    const ref = doc(subjCol(fid));
    b.set(ref, { ...s, students: s.students.filter((x) => slugs.includes(x)), active: true, createdAt: now, updatedAt: now });
  }
  audit(b, fid, 'subject-seed', '', [{ field: 'count', from: 0, to: SUGGESTED_SUBJECTS.length }]);
  await b.commit();
}

/* ---------- Lần giao và bản nháp ---------- */
const asgCol = (fid: string) => collection(db, 'families', fid, 'assignments');

export function watchDrafts(fid: string, cb: (a: Assignment[]) => void, onErr: (e: Error) => void): Unsubscribe {
  return onSnapshot(
    query(asgCol(fid), orderBy('updatedAt', 'desc')),
    (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as Assignment), id: d.id })).filter((a) => a.status === 'draft')),
    onErr,
  );
}

export async function getAssignment(fid: string, id: string) {
  const s = await getDoc(doc(asgCol(fid), id));
  return s.exists() ? ({ ...(s.data() as Assignment), id: s.id } as Assignment) : null;
}

export async function saveDraft(fid: string, f: TaskFields, slugs: string[], id?: string) {
  const ref = id ? doc(asgCol(fid), id) : doc(asgCol(fid));
  const now = Date.now();
  const b = writeBatch(db);
  b.set(ref, { ...f, familyId: fid, status: 'draft', slugs, taskRefs: [], updatedAt: now, ...(id ? {} : { createdAt: now }) }, { merge: true });
  await b.commit();
  return ref.id;
}

export async function discardDraft(fid: string, id: string) {
  const b = writeBatch(db);
  b.update(doc(asgCol(fid), id), { status: 'discarded', updatedAt: Date.now() });
  await b.commit();
}

const uid = () => auth.currentUser?.uid ?? '';

function histRef(sid: string, tid: string, rev: number) {
  return doc(db, 'students', sid, 'tasks', tid, 'history', 'r' + rev);
}

/**
 * Giao nhiệm vụ chính thức: tạo một bản riêng cho mỗi con được chọn (kèm lịch sử),
 * cập nhật lần giao (từ bản nháp nếu có). Tất cả trong một lần lưu.
 */
export async function assignTask(fid: string, f: TaskFields, students: Student[], draftId?: string) {
  if (students.length === 0) throw new Error('Chưa chọn con nào');
  const b = writeBatch(db);
  const aRef = draftId ? doc(asgCol(fid), draftId) : doc(asgCol(fid));
  const now = Date.now();
  const refs: { sid: string; tid: string }[] = [];
  for (const s of students) {
    const tRef = doc(collection(db, 'students', s.id, 'tasks'));
    const t: Omit<Task, 'id'> = {
      ...f,
      familyId: fid,
      sid: s.id,
      slug: s.slug,
      assignmentId: aRef.id,
      status: 'assigned',
      studentNote: '',
      parentFeedback: '',
      rev: 1,
      createdAt: now,
      updatedAt: now,
      updatedBy: 'parent',
    };
    b.set(tRef, t);
    b.set(histRef(s.id, tRef.id, 1), hist(fid, s.id, tRef.id, 1, 'parent', 'assign', f.title, []));
    refs.push({ sid: s.id, tid: tRef.id });
  }
  b.set(
    aRef,
    { ...f, familyId: fid, status: 'assigned', slugs: students.map((s) => s.slug), taskRefs: refs, updatedAt: now, ...(draftId ? {} : { createdAt: now }) },
    { merge: true },
  );
  await b.commit();
  return refs;
}

function hist(fid: string, sid: string, tid: string, rev: number, by: 'parent' | 'student', action: string, title: string, changes: HistoryEntry['changes'], reason?: string) {
  const h: Omit<HistoryEntry, 'id'> = { familyId: fid, sid, tid, rev, at: Date.now(), by, uid: uid(), action, title, changes };
  if (reason) h.reason = reason;
  return h;
}

export function diffFields(before: Record<string, unknown>, after: Record<string, unknown>) {
  const out: HistoryEntry['changes'] = [];
  for (const k of Object.keys(after)) {
    if (k === 'updatedAt' || k === 'updatedBy' || k === 'rev') continue;
    if (JSON.stringify(before[k]) !== JSON.stringify(after[k])) out.push({ field: k, from: before[k] ?? null, to: after[k] });
  }
  return out;
}

/** Bố mẹ sửa một bản nhiệm vụ (nội dung, deadline, ưu tiên, trạng thái…) và ghi lịch sử */
export async function parentUpdateTask(t: Task, patch: Partial<Task>, action = 'edit', reason?: string) {
  const changes = diffFields(t as unknown as Record<string, unknown>, patch as Record<string, unknown>);
  if (changes.length === 0 && action === 'edit') return;
  const rev = t.rev + 1;
  const b = writeBatch(db);
  b.update(doc(db, 'students', t.sid, 'tasks', t.id), { ...patch, rev, updatedAt: Date.now(), updatedBy: 'parent' });
  b.set(histRef(t.sid, t.id, rev), hist(t.familyId, t.sid, t.id, rev, 'parent', action, patch.title ?? t.title, changes, reason));
  await b.commit();
}

/** Sửa nhiều bản cùng lúc (các bản của cùng một lần giao) */
export async function parentUpdateMany(list: Task[], patch: Partial<Task>) {
  const b = writeBatch(db);
  let n = 0;
  for (const t of list) {
    const changes = diffFields(t as unknown as Record<string, unknown>, patch as Record<string, unknown>);
    if (changes.length === 0) continue;
    const rev = t.rev + 1;
    b.update(doc(db, 'students', t.sid, 'tasks', t.id), { ...patch, rev, updatedAt: Date.now(), updatedBy: 'parent' });
    b.set(histRef(t.sid, t.id, rev), hist(t.familyId, t.sid, t.id, rev, 'parent', 'edit', patch.title ?? t.title, changes));
    n++;
  }
  if (n) await b.commit();
  return n;
}

/** Chuyển nhiệm vụ sang con khác: tạo bản mới ở con kia, bản cũ chuyển "Đã hủy" kèm lý do */
export async function transferTask(t: Task, to: Student, fromName: string) {
  const b = writeBatch(db);
  const now = Date.now();
  const nRef = doc(collection(db, 'students', to.id, 'tasks'));
  const fields = pickFields(t);
  b.set(nRef, {
    ...fields,
    familyId: t.familyId,
    sid: to.id,
    slug: to.slug,
    assignmentId: t.assignmentId,
    status: 'assigned',
    studentNote: '',
    parentFeedback: '',
    rev: 1,
    createdAt: now,
    updatedAt: now,
    updatedBy: 'parent',
    transferredFrom: t.sid,
  });
  b.set(histRef(to.id, nRef.id, 1), hist(t.familyId, to.id, nRef.id, 1, 'parent', 'transfer-in', t.title, [], 'Chuyển từ ' + fromName));
  const rev = t.rev + 1;
  const reason = 'Chuyển sang ' + to.displayName;
  b.update(doc(db, 'students', t.sid, 'tasks', t.id), { status: 'cancelled', cancelReason: reason, rev, updatedAt: now, updatedBy: 'parent' });
  b.set(
    histRef(t.sid, t.id, rev),
    hist(t.familyId, t.sid, t.id, rev, 'parent', 'transfer-out', t.title, [{ field: 'status', from: t.status, to: 'cancelled' }], reason),
  );
  await b.commit();
  return nRef.id;
}

export function pickFields(t: TaskFields): TaskFields {
  return {
    category: t.category,
    subjectId: t.subjectId,
    subjectName: t.subjectName,
    subjectColor: t.subjectColor,
    assignDate: t.assignDate,
    deadline: t.deadline,
    title: t.title,
    content: t.content,
    parentMessage: t.parentMessage,
    priority: t.priority,
    estMinutes: t.estMinutes,
    notes: t.notes,
    needsReview: t.needsReview,
    links: t.links ?? [],
  };
}

/* ---------- Con cập nhật trạng thái ---------- */
export async function studentStep(t: Task, action: 'start' | 'submit' | 'note', note?: string) {
  const rev = t.rev + 1;
  const now = Date.now();
  const patch: Record<string, unknown> = { rev, updatedAt: now, updatedBy: 'student' };
  if (action === 'start') Object.assign(patch, { status: 'in_progress', startedAt: now });
  if (action === 'submit') Object.assign(patch, { status: t.needsReview ? 'review' : 'submitted', submittedAt: now });
  if (note !== undefined && note !== t.studentNote) patch.studentNote = note.slice(0, 1000);
  const changes = diffFields(t as unknown as Record<string, unknown>, patch);
  const b = writeBatch(db);
  b.update(doc(db, 'students', t.sid, 'tasks', t.id), patch);
  b.set(histRef(t.sid, t.id, rev), hist(t.familyId, t.sid, t.id, rev, 'student', action, t.title, changes));
  await b.commit();
}

/* ---------- Đọc ---------- */
export function watchTasks(sid: string, cb: (t: Task[]) => void, onErr: (e: Error) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'students', sid, 'tasks'),
    (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as Task), id: d.id })).sort((a, b) => a.deadline - b.deadline)),
    onErr,
  );
}

export async function listHistory(sid: string, tid: string): Promise<HistoryEntry[]> {
  const snap = await getDocs(query(collection(db, 'students', sid, 'tasks', tid, 'history'), orderBy('rev', 'desc')));
  return snap.docs.map((d) => ({ ...(d.data() as HistoryEntry), id: d.id }));
}

export async function listAudit(fid: string) {
  const snap = await getDocs(query(collection(db, 'families', fid, 'audit'), orderBy('at', 'desc')));
  return snap.docs.map((d) => d.data() as { at: number; action: string; target: string; changes: HistoryEntry['changes'] });
}

/** Phân nhóm cho MY DAILY LEARNING và tổng quan */
export function groupTasks(list: Task[], now = Date.now()) {
  const today = vnToday(now);
  const live = list.filter((t) => t.status !== 'cancelled');
  return {
    today: live.filter((t) => isOpen(t) && t.assignDate <= today && t.deadline >= now),
    upcoming: live.filter((t) => isOpen(t) && t.assignDate > today),
    overdue: live.filter((t) => isOpen(t) && t.deadline < now),
    waiting: live.filter((t) => t.status === 'review'),
    submitted: live.filter((t) => t.status === 'submitted'),
    done: live.filter((t) => t.status === 'completed'),
  };
}

export function fmtValue(field: string, v: unknown) {
  if (v === null || v === undefined || v === '') return '(trống)';
  if (field === 'deadline' && typeof v === 'number') return fmtVn(v);
  if (field === 'assignDate' && typeof v === 'string') return fmtDate(v);
  if (field === 'priority') return prioLabel(String(v));
  if (field === 'category') return catLabel(String(v));
  if (field === 'status') return STATUS_LABEL[v as TaskStatus] ?? String(v);
  if (field === 'needsReview' || field === 'active') return v ? 'Có' : 'Không';
  if (field === 'estMinutes') return v + ' phút';
  if (Array.isArray(v)) return v.join(', ') || '(trống)';
  const s = String(v);
  return s.length > 80 ? s.slice(0, 80) + '…' : s;
}
