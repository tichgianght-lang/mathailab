import { describe, expect, it } from 'vitest';
import { dailySet, groupSet, makeQuestion } from '../src/content/practice';
import type { GroupId } from '../src/content/types';

const groups: GroupId[] = [1, 2, 3, 4, 5, 6, 7];

describe('Bộ sinh đề luyện tập', () => {
  it('mọi nhóm, mọi cấp, lớp 2 và lớp 4: đề hợp lệ, đáp án là số nguyên dương hoặc nằm trong lựa chọn', () => {
    for (const grade of [2, 4])
      for (const g of groups)
        for (let lv = 1; lv <= 5; lv++)
          for (let k = 0; k < 300; k++) {
            const q = makeQuestion(g, lv, grade, `t${grade}-${g}-${lv}-${k}`);
            expect(q.prompt).not.toMatch(/NaN|undefined|Infinity/);
            expect(q.explain).not.toMatch(/NaN|undefined|Infinity/);
            if (q.kind === 'num') {
              expect(Number.isInteger(q.answer)).toBe(true);
              expect(q.answer as number).toBeGreaterThan(0);
            } else {
              expect(q.options).toContain(q.answer);
              expect(new Set(q.options).size).toBe(q.options!.length);
            }
          }
  });
  it('cùng seed thì cùng đề (mở lại không đổi đề)', () => {
    expect(makeQuestion(3, 4, 2, 'x')).toEqual(makeQuestion(3, 4, 2, 'x'));
  });
  it('Minh Tú và Minh Hà cùng ngày cùng cấp nhưng khác đề', () => {
    const lv = { 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 4, 7: 4 } as const;
    for (let day = 1; day <= 28; day++) {
      const date = `2027-01-${String(day).padStart(2, '0')}`;
      const tu = dailySet('tu', 2, lv, date).map((q) => q.prompt);
      const ha = dailySet('ha', 2, lv, date).map((q) => q.prompt);
      const same = tu.filter((p) => ha.includes(p)).length;
      expect(same).toBeLessThanOrEqual(1);
      expect(tu.length).toBe(9);
    }
  });
  it('đề mỗi ngày khác nhau; luyện nhóm có 6 câu', () => {
    const a = dailySet('chau', 4, {}, '2027-01-04').map((q) => q.prompt).join();
    const b = dailySet('chau', 4, {}, '2027-01-05').map((q) => q.prompt).join();
    expect(a).not.toBe(b);
    expect(groupSet('tu', 2, 5, 4, '2027-01-04', 0)).toHaveLength(6);
  });
  it('kiểm tra độc lập một số đáp án', () => {
    for (let k = 0; k < 200; k++) {
      const q = makeQuestion(3, 4, 2, 'hs' + k);
      const m = q.prompt.match(/^(\d+) bạn gặp nhau/);
      if (m) expect(q.answer).toBe((Number(m[1]) * (Number(m[1]) - 1)) / 2);
      const q2 = makeQuestion(1, 1, 2, 'add' + k);
      const m2 = q2.prompt.match(/^(\d+) \+ (\d+) = \?$/);
      if (m2) expect(q2.answer).toBe(Number(m2[1]) + Number(m2[2]));
      const q3 = makeQuestion(5, 4, 2, 'saw' + k);
      const m3 = q3.prompt.match(/thành (\d+) đoạn\. Mỗi lần cưa mất (\d+) phút/);
      if (m3) expect(q3.answer).toBe((Number(m3[1]) - 1) * Number(m3[2]));
    }
  });
});
