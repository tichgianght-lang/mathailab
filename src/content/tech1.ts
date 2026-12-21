/*
 * AI & TECHNOLOGY · Chặng 1: Thuật toán không cần máy.
 * Ba trò chơi, mỗi trò 3 mức, đề sinh từ hạt giống (con + trò + mức + lần chơi), luôn giải được:
 *  1. Rô-bốt tìm đường: viết chuỗi lệnh ↑ ↓ ← → cho rô-bốt đi trên lưới ô, tránh đá, tới ngôi sao.
 *  2. Thám tử gỡ lỗi: chuỗi lệnh có đúng một chỗ sai, tìm lệnh sai và sửa.
 *  3. Máy phân loại: làm theo luật "nếu… thì…" để xếp đồ vật vào hộp, hoặc đoán luật của máy.
 */
import { int, rngFrom, type Rng } from './practice';

export type Dir = 'U' | 'D' | 'L' | 'R';
export const DIRS: Dir[] = ['U', 'D', 'L', 'R'];
export const ARROW: Record<Dir, string> = { U: '↑', D: '↓', L: '←', R: '→' };
export const DIR_WORD: Record<Dir, string> = { U: 'lên', D: 'xuống', L: 'sang trái', R: 'sang phải' };
const DX: Record<Dir, number> = { U: 0, D: 0, L: -1, R: 1 };
const DY: Record<Dir, number> = { U: -1, D: 1, L: 0, R: 0 };

export interface Pt {
  x: number;
  y: number;
}
export interface Grid {
  w: number;
  h: number;
  rocks: Pt[];
  start: Pt;
  goal: Pt;
}
/** Một khối lệnh: đi n ô theo hướng d (n = 1 với các con lớp 2) */
export interface Step {
  d: Dir;
  n: number;
}

export type Level = 1 | 2 | 3;
export const LEVEL_NAME: Record<Level, string> = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };
export const ROUND = 5;

const key = (p: Pt) => p.x + ',' + p.y;
const isRock = (g: Grid, p: Pt) => g.rocks.some((r) => r.x === p.x && r.y === p.y);
const inside = (g: Grid, p: Pt) => p.x >= 0 && p.y >= 0 && p.x < g.w && p.y < g.h;

export interface RunResult {
  /** Các ô rô-bốt đi qua, kể cả ô xuất phát */
  path: Pt[];
  outcome: 'goal' | 'crash-rock' | 'crash-wall' | 'stopped';
  /** Lệnh thứ mấy (tính từ 0) thì đâm vào đá/tường */
  failAt?: number;
}

export function run(g: Grid, prog: Step[]): RunResult {
  let p = { ...g.start };
  const path = [p];
  for (let i = 0; i < prog.length; i++) {
    for (let k = 0; k < prog[i].n; k++) {
      const q = { x: p.x + DX[prog[i].d], y: p.y + DY[prog[i].d] };
      if (!inside(g, q)) return { path, outcome: 'crash-wall', failAt: i };
      if (isRock(g, q)) return { path, outcome: 'crash-rock', failAt: i };
      p = q;
      path.push(p);
    }
  }
  return { path, outcome: p.x === g.goal.x && p.y === g.goal.y ? 'goal' : 'stopped' };
}

/** Đường ngắn nhất (BFS), trả về dãy hướng từng ô; null nếu không tới được */
export function shortest(g: Grid): Dir[] | null {
  const prev = new Map<string, [string, Dir] | null>([[key(g.start), null]]);
  const q: Pt[] = [g.start];
  while (q.length) {
    const p = q.shift()!;
    if (p.x === g.goal.x && p.y === g.goal.y) {
      const out: Dir[] = [];
      let k = key(p);
      for (let e = prev.get(k); e; e = prev.get(k)) {
        out.push(e[1]);
        k = e[0];
      }
      return out.reverse();
    }
    for (const d of DIRS) {
      const n = { x: p.x + DX[d], y: p.y + DY[d] };
      if (inside(g, n) && !isRock(g, n) && !prev.has(key(n))) {
        prev.set(key(n), [key(p), d]);
        q.push(n);
      }
    }
  }
  return null;
}

