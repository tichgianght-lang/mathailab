import { describe, expect, it } from 'vitest';
import { ROADMAP, checkItem, lessonItems, openLessons, parseNum, findLesson } from '../src/content/roadmap';
import { countWays } from '../src/content/roadmap/ha';
import { figSquares, figTriangles, rangeErrors } from '../src/content/roadmap/core';
import { TECH_STAGES, techLessonOpen } from '../src/content/roadmap';
import { UNPLUGGED, genFails, run, shortest } from '../src/content/tech/unplugged';

describe('Lộ trình: nội dung đã soạn', () => {
  it('mỗi con có tuần 2–4 và 6–12 (tuần 5 nghỉ Tết), Tú/Hà 4 bài/tuần, Châu 3 bài/tuần (≤5 bài luyện)', () => {
    for (const slug of ['tu', 'ha', 'chau']) {
      const weeks = ROADMAP[slug];
      expect(weeks.map((w) => w.week)).toEqual([2, 3, 4, 6, 7, 8, 9, 10, 11, 12]);
      for (const w of weeks) {
        expect(w.lessons.length).toBe(slug === 'chau' ? 3 : 4);
        for (const l of w.lessons) {
          expect(l.week).toBe(w.week);
          expect(l.id.startsWith(slug + '-w' + w.week)).toBe(true);
          expect(l.theory.length).toBeGreaterThan(50);
          expect(l.example.problem && l.example.solution).toBeTruthy();
          expect(l.open.length).toBeGreaterThan(10);
        }
      }
    }
    const ids = Object.values(ROADMAP).flatMap((ws) => ws.flatMap((w) => w.lessons.map((l) => l.id)));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('mọi bài, 300 lần sinh: đáp án hợp lệ, lựa chọn không trùng, có lời giải', () => {
    for (const [slug, weeks] of Object.entries(ROADMAP))
      for (const w of weeks)
        for (const l of w.lessons)
          for (let a = 0; a < 300; a++) {
            const items = lessonItems(slug, l, a);
            expect(items.length).toBeGreaterThanOrEqual(5);
            if (slug === 'chau') expect(items.length).toBeLessThanOrEqual(5);
            for (const it of items) {
              const where = `${l.id}#${a}: ${it.prompt}`;
              expect(it.prompt, where).not.toMatch(/undefined|NaN|Infinity/);
              expect(it.explain, where).not.toMatch(/undefined|NaN|Infinity|\d\.\d/);
              expect(it.explain.length, where).toBeGreaterThan(5);
              if (it.kind === 'num') {
                expect(Number.isInteger(it.answer), where).toBe(true);
                expect(it.answer as number, where).toBeGreaterThanOrEqual(0);
                expect(checkItem(it, String(it.answer)), where).toBe(true);
              } else if (it.kind === 'mc') {
                expect(it.options!.length, where).toBeGreaterThanOrEqual(2);
                expect(new Set(it.options).size, where).toBe(it.options!.length);
                expect(it.options, where).toContain(it.answer);
                for (const o of it.options!) expect(o, where).not.toMatch(/undefined|NaN/);
              } else expect(it.answer).toBeUndefined();
              if (it.figure) expect(it.figure, where).not.toMatch(/NaN|undefined/);
            }
            expect(rangeErrors.n, `${l.id}#${a}: khoảng số ngẫu nhiên rỗng`).toBe(0);
          }
  });

  it('cùng con, cùng bài, cùng lần làm → cùng đề; lần làm khác → số liệu khác', () => {
    const l = findLesson('tu', 'tu-w2-1')!;
    expect(lessonItems('tu', l, 0)).toEqual(lessonItems('tu', l, 0));
    expect(lessonItems('tu', l, 0).map((x) => x.prompt)).not.toEqual(lessonItems('tu', l, 1).map((x) => x.prompt));
  });

  it('mở theo tuần: chưa mở thì không có bài; mở tuần 3 thì có tuần 2 và 3', () => {
    expect(openLessons('ha', undefined)).toEqual([]);
    const ls = openLessons('ha', 3);
    expect(new Set(ls.map((l) => l.week))).toEqual(new Set([2, 3]));
    expect(openLessons('chau', 12).length).toBe(30);
  });

  it('kiểm tra độc lập một số đáp án', () => {
    // Đổi tiền: đếm vét cạn
    const brute = (N: number, coins: number[]) => {
      let c = 0;
      const rec = (i: number, left: number) => {
        if (i === coins.length) return void (left === 0 && c++);
        for (let k = 0; k * coins[i] <= left; k++) rec(i + 1, left - k * coins[i]);
      };
      rec(0, N);
      return c;
    };
    for (const N of [10, 12, 17, 20, 30]) expect(countWays(N, [2, 5, 10])).toBe(brute(N, [2, 5, 10]));
    expect(countWays(20, [2, 5, 10])).toBe(6);
    // Gà chó: thử lại số chân
    const l = findLesson('chau', 'chau-w3-3')!;
    for (let a = 0; a < 50; a++) {
      const it = lessonItems('chau', l, a)[0];
      const [heads, legs] = it.prompt.match(/\d+/g)!.map(Number);
      const dogs = it.answer as number;
      expect(2 * (heads - dogs) + 4 * dogs).toBe(legs);
    }
    // Đếm tam giác chung đỉnh: số đường từ đỉnh trong hình
    const fan = findLesson('tu', 'tu-w4-2')!;
    for (let a = 0; a < 30; a++) {
      const it = lessonItems('tu', fan, a)[0];
      const lines = (it.figure!.match(/<line /g) ?? []).length;
      const pts = lines + 2;
      expect(it.answer).toBe((pts * (pts - 1)) / 2);
    }
  });

  it('hình que diêm vẽ đúng số que', () => {
    for (const k of [1, 2, 3, 4]) expect((figTriangles(k).match(/<line /g) ?? []).length).toBe(2 * k + 1);
    for (const k of [1, 2, 3]) expect((figSquares(k).match(/<line /g) ?? []).length).toBe(3 * k + 1);
  });

  it('đọc câu trả lời số: khoảng trắng, dấu chấm hàng nghìn', () => {
    expect(parseNum(' 1 200 ')).toBe(1200);
    expect(parseNum('1.200')).toBe(1200);
    expect(parseNum('4.400.000')).toBe(4400000);
    expect(parseNum('abc')).toBeNull();
    expect(parseNum('')).toBeNull();
  });
});

describe('AI & TECHNOLOGY – Chặng 1', () => {
  it('6 bài, 300 lần sinh mỗi bài: hợp lệ, không có đề sinh hỏng', () => {
    expect(UNPLUGGED.length).toBe(6);
    for (const l of UNPLUGGED)
      for (let a = 0; a < 300; a++)
        for (const slug of ['tu', 'ha', 'chau']) {
          const items = lessonItems(slug, l, a);
          expect(items.length, l.id).toBeGreaterThanOrEqual(5);
          for (const it of items) {
            const where = `${l.id}#${a}: ${it.prompt}`;
            expect(it.prompt + it.explain, where).not.toMatch(/undefined|NaN/);
            if (it.kind === 'num') expect(checkItem(it, String(it.answer)), where).toBe(true);
            if (it.kind === 'mc') {
              expect(it.options!.length, where).toBeGreaterThanOrEqual(2);
              expect(new Set(it.options).size, where).toBe(it.options!.length);
              expect(it.options, where).toContain(it.answer);
            }
          }
        }
    expect(genFails.n).toBe(0);
    expect(rangeErrors.n).toBe(0);
  });
  it('mô phỏng robot và đường ngắn nhất', () => {
    expect(run([1, 3], ['→', '→', '↑'])).toEqual([3, 2]);
    expect(run([0, 0], ['←'])).toBeNull();
    expect(run([0, 0], ['→'], [[1, 0]])).toBeNull();
    expect(shortest([0, 4], [2, 3], [])!.length).toBe(3);
    expect(shortest([0, 0], [2, 0], [[1, 0]])!.length).toBe(4);
  });
  it('bài chặng 1 mở theo chặng con đang học', () => {
    expect(techLessonOpen('tech-u-1', 'unplugged')).toBe(true);
    expect(techLessonOpen('tech-u-1', undefined)).toBe(true);
    expect(techLessonOpen('tech-u-1', 'python')).toBe(true);
    expect(TECH_STAGES[0].lessons.length).toBe(6);
  });
});
