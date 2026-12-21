import { describe, expect, it } from 'vitest';
import { checkItem, findLesson, lessonItems } from '../src/content/roadmap';
import { rangeErrors } from '../src/content/roadmap/core';
import { SCRATCH, isScratchLesson, run, scratchOpen, type Blk } from '../src/content/tech2/scratch';

describe('AI & TECHNOLOGY Chặng 2: Scratch', () => {
  it('mỗi con 6 bài riêng, cùng chủ đề, id không trùng, tìm được qua findLesson', () => {
    const titles = SCRATCH.tu.map((l) => l.title);
    for (const slug of ['tu', 'ha', 'chau'] as const) {
      const ls = SCRATCH[slug];
      expect(ls.length).toBe(6);
      expect(ls.map((l) => l.title)).toEqual(titles);
      for (const l of ls) {
        expect(l.id.startsWith(`sc-${slug}-`)).toBe(true);
        expect(isScratchLesson(l.id)).toBe(true);
        expect(l.week).toBe(0);
        expect(findLesson(slug, l.id)).toBe(l);
        expect(l.open).toMatch(/Bố mẹ mở Scratch cùng con/);
        expect(l.open).not.toMatch(/https?:/);
        expect(l.minutes).toBe(slug === 'chau' ? 25 : 30);
      }
      // không tìm được bài của chị/em
      expect(findLesson(slug, `sc-${slug === 'tu' ? 'ha' : 'tu'}-1`)).toBeUndefined();
    }
    const ids = Object.values(SCRATCH).flatMap((ls) => ls.map((l) => l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('300 lần sinh mỗi bài: đáp án tính đúng, lựa chọn không trùng, Châu ≤5 câu', () => {
    for (const [slug, ls] of Object.entries(SCRATCH))
      for (const l of ls)
        for (let a = 0; a < 300; a++) {
          const items = lessonItems(slug, l, a);
          expect(items.length).toBeGreaterThanOrEqual(5);
          if (slug === 'chau') expect(items.length).toBe(5);
          else expect(items.length).toBe(6);
          for (const it of items) {
            const where = `${l.id}#${a}: ${it.prompt}`;
            expect(it.prompt, where).not.toMatch(/undefined|NaN|Infinity/);
            expect(it.explain, where).not.toMatch(/undefined|NaN|Infinity|\d\.\d/);
            if (it.kind === 'num') {
              expect(Number.isInteger(it.answer), where).toBe(true);
              if (slug !== 'chau') expect(it.answer as number, where).toBeGreaterThanOrEqual(0);
              expect(checkItem(it, String(it.answer)), where).toBe(true);
            } else if (it.kind === 'mc') {
              expect(it.options!.length, where).toBeGreaterThanOrEqual(2);
              expect(new Set(it.options).size, where).toBe(it.options!.length);
              expect(it.options, where).toContain(it.answer);
            } else expect(it.answer).toBeUndefined();
            if (it.figure) expect(it.figure, where).not.toMatch(/NaN|undefined/);
          }
          expect(rangeErrors.n).toBe(0);
        }
  });

  it('Tú có câu ⭐, Hà có câu mở giải thích, Châu có số âm/tọa độ', () => {
    const all = (slug: string) => SCRATCH[slug as 'tu'].flatMap((l) => Array.from({ length: 20 }, (_, a) => lessonItems(slug, l, a)).flat());
    expect(all('tu').some((i) => i.star)).toBe(true);
    expect(all('ha').filter((i) => i.kind === 'open').length).toBeGreaterThan(0);
    expect(all('chau').some((i) => i.kind === 'num' && (i.answer as number) < 0)).toBe(true);
  });

  it('trình mô phỏng: vòng lặp, xoay, biến, điều kiện, thời gian', () => {
    const sq: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n: 4, body: [{ k: 'move', n: 100 }, { k: 'turnR', n: 90 }] }];
    const st = run(sq);
    expect([st.x, st.y, st.lines, st.dir]).toEqual([0, 0, 4, 90]);
    const v = run([{ k: 'setVar', v: 'đ', n: 2 }, { k: 'repeat', n: 3, body: [{ k: 'chVar', v: 'đ', n: 5 }] }, { k: 'if', v: 'đ', op: '>', n: 16, body: [{ k: 'say', t: 'A', s: 2 }] }]);
    expect(v.vars['đ']).toBe(17);
    expect(v.said).toEqual(['A']);
    expect(v.time).toBe(2);
    const m = run([{ k: 'goto', x: 0, y: 0 }, { k: 'point', n: 0 }, { k: 'move', n: 30 }, { k: 'chX', n: -20 }]);
    expect([m.x, m.y]).toEqual([-20, 30]);
  });

  it('chỉ mở khi bố mẹ mở AI & TECHNOLOGY và con ở Chặng 2 trở đi', () => {
    expect(scratchOpen({ techOpen: true, techStage: 'scratch' })).toBe(true);
    expect(scratchOpen({ techOpen: true, techStage: 'python' })).toBe(true);
    expect(scratchOpen({ techOpen: true, techStage: 'unplugged' })).toBe(false);
    expect(scratchOpen({ techOpen: false, techStage: 'scratch' })).toBe(false);
  });
});

describe('Scratch: các câu gỡ lỗi luôn thật sự có lỗi', () => {
  it('câu sửa số lần lặp: kịch bản gốc chưa khép kín, đáp án khép kín', () => {
    for (const slug of ['tu', 'ha', 'chau'] as const)
      for (let a = 0; a < 200; a++)
        for (const it of lessonItems(slug, SCRATCH[slug][5], a))
          if (it.prompt.includes('sửa số lần lặp')) expect(it.answer as number).toBeGreaterThan(3);
  });
});

describe('Scratch: không có khối lạ chưa giải thích', () => {
  it('mọi kịch bản trong câu hỏi đều kèm giải nghĩa các khối (trừ câu hỏi màu nhóm khối)', () => {
    for (const [slug, ls] of Object.entries(SCRATCH))
      for (const l of ls)
        for (let a = 0; a < 50; a++)
          for (const it of lessonItems(slug, l, a)) {
            if (!it.figure || /nhóm khối nào/.test(it.prompt)) continue;
            if (it.figure.includes('hướng về')) expect(it.figure, it.prompt).toMatch(/quay mặt nhân vật/);
            if (it.figure.includes('đặt x thành')) expect(it.figure).toMatch(/vị trí ngang/);
            if (it.figure.includes('lặp lại')) expect(it.figure).toMatch(/các khối nằm bên trong/);
          }
    for (const k of ['tu', 'ha', 'chau'] as const) {
      expect(SCRATCH[k][1].theoryFigure).toMatch(/180 \(xuống\)/);
      expect(SCRATCH[k][0].theoryFigure).toMatch(/Sự kiện/);
    }
  });
});

describe('Scratch: hướng dẫn và lời giải từng bước', () => {
  it('mọi câu chấm điểm có hướng dẫn; lời giải các câu kịch bản có từng bước', () => {
    for (const [slug, ls] of Object.entries(SCRATCH))
      for (const l of ls)
        for (let a = 0; a < 100; a++)
          for (const it of lessonItems(slug, l, a)) {
            if (it.kind === 'open') continue;
            expect(it.hint, `${l.id}: ${it.prompt}`).toBeTruthy();
            expect(it.hint!).not.toMatch(/undefined|NaN/);
            if (it.figure && !/nhóm khối nào/.test(it.prompt)) expect(it.explain, it.prompt).toMatch(/\*\*(Bước 1|Vậy)/);
            expect(it.explain).not.toMatch(/: \.|""/);
          }
  });
});