/** Ít khối lệnh nhất để tới đích (mỗi khối đi thẳng nhiều ô), đi đường bất kỳ */
export function minBlocks(g: Grid): number {
  // Dijkstra 0-1 trên (ô, hướng vừa đi): đổi hướng thì thêm 1 khối
  const INF = 1e9;
  const dist = new Map<string, number>();
  const dq: Array<[Pt, Dir | null, number]> = [[g.start, null, 0]];
  dist.set(key(g.start) + '|-', 0);
  let best = INF;
  while (dq.length) {
    const [p, d0, c] = dq.shift()!;
    if (c > (dist.get(key(p) + '|' + (d0 ?? '-')) ?? INF)) continue;
    if (p.x === g.goal.x && p.y === g.goal.y) best = Math.min(best, c);
    for (const d of DIRS) {
      const n = { x: p.x + DX[d], y: p.y + DY[d] };
      if (!inside(g, n) || isRock(g, n)) continue;
      const nc = c + (d === d0 ? 0 : 1);
      const k = key(n) + '|' + d;
      if (nc < (dist.get(k) ?? INF)) {
        dist.set(k, nc);
        if (d === d0) dq.unshift([n, d, nc]);
        else dq.push([n, d, nc]);
      }
    }
  }
  return best;
}

/** Gộp các bước cùng hướng liền nhau thành khối */
export function toBlocks(ds: Dir[]): Step[] {
  const out: Step[] = [];
  for (const d of ds) {
    const last = out[out.length - 1];
    if (last && last.d === d) last.n++;
    else out.push({ d, n: 1 });
  }
  return out;
}

export const progText = (p: Step[]) => p.map((s) => ARROW[s.d] + (s.n > 1 ? '×' + s.n : '')).join(' ');

/* ---------------- Rô-bốt tìm đường ---------------- */
export interface Kid {
  /** Lớp 4: được dùng khối lặp (→×3) và có giới hạn số khối ở mức Khó */
  big: boolean;
}

const SPEC = (big: boolean, lv: Level) =>
  big
    ? ({ 1: { w: 5, h: 5, rocks: 4, lo: 5, hi: 7 }, 2: { w: 6, h: 6, rocks: 7, lo: 7, hi: 10 }, 3: { w: 7, h: 7, rocks: 11, lo: 9, hi: 14 } } as const)[lv]
    : ({ 1: { w: 4, h: 4, rocks: 1, lo: 3, hi: 4 }, 2: { w: 5, h: 5, rocks: 3, lo: 4, hi: 6 }, 3: { w: 5, h: 5, rocks: 5, lo: 6, hi: 8 } } as const)[lv];

export function makeGrid(r: Rng, big: boolean, lv: Level): Grid {
  const s = SPEC(big, lv);
  for (let t = 0; t < 400; t++) {
    const start = { x: int(r, 0, s.w - 1), y: int(r, 0, s.h - 1) };
    const goal = { x: int(r, 0, s.w - 1), y: int(r, 0, s.h - 1) };
    if (key(start) === key(goal)) continue;
    const rocks: Pt[] = [];
    while (rocks.length < s.rocks) {
      const p = { x: int(r, 0, s.w - 1), y: int(r, 0, s.h - 1) };
      if (key(p) !== key(start) && key(p) !== key(goal) && !rocks.some((q) => key(q) === key(p))) rocks.push(p);
    }
    const g = { w: s.w, h: s.h, rocks, start, goal };
    const sp = shortest(g);
    if (sp && sp.length >= s.lo && sp.length <= s.hi) return g;
  }
  // Dự phòng: không có đá, đi chéo góc
  return { w: s.w, h: s.h, rocks: [], start: { x: 0, y: 0 }, goal: { x: s.w - 1, y: s.h - 1 } };
}

export interface RobotPuzzle {
  grid: Grid;
  /** Giới hạn số khối lệnh (chỉ lớp 4, mức Khó) */
  maxBlocks?: number;
  best: number;
}

export function robotRound(slug: string, big: boolean, lv: Level, attempt: number): RobotPuzzle[] {
  const r = rngFrom(`tech1|robot|${slug}|${lv}|${attempt}`);
  return Array.from({ length: ROUND }, () => {
    const grid = makeGrid(r, big, lv);
    const best = shortest(grid)!.length;
    return { grid, best, maxBlocks: big && lv === 3 ? minBlocks(grid) : undefined };
  });
}

/* ---------------- Thám tử gỡ lỗi ---------------- */
export interface DebugPuzzle {
  grid: Grid;
  prog: Step[];
  /** Vị trí lệnh đã bị đổi khi tạo đề (để hiện lời giải) */
  bug: number;
  fix: Step;
}

