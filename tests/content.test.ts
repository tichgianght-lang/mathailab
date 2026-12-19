import { describe, expect, it } from 'vitest';
import { PLACEMENT_G2_A, PLACEMENT_G2_B } from '../src/content/placement-grade2';
import { PLACEMENT_G4 } from '../src/content/placement-grade4';
import { UMS_WEEKS } from '../src/content/ums';
import { isCorrect, nextQuestion, stoppedGroups, suggestLevels } from '../src/lib/placement';

const all = [PLACEMENT_G2_A, PLACEMENT_G2_B, PLACEMENT_G4].flatMap((t) => t.parts.flatMap((p) => p.questions));

describe('Đáp án tính được, kiểm tra lại bằng máy', () => {
  const calc: Record<string, number> = {
    'g2a-1-1': 36 + 27, 'g2a-1-2': 18 + 25 + 2 + 5, 'g2a-1-4': Array.from({ length: 13 }, (_, i) => i + 1).reduce((a, b) => a + b),
    'g2b-1-1': 48 + 35, 'g2b-1-2': 17 + 26 + 3 + 4, 'g2b-1-4': [2, 4, 6, 8, 10, 12, 14, 16].reduce((a, b) => a + b),
    'g2a-2-1': 15 - 8, 'g2b-2-1': 6 + 9, 'g2a-2-2': 2 * 2 + 3, 'g2b-2-2': 2 + 4 * 2,
    'g2a-5-1': 25 - 8, 'g2a-5-2': 15 - 4 + 6, 'g2a-5-3': 15 + (32 - 7), 'g2a-5-4': (5 - 1) * 3,
    'g2b-5-1': 42 + 18, 'g2b-5-2': 30 - 12 + 5, 'g2b-5-4': (6 - 1) * 2,
    'g2a-7-3': 20 - (8 + 7), 'g2b-7-3': 50 - (12 + 9),
    'g4-n-02': 52714 + 28396, 'g4-n-03': 4506 * 3, 'g4-n-04': 9648 / 4, 'g4-n-05': (36 + 42 + 54) / 3,
    'g4-n-07': 3025, 'g4-n-08': 2 * 60 + 15, 'g4-n-09': (12 + 8) * 2,
    'g4-5-1': (80 + 20) / 2, 'g4-5-2': (120 + 240 + 210) / 3, 'g4-2-1': 1000 / 125,
    'g4-3-1': 3 * 2, 'g4-3-2': 4 * 3 * 2, 'g4-3-3': (6 * 5) / 2, 'g4-6-1': 54 * 3, 'g4-6-2': 25 * 37 * 4,
    'g4-6-3': Array.from({ length: 20 }, (_, i) => 2 * i + 1).reduce((a, b) => a + b),
  };
  for (const [id, v] of Object.entries(calc))
    it(id, () => expect(all.find((q) => q.id === id)?.answer).toBe(v));

  it('liệt kê số có hai chữ số theo tổng chữ số', () => {
    const count = (sum: number) => Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => Math.floor(n / 10) + (n % 10) === sum);
    expect(count(5).length).toBe(all.find((q) => q.id === 'g2a-3-4')!.answer);
    expect(count(4).length).toBe(all.find((q) => q.id === 'g2b-3-4')!.answer);
    expect(Math.max(...count(12))).toBe(all.find((q) => q.id === 'g2a-1-3')!.answer);
    expect(Math.min(...count(11))).toBe(all.find((q) => q.id === 'g2b-1-3')!.answer);
  });
  it('ốc sên, ếch', () => {
    const climb = (h: number, up: number, down: number) => { let y = 0; for (let d = 1; ; d++) { y += up; if (y >= h) return d; y -= down; } };
    expect(climb(10, 3, 2)).toBe(all.find((q) => q.id === 'g2a-6-4')!.answer);
    expect(climb(12, 4, 3)).toBe(all.find((q) => q.id === 'g2b-6-4')!.answer);
  });
  it('tuổi, hình chữ nhật, số viết thêm chữ số', () => {
    // bố hơn con 28, 4 năm nữa tổng 60
    const con = [...Array(60).keys()].find((c) => c + 28 + c + 8 === 60);
    expect(con).toBe(all.find((q) => q.id === 'g4-5-3')!.answer);
    const w = [...Array(40).keys()].find((r) => 2 * (r + r + 8) === 64)!;
    expect(w * (w + 8)).toBe(all.find((q) => q.id === 'g4-5-4')!.answer);
    const x = [...Array(90).keys()].map((i) => i + 10).find((n) => 200 + n === 9 * n);
    expect(x).toBe(all.find((q) => q.id === 'g4-6-4')!.answer);
  });
  it('lập số khác chữ số', () => {
    const two = (ds: number[]) => ds.flatMap((a) => ds.filter((b) => b !== a).map((b) => a * 10 + b)).filter((n) => n >= 10).length;
    expect(two([1, 2, 3])).toBe(all.find((q) => q.id === 'g2a-3-2')!.answer);
    expect(two([0, 3, 5])).toBe(all.find((q) => q.id === 'g2b-3-2')!.answer);
  });
  it('ngày trong tuần', () => {
    const days = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
    expect(days[(0 + 10) % 7]).toBe(all.find((q) => q.id === 'g2a-7-4')!.answer);
    expect(days[(4 + 9) % 7]).toBe(all.find((q) => q.id === 'g2b-7-4')!.answer);
  });
});

