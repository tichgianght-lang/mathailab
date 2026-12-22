import { collection, doc, getDocs, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from './firebase';
import { logSession, updateStudentByParent } from './data';

/** Một câu trong bài làm lộ trình */
export interface RmAnswer {
  i: number;
  prompt: string;
  kind: 'num' | 'mc' | 'open';
  given: string;
  /** null: câu mở, bố mẹ đọc */
  correct: boolean | null;
  /** Số lần thử (1–2) */
  tries: number;
  skipped?: boolean;
  reason?: string;
  answer?: string;
  star?: boolean;
  /** Con đã mở hướng dẫn trước khi trả lời */
  hinted?: boolean;
}

/** Bài làm một bài học theo lộ trình: students/{sid}/progress/rm_{lessonId}_{attempt} */
export interface RmProgress {
  kind: 'roadmap';
  lessonId: string;
  week: number;
  title: string;
  attempt: number;
  startedAt: number;
  finishedAt: number;
  correct: number;
  total: number;
  answers: RmAnswer[];
  openAnswer: string;
  /** Ảnh chụp màn hình bài thực hành (Scratch), data URL JPEG đã nén */
  shots?: string[];
  /** Nhận xét của bố mẹ */
  parentNote?: string;
}

export const progressId = (lessonId: string, attempt: number) => `rm_${lessonId}_${attempt}`;

export async function listRoadmapProgress(sid: string): Promise<RmProgress[]> {
  const snap = await getDocs(collection(db, 'students', sid, 'progress'));
  return snap.docs
    .filter((d) => d.id.startsWith('rm_'))
    .map((d) => d.data() as RmProgress)
    .sort((a, b) => a.finishedAt - b.finishedAt);
}

/** Con nộp bài: lưu bài làm, ghi buổi học (+20 XP), huy hiệu "Bước đầu tiên" nếu chưa có */
export async function submitRoadmapLesson(sid: string, p: RmProgress, minutes: number, hasFirstBadge: boolean) {
  await setDoc(doc(db, 'students', sid, 'progress', progressId(p.lessonId, p.attempt)), p);
  await logSession(sid, { at: p.finishedAt, type: 'lesson', title: p.lessonId.startsWith('sc-') ? `AI & TECHNOLOGY – Scratch: ${p.title}` : `Lộ trình tuần ${p.week}: ${p.title}`, minutes, xp: 20 });
  if (!hasFirstBadge) await updateDoc(doc(db, 'students', sid), { badges: arrayUnion('first-step') }).catch(() => {});
}

/** Bố mẹ mở lộ trình đến tuần `week` (0 = đóng lại) */
export async function setRoadmapWeek(sid: string, week: number) {
  await updateStudentByParent(sid, { roadmapWeek: week });
}

/** Tóm tắt theo bài: số lần làm, lần gần nhất */
export function byLesson(list: RmProgress[]) {
  const m = new Map<string, RmProgress[]>();
  for (const p of list) m.set(p.lessonId, [...(m.get(p.lessonId) ?? []), p]);
  return m;
}

/** Bố mẹ ghi nhận xét vào một lần làm bài */
export async function setParentNote(sid: string, lessonId: string, attempt: number, note: string) {
  await updateDoc(doc(db, 'students', sid, 'progress', progressId(lessonId, attempt)), { parentNote: note });
}