/** Đổi đúng một lệnh ở vị trí i thì chạy tới đích được không? Trả về lệnh sửa */
export function fixAt(g: Grid, prog: Step[], i: number, big: boolean): Step | null {
  const ns = big ? [1, 2, 3, 4, 5, 6] : [1];
  for (const d of DIRS)
    for (const n of ns) {
      if (d === prog[i].d && n === prog[i].n) continue;
      const p2 = prog.map((s, j) => (j === i ? { d, n } : s));
      if (run(g, p2).outcome === 'goal') return { d, n };
    }
  return null;
}

export function debugRound(slug: string, big: boolean, lv: Level, attempt: number): DebugPuzzle[] {
  const r = rngFrom(`tech1|debug|${slug}|${lv}|${attempt}`);
  const out: DebugPuzzle[] = [];
  let guard = 0;
  while (out.length < ROUND && guard++ < 500) {
    const grid = makeGrid(r, big, lv);
    const good = big ? toBlocks(shortest(grid)!) : toBlocks(shortest(grid)!).flatMap((b) => Array.from({ length: b.n }, () => ({ d: b.d, n: 1 })));
    if (good.length < 2) continue;
    const bug = int(r, 0, good.length - 1);
    const changeCount = big && good[bug].n > 1 && r() < 0.4;
    const alt: Step = changeCount
      ? { d: good[bug].d, n: good[bug].n + (r() < 0.5 ? -1 : 1) }
      : { d: DIRS.filter((d) => d !== good[bug].d)[int(r, 0, 2)], n: good[bug].n };
    const prog = good.map((s, j) => (j === bug ? alt : s));
    if (run(grid, prog).outcome === 'goal') continue;
    out.push({ grid, prog, bug, fix: good[bug] });
  }
  return out;
}

/* ---------------- Máy phân loại ---------------- */
export type Shape = 'tron' | 'vuong' | 'tamgiac';
export type Color = 'do' | 'xanh' | 'vang';
export type Size = 'to' | 'nho';
export interface Thing {
  shape: Shape;
  color: Color;
  size: Size;
}
export const SHAPE_NAME: Record<Shape, string> = { tron: 'hình tròn', vuong: 'hình vuông', tamgiac: 'hình tam giác' };
export const COLOR_NAME: Record<Color, string> = { do: 'màu đỏ', xanh: 'màu xanh', vang: 'màu vàng' };
export const SIZE_NAME: Record<Size, string> = { to: 'to', nho: 'nhỏ' };
export const COLOR_HEX: Record<Color, string> = { do: '#e5484d', xanh: '#2f80ed', vang: '#f2c94c' };

type Test = { attr: 'shape'; v: Shape } | { attr: 'color'; v: Color } | { attr: 'size'; v: Size };
const testText = (t: Test) => (t.attr === 'shape' ? 'là ' + SHAPE_NAME[t.v] : t.attr === 'color' ? COLOR_NAME[t.v] : SIZE_NAME[t.v]);
const holds = (t: Test, x: Thing) => x[t.attr] === t.v;

/** Luật của máy: một câu hỏi (2 hộp), "và" (2 hộp) hoặc hai câu hỏi nối nhau (3 hộp) */
export type Rule =
  | { kind: 'one'; a: Test }
  | { kind: 'and'; a: Test; b: Test }
  | { kind: 'tree'; a: Test; b: Test };

export function sortBox(rule: Rule, x: Thing): number {
  if (rule.kind === 'one') return holds(rule.a, x) ? 0 : 1;
  if (rule.kind === 'and') return holds(rule.a, x) && holds(rule.b, x) ? 0 : 1;
  return holds(rule.a, x) ? 0 : holds(rule.b, x) ? 1 : 2;
}

export function ruleText(rule: Rule): string[] {
  if (rule.kind === 'one') return [`Nếu đồ vật ${testText(rule.a)} → hộp A`, 'Còn lại → hộp B'];
  if (rule.kind === 'and') return [`Nếu đồ vật ${testText(rule.a)} VÀ ${testText(rule.b)} → hộp A`, 'Còn lại → hộp B'];
  return [`Nếu đồ vật ${testText(rule.a)} → hộp A`, `Nếu không, mà ${testText(rule.b)} → hộp B`, 'Còn lại → hộp C'];
}
export const boxCount = (rule: Rule) => (rule.kind === 'tree' ? 3 : 2);
export const thingText = (x: Thing) => `${SHAPE_NAME[x.shape]} ${COLOR_NAME[x.color]} ${SIZE_NAME[x.size]}`;

