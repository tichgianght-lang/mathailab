import { PLACEMENT_G2_A, PLACEMENT_G2_B } from '../content/placement-grade2';
import { PLACEMENT_G4 } from '../content/placement-grade4';
import type { GroupId, PlacementTest, Question } from '../content/types';
import type { AnswerRecord, AssessmentPart } from './model';

export const TESTS: Record<string, PlacementTest> = {
  [PLACEMENT_G2_A.id]: PLACEMENT_G2_A,
  [PLACEMENT_G2_B.id]: PLACEMENT_G2_B,
  [PLACEMENT_G4.id]: PLACEMENT_G4,
};

/** Chuẩn hóa câu trả lời của con: bỏ khoảng trắng, dấu chấm phân cách nghìn */
export function normalize(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, '').replace(/(\d)[.,](?=\d{3}\b)/g, '$1');
}

export function isCorrect(q: Question, given: string): boolean | null {
  if (q.kind === 'open') return null;
  if (q.kind === 'num') {
    const n = Number(normalize(given).replace(',', '.'));
    return Number.isFinite(n) && n === q.answer;
  }
  if (q.kind === 'mc') return given === q.answer;
  return normalize(given) === normalize(String(q.answer));
}

/**
 * Quy tắc dừng: trong một nhóm, sai (hoặc bỏ qua) 2 câu liên tiếp thì không hỏi tiếp nhóm đó.
 * Trả về danh sách nhóm đã dừng sau các câu trả lời đã có.
 */
export function stoppedGroups(answers: Pick<AnswerRecord, 'group' | 'correct'>[], prev: GroupId[] = []): GroupId[] {
  const stopped = new Set<GroupId>(prev);
  const streak = new Map<GroupId, number>();
  for (const a of answers) {
    if (a.correct === null) continue;
    const s = a.correct ? 0 : (streak.get(a.group) ?? 0) + 1;
    streak.set(a.group, s);
    if (s >= 2) stopped.add(a.group);
  }
  return [...stopped];
}

/** Câu tiếp theo cần hỏi, hoặc null khi xong phần */
export function nextQuestion(questions: Question[], answers: AnswerRecord[], prevStopped: GroupId[]): Question | null {
  const done = new Set(answers.map((a) => a.qid));
  const stopped = new Set(stoppedGroups(answers, prevStopped));
  return questions.find((q) => !done.has(q.id) && !stopped.has(q.group)) ?? null;
}

/**
 * Cấp xuất phát gợi ý theo từng nhóm: cấp cao nhất con làm đúng (với các câu có đáp án).
 * Chỉ là gợi ý cho bố mẹ, bố mẹ quyết định cấp chính thức.
 */
export function suggestLevels(parts: AssessmentPart[]): Partial<Record<GroupId, number>> {
  const out: Partial<Record<GroupId, number>> = {};
  for (const p of parts)
    for (const a of p.answers) {
      if (a.correct === null) continue;
      if (!(a.group in out)) out[a.group] = 0;
      if (a.correct && a.level > (out[a.group] ?? 0)) out[a.group] = a.level;
    }
  for (const g of Object.keys(out)) {
    const k = Number(g) as GroupId;
    out[k] = Math.max(1, out[k] ?? 1);
  }
  return out;
}

export function findQuestion(qid: string): Question | undefined {
  for (const t of Object.values(TESTS)) for (const p of t.parts) for (const q of p.questions) if (q.id === qid) return q;
  return undefined;
}
