import { describe, expect, it } from 'vitest';
import { boxCount, debugRound, fixAt, robotRound, ROUND, run, ruleText, shortest, sortBox, sortRound, toBlocks, type Level } from '../src/content/tech1';

const KIDS = [
  ['tu', false],
  ['ha', false],
  ['chau', true],
] as const;
const LV: Level[] = [1, 2, 3];

describe('Chặng 1 AI: thuật toán không cần máy', () => {
  it('rô-bốt: mọi đề giải được, lời giải ngắn nhất chạy tới đích, đủ khối lệnh ở mức Khó', () => {
    for (const [slug, big] of KIDS)
      for (const lv of LV)
        for (let a = 0; a < 60; a++) {
          const round = robotRound(slug, big, lv, a);
          expect(round.length).toBe(ROUND);
          for (const p of round) {
            const sp = shortest(p.grid)!;
            expect(sp).not.toBeNull();
            expect(sp.length).toBe(p.best);
            const blocks = toBlocks(sp);
            expect(run(p.grid, blocks).outcome).toBe('goal');
            if (p.maxBlocks !== undefined) expect(p.maxBlocks).toBeLessThanOrEqual(blocks.length);
          }
        }
  });
  it('gỡ lỗi: chương trình sai, sửa đúng vị trí lỗi thì tới đích', () => {
    for (const [slug, big] of KIDS)
      for (const lv of LV)
        for (let a = 0; a < 60; a++)
          for (const p of debugRound(slug, big, lv, a)) {
            expect(run(p.grid, p.prog).outcome).not.toBe('goal');
            expect(fixAt(p.grid, p.prog, p.bug, big)).not.toBeNull();
            const fixed = p.prog.map((s, j) => (j === p.bug ? p.fix : s));
            expect(run(p.grid, fixed).outcome).toBe('goal');
            if (!big) expect(p.prog.every((s) => s.n === 1)).toBe(true);
          }
  });
  it('máy phân loại: mỗi hộp có đồ, đoán luật có đúng một lựa chọn khớp', () => {
    for (const [slug, big] of KIDS)
      for (const lv of LV)
        for (let a = 0; a < 60; a++)
          for (const p of sortRound(slug, big, lv, a)) {
            expect(new Set(p.items.map((x) => sortBox(p.rule, x))).size).toBe(boxCount(p.rule));
            for (const l of ruleText(p.rule)) expect(l).not.toMatch(/undefined/);
            if (p.mode === 'guess') {
              expect(p.options!).toContain(p.answer);
              expect(new Set(p.options).size).toBe(p.options!.length);
              expect(p.options!.length).toBeGreaterThanOrEqual(3);
            }
          }
  });
  it('cùng con, cùng mức, cùng lần chơi → cùng đề', () => {
    expect(robotRound('tu', false, 2, 3)).toEqual(robotRound('tu', false, 2, 3));
    expect(robotRound('tu', false, 2, 3)).not.toEqual(robotRound('tu', false, 2, 4));
  });
});