const SHAPES: Shape[] = ['tron', 'vuong', 'tamgiac'];
const COLORS: Color[] = ['do', 'xanh', 'vang'];
const SIZES: Size[] = ['to', 'nho'];
const pickOf = <T,>(r: Rng, a: T[]) => a[int(r, 0, a.length - 1)];
function randTest(r: Rng, not?: Test['attr']): Test {
  const attr = pickOf(r, (['shape', 'color', 'size'] as const).filter((a) => a !== not));
  return attr === 'shape' ? { attr, v: pickOf(r, SHAPES) } : attr === 'color' ? { attr, v: pickOf(r, COLORS) } : { attr, v: pickOf(r, SIZES) };
}
const randThing = (r: Rng): Thing => ({ shape: pickOf(r, SHAPES), color: pickOf(r, COLORS), size: pickOf(r, SIZES) });

/** Bộ đồ vật khác nhau, mỗi hộp có ít nhất một món */
function things(r: Rng, rule: Rule, n: number): Thing[] {
  for (let t = 0; t < 300; t++) {
    const list: Thing[] = [];
    while (list.length < n) {
      const x = randThing(r);
      if (!list.some((y) => thingText(y) === thingText(x))) list.push(x);
    }
    const boxes = new Set(list.map((x) => sortBox(rule, x)));
    if (boxes.size === boxCount(rule)) return list;
  }
  return Array.from({ length: n }, () => randThing(r));
}

function makeRule(r: Rng, big: boolean, lv: Level): Rule {
  const a = randTest(r);
  if (lv === 1 || (!big && lv === 2)) return { kind: 'one', a };
  const b = randTest(r, a.attr);
  if (!big) return { kind: 'tree', a, b };
  return lv === 2 ? { kind: 'and', a, b } : { kind: 'tree', a, b };
}

export interface SortPuzzle {
  mode: 'apply' | 'guess';
  rule: Rule;
  items: Thing[];
  /** mode guess: các luật để chọn (luật đúng nằm trong đó, các luật kia sai với ít nhất một món) */
  options?: string[];
  answer?: string;
}

const sameRule = (a: Rule, b: Rule, xs: Thing[]) => xs.every((x) => sortBox(a, x) === sortBox(b, x));

export function sortRound(slug: string, big: boolean, lv: Level, attempt: number): SortPuzzle[] {
  const r = rngFrom(`tech1|sort|${slug}|${lv}|${attempt}`);
  const out: SortPuzzle[] = [];
  for (let i = 0; i < ROUND; i++) {
    const rule = makeRule(r, big, lv);
    const guess = rule.kind !== 'tree' && i >= 3;
    if (!guess) {
      out.push({ mode: 'apply', rule, items: things(r, rule, big ? 7 : 6) });
      continue;
    }
    const items = things(r, rule, 7);
    const answer = ruleText(rule)[0];
    const opts = [answer];
    for (let t = 0; t < 200 && opts.length < 4; t++) {
      const other: Rule = rule.kind === 'one' ? { kind: 'one', a: randTest(r) } : (() => { const a2 = randTest(r); return { kind: 'and', a: a2, b: randTest(r, a2.attr) } as Rule; })();
      const txt = ruleText(other)[0];
      if (!opts.includes(txt) && !sameRule(other, rule, items)) opts.push(txt);
    }
    // trộn
    for (let k = opts.length - 1; k > 0; k--) {
      const j = int(r, 0, k);
      [opts[k], opts[j]] = [opts[j], opts[k]];
    }
    out.push({ mode: 'guess', rule, items, options: opts, answer });
  }
  return out;
}

export const GAMES = [
  { id: 'robot', title: 'Rô-bốt tìm đường', icon: '🤖', desc: 'Viết chuỗi lệnh cho rô-bốt đi trên lưới ô, tránh đá, tới ngôi sao.' },
  { id: 'debug', title: 'Thám tử gỡ lỗi', icon: '🔍', desc: 'Chuỗi lệnh có một chỗ sai. Con tìm lệnh sai và sửa lại.' },
  { id: 'sort', title: 'Máy phân loại', icon: '🗂️', desc: 'Làm theo luật "nếu… thì…" để xếp đồ vào hộp, rồi đoán luật của máy.' },
] as const;
export type GameId = (typeof GAMES)[number]['id'];