describe('Cấu trúc đề', () => {
  it('đề lớp 2 có đủ 7 nhóm x 4 cấp, hai đề khác nhau', () => {
    for (const t of [PLACEMENT_G2_A, PLACEMENT_G2_B]) {
      const qs = t.parts.flatMap((p) => p.questions);
      expect(qs.length).toBe(28);
      for (let g = 1; g <= 7; g++) for (let l = 1; l <= 4; l++) expect(qs.filter((q) => q.group === g && q.level === l).length).toBe(1);
    }
    const a = PLACEMENT_G2_A.parts.flatMap((p) => p.questions.map((q) => q.prompt));
    const b = PLACEMENT_G2_B.parts.flatMap((p) => p.questions.map((q) => q.prompt));
    expect(a.filter((x) => b.includes(x)).length).toBeLessThanOrEqual(0 + 4); // chỉ trùng câu hỏi hình dạng chung
  });
  it('mỗi câu trắc nghiệm có đáp án nằm trong lựa chọn; id không trùng', () => {
    for (const q of all) if (q.kind === 'mc') expect(q.options).toContain(q.answer);
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
  });
  it('UMS: đáp án trắc nghiệm hợp lệ', () => {
    for (const w of UMS_WEEKS)
      for (const s of w.sessions)
        for (const q of s.questions) {
          if (q.type === 'mc') expect((q.answer as number) < q.options!.length).toBe(true);
          if (q.type === 'fill') expect(Array.isArray(q.answer)).toBe(true);
          if (q.type === 'tf') expect(typeof q.answer).toBe('boolean');
        }
  });
});

describe('Chấm và dừng nhóm', () => {
  const q = all.find((x) => x.id === 'g4-n-02')!;
  it('chấp nhận cách viết số có dấu cách hoặc dấu chấm', () => {
    expect(isCorrect(q, '81 110')).toBe(true);
    expect(isCorrect(q, '81.110')).toBe(true);
    expect(isCorrect(q, '81110')).toBe(true);
    expect(isCorrect(q, '8111')).toBe(false);
  });
  it('sai 2 câu liên tiếp trong một nhóm thì dừng nhóm', () => {
    const p = PLACEMENT_G4.parts[1].questions;
    const ans = [
      { qid: 'g4-5-1', group: 5 as const, level: 1, given: '', correct: false, ms: 1 },
      { qid: 'g4-5-2', group: 5 as const, level: 2, given: '', correct: false, ms: 1 },
    ];
    expect(stoppedGroups(ans)).toEqual([5]);
    expect(nextQuestion(p, ans, [])?.group).toBe(2);
    expect(suggestLevels([{ answers: ans } as never])).toEqual({ 5: 1 });
  });
});
