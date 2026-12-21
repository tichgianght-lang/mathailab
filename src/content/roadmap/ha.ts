/*
 * Minh Hà (lớp 2): suy luận độc lập, trình bày, bài mở, giải thích bằng lời.
 * Tuần 2 tính nhẩm + giải thích vì sao · Tuần 3 bài mở "có bao nhiêu cách" · Tuần 4 quy luật dãy hình.
 * Tuần 5 nghỉ Tết (không có bài) · Tuần 6 đố vui Tết (tuần nhẹ) · Tuần 7 toán tuổi, hiệu không đổi, trình bày 3 dòng.
 * Tuần 8 đếm hình và tự tạo hình đố · Tuần 9 logic "ai nói đúng" bằng bảng · Tuần 10 trồng cây, cắt khúc.
 * Tuần 11 thử thách mở cấp 4, 3 cách giải · Tuần 12 đánh giá lại (ôn tuần 2–11).
 * Câu đố logic tuần 9 được sinh rồi thử mọi trường hợp, chỉ dùng đề có đúng một đáp án.
 */
import { C2, NAMES, figFan, figPoints, figRow, figSquares, figStairs, figTriangles, int, mc, num, open, shuffle, yesNo, type Rng, type RmItem, type RmWeek } from './core';

function pair(r: Rng, tLo = 1, tHi = 3): [number, number] {
  const u = int(r, 1, 9);
  return [int(r, tLo, tHi) * 10 + u, int(r, tLo, tHi) * 10 + (10 - u)];
}
const seq = (t: Array<number | string>) => t.join(', ');

/** Đếm số cách viết N thành tổng các tờ tiền mệnh giá coins (không kể thứ tự) */
export function countWays(N: number, coins: number[]): number {
  const ways = Array(N + 1).fill(0);
  ways[0] = 1;
  for (const c of coins) for (let v = c; v <= N; v++) ways[v] += ways[v - c];
  return ways[N];
}
/** Liệt kê các cách (để hiện lời giải) */
function listWays(N: number, coins: number[]): number[][] {
  const out: number[][] = [];
  const rec = (i: number, left: number, cur: number[]) => {
    if (i === coins.length) {
      if (left === 0) out.push(cur);
      return;
    }
    for (let k = 0; k * coins[i] <= left; k++) rec(i + 1, left - k * coins[i], [...cur, k]);
  };
  rec(0, N, []);
  return out;
}

/** Lỗi hay gặp: quên nhớ (cộng) hoặc lấy số lớn trừ số bé ở từng hàng (trừ) */
function wrongAdd(a: number, b: number) {
  return a + b - 10;
}
function wrongSub(a: number, b: number) {
  return Math.abs(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10));
}

const SHAPES = ['▲', '●', '■', '★', '◆'];

/* ---------- Tuần 6–12: hình vẽ và câu đố logic riêng của Hà ---------- */
const INK = '#1d2b53';
const STH = `stroke="${INK}" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round"`;
function svgH(w: number, h: number, body: string) {
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial" font-size="15">${body}</svg>`;
}

/** Tháp số: các hàng từ đỉnh xuống đáy; mỗi ô bằng tổng hai ô ngay dưới. '' là ô trống, '?' là ô cần tìm */
function figPyramid(rows: Array<Array<number | string>>) {
  const bw = 52, bh = 34, n = rows.length, w = n * bw + 20, h = n * bh + 20;
  let b = '';
  rows.forEach((row, i) => {
    const off = 10 + ((n - row.length) * bw) / 2;
    row.forEach((v, j) => {
      const x = off + j * bw, y = 10 + i * bh;
      b += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" stroke="${INK}" stroke-width="2" fill="${v === '?' ? '#fff3c4' : '#ffffff'}"/>`;
      if (v !== '') b += `<text x="${x + bw / 2}" y="${y + 23}" text-anchor="middle" font-weight="bold">${v}</text>`;
    });
  });
  return svgH(w, h, b);
}

/** Lưới ô vuông rows × cols (ô vuông thật, để đếm hình vuông) */
function figGridSq(rows: number, cols: number) {
  const s = cols > 5 ? 34 : 44, w = cols * s + 20, h = rows * s + 20;
  let b = `<rect x="10" y="10" width="${cols * s}" height="${rows * s}" ${STH}/>`;
  for (let i = 1; i < cols; i++) b += `<line x1="${10 + i * s}" y1="10" x2="${10 + i * s}" y2="${10 + rows * s}" ${STH}/>`;
  for (let j = 1; j < rows; j++) b += `<line x1="10" y1="${10 + j * s}" x2="${10 + cols * s}" y2="${10 + j * s}" ${STH}/>`;
  return svgH(w, h, b);
}

/** Hàng cây dọc đường: k khoảng; trồng cả hai đầu / một đầu / không trồng ở hai đầu */
function figTrees(k: number, mode: 'both' | 'one' | 'none') {
  const s = Math.min(44, Math.floor(300 / k)), w = k * s + 40;
  let b = `<line x1="20" y1="56" x2="${20 + k * s}" y2="56" ${STH}/>`;
  for (let i = 0; i <= k; i++) {
    const x = 20 + i * s;
    b += `<line x1="${x}" y1="50" x2="${x}" y2="62" stroke="${INK}" stroke-width="2"/>`;
    const tree = mode === 'both' || (mode === 'one' && i < k) || (mode === 'none' && i > 0 && i < k);
    if (tree) b += `<rect x="${x - 2}" y="38" width="4" height="14" fill="#8d5524"/><circle cx="${x}" cy="30" r="10" fill="#4caf50"/>`;
  }
  return svgH(w, 72, b);
}

/** Cây trồng quanh hồ (vòng khép kín) */
function figLoop(n: number) {
  const R = 62, c = 90;
  let b = `<circle cx="${c}" cy="${c}" r="${R}" ${STH}/><circle cx="${c}" cy="${c}" r="${R - 18}" fill="#cfe8ff"/>`;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    b += `<circle cx="${(c + R * Math.cos(a)).toFixed(1)}" cy="${(c + R * Math.sin(a)).toFixed(1)}" r="9" fill="#4caf50"/>`;
  }
  return svgH(180, 180, b);
}

const DAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const RANK = ['nhất', 'nhì', 'ba', 'tư'];
const addStr = (v: number, times: number) => Array.from({ length: times }, () => v).join(' + ');

/** Mọi hoán vị của 0..n−1 */
function perms(n: number): number[][] {
  if (n === 0) return [[]];
  const out: number[][] = [];
  for (const p of perms(n - 1)) for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), n - 1, ...p.slice(i)]);
  return out;
}

/** Câu đố "ai có gì" (3 bạn, 3 thứ). Lời giải tìm bằng cách thử mọi cách ghép, luôn có đúng một */
const THEMES = [
  { verb: 'nuôi', intro: 'mỗi bạn nuôi một con vật khác nhau', q: 'nuôi con gì', items: ['mèo', 'chó', 'thỏ'] },
  { verb: 'thích ăn', intro: 'mỗi bạn thích ăn một món khác nhau', q: 'thích ăn món gì', items: ['bánh chưng', 'mứt dừa', 'dưa hấu'] },
  { verb: 'mặc áo', intro: 'mỗi bạn mặc một chiếc áo màu khác nhau', q: 'mặc áo màu gì', items: ['đỏ', 'xanh', 'vàng'] },
  { verb: 'chơi', intro: 'mỗi bạn chơi một môn khác nhau', q: 'chơi môn gì', items: ['cờ vua', 'bóng đá', 'nhảy dây'] },
];
export function exclusionPuzzle(r: Rng) {
  const P = shuffle(r, NAMES).slice(0, 3);
  const th = THEMES[int(r, 0, THEMES.length - 1)];
  const it = shuffle(r, th.items);
  const variant = int(r, 0, 1);
  const clues: Array<[number, number]> = [[0, 1], [0, 2], variant === 0 ? [1, 2] : [2, 1]];
  const sols = perms(3).filter((p) => clues.every(([who, item]) => p[who] !== item));
  const sol = sols[0];
  const has = (i: number) => it[sol[i]];
  const story =
    `${P[0]}, ${P[1]}, ${P[2]}: ${th.intro} (${it.join(', ')}).\n` +
    `${P[0]} không ${th.verb} ${it[1]}, cũng không ${th.verb} ${it[2]}.\n` +
    (variant === 0 ? `${P[1]} không ${th.verb} ${it[2]}.` : `${P[2]} không ${th.verb} ${it[1]}.`);
  const explain =
    variant === 0
      ? `Lập bảng: ${P[0]} ✗ ${it[1]}, ✗ ${it[2]} → ${P[0]} ${th.verb} ${it[0]}. Cột ${it[0]} đã có ✓ nên ${P[1]} ✗ ${it[0]}; ${P[1]} cũng ✗ ${it[2]} → ${P[1]} ${th.verb} ${it[1]}. Còn lại ${P[2]} ${th.verb} ${it[2]}.`
      : `Lập bảng: ${P[0]} ✗ ${it[1]}, ✗ ${it[2]} → ${P[0]} ${th.verb} ${it[0]}. Còn ${it[1]} và ${it[2]} cho ${P[1]} và ${P[2]}. ${P[2]} ✗ ${it[1]} → ${P[2]} ${th.verb} ${it[2]}, nên ${P[1]} ${th.verb} ${it[1]}.`;
  return { P, th, it, has, story, explain, nSolutions: sols.length };
}

/** Câu đố "ai nói thật": mọi bộ 3 câu nói có đúng một thủ phạm khi biết số bạn nói thật */
type St = { is: boolean; who: number };
let truthMemo: Record<number, St[][]> | null = null;
function truthSets() {
  if (truthMemo) return truthMemo;
  const sets: Record<number, St[][]> = { 1: [], 2: [] };
  const opts: St[] = [];
  for (const is of [true, false]) for (let w = 0; w < 3; w++) opts.push({ is, who: w });
  for (const a of opts) for (const b of opts) for (const c of opts) {
    const st = [a, b, c];
    const counts = [0, 1, 2].map((x) => st.filter((s) => (x === s.who) === s.is).length);
    for (const T of [1, 2]) if (counts.filter((v) => v === T).length === 1) sets[T].push(st);
  }
  truthMemo = sets;
  return sets;
}
const DEEDS = ['làm đổ lọ hoa', 'ăn miếng mứt cuối cùng', 'giấu đôi dép của bố', 'vẽ con mèo lên bảng', 'tắt chiếc đèn lồng'];
export function truthPuzzle(r: Rng, T0?: number) {
  const P = shuffle(r, NAMES).slice(0, 3);
  const T = T0 ?? int(r, 1, 2);
  const deed = DEEDS[int(r, 0, DEEDS.length - 1)];
  const list = truthSets()[T];
  const st = list[int(r, 0, list.length - 1)];
  const truth = (x: number, s: St) => (x === s.who) === s.is;
  const counts = [0, 1, 2].map((x) => st.filter((s) => truth(x, s)).length);
  const culprit = counts.indexOf(T);
  const say = (i: number, s: St) => (s.who === i ? (s.is ? 'Chính tớ.' : 'Không phải tớ.') : s.is ? `Là ${P[s.who]}.` : `Không phải ${P[s.who]}.`);
  const story =
    `Một trong ba bạn ${P.join(', ')} đã ${deed}.\n` +
    st.map((s, i) => `${P[i]} nói: “${say(i, s)}”`).join('\n') +
    `\nBiết rằng chỉ có đúng ${T} bạn nói thật.`;
  const table = [0, 1, 2]
    .map((x) => `Nếu là ${P[x]}: ${st.map((s, i) => `${P[i]} ${truth(x, s) ? 'Đ' : 'S'}`).join(', ')} → ${counts[x]} câu đúng ${counts[x] === T ? '✓' : '✗'}`)
    .join('\n');
  return { P, T, deed, st, counts, culprit, story, table, explain: `Thử từng bạn (Đ: nói đúng, S: nói sai):\n${table}\nVậy ${P[culprit]} đã ${deed}.` };
}

/** Câu đố xếp thứ tự về đích: thêm dần các dữ kiện đúng cho đến khi chỉ còn một thứ tự, rồi bỏ dữ kiện thừa */
export function orderPuzzle(r: Rng, n = 3) {
  const P = shuffle(r, NAMES).slice(0, n);
  const ord = shuffle(r, Array.from({ length: n }, (_, i) => i));
  const rank: number[] = [];
  ord.forEach((p, pos) => (rank[p] = pos));
  type Clue = { text: string; ok: (rk: number[]) => boolean };
  const pool: Clue[] = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (rank[a] < rank[b]) pool.push({ text: `${P[a]} về đích trước ${P[b]}.`, ok: (rk) => rk[a] < rk[b] });
  for (let p = 0; p < n; p++) for (let k = 0; k < n; k++) if (k !== rank[p]) pool.push({ text: `${P[p]} không về thứ ${RANK[k]}.`, ok: (rk) => rk[p] !== k });
  const all = perms(n);
  const count = (cs: Clue[]) => all.filter((rk) => cs.every((c) => c.ok(rk))).length;
  const chosen: Clue[] = [];
  for (const c of shuffle(r, pool)) {
    if (count(chosen) === 1) break;
    chosen.push(c);
  }
  for (let i = chosen.length - 1; i >= 0; i--) {
    const rest = chosen.filter((_, j) => j !== i);
    if (count(rest) === 1) chosen.splice(i, 1);
  }
  const story = `${P.join(', ')} chạy thi, không ai về cùng lúc.\n${chosen.map((c) => c.text).join('\n')}`;
  const explain = `${P.length} bạn có ${all.length} thứ tự về đích. Gạch các thứ tự trái với dữ kiện, chỉ còn một: ${ord.map((p) => P[p]).join(' – ')}.`;
  return { P, ord, rank, story, explain, nSolutions: count(chosen) };
}

/** Các cách điền dấu − trước một số trong 20 □ 1 □ 2 □ 3 □ 4 để có tổng các số bị trừ bằng k */
function signWays(k: number): string[] {
  const out: string[] = [];
  for (let m = 0; m < 16; m++) {
    let s = 0;
    for (let i = 0; i < 4; i++) if (m & (1 << i)) s += i + 1;
    if (s === k) out.push('20 ' + [1, 2, 3, 4].map((v, i) => `${m & (1 << i) ? '−' : '+'} ${v}`).join(' '));
  }
  return out;
}

export const HA_WEEKS: RmWeek[] = [
  {
    week: 2,
    title: 'Tính nhẩm và giải thích vì sao',
    lessons: [
      {
        id: 'ha-w2-1',
        week: 2,
        title: 'Gom tròn chục và nói vì sao',
        goal: 'Tính nhanh bằng cách gom tròn chục, và nói được vì sao cách đó đúng.',
        minutes: 30,
        theory:
          'Đổi chỗ các số hạng thì tổng **không đổi**. Vì vậy con được chọn cộng cặp nào trước.\n' +
          'Cặp "bạn thân": hàng đơn vị cộng lại bằng 10 (1 và 9, 2 và 8, 3 và 7, 4 và 6, 5 và 5).\n' +
          'Khi trình bày, con viết: **"Vì … nên con ghép … với …"**.',
        example: {
          problem: 'Tính nhanh: 26 + 38 + 14',
          solution: 'Vì 6 + 4 = 10 nên con ghép 26 với 14: (26 + 14) + 38 = 40 + 38 = 78.',
        },
        items: (r) => {
          const [a, c] = pair(r, 1, 3), b = int(r, 11, 99 - a - c);
          const [p, q] = pair(r, 1, 3);
          let m = int(r, 11, 99 - p - q);
          if (m === p || m === q) m = m + 1 === p || m + 1 === q ? m + 2 : m + 1;
          const [e, h] = pair(r, 1, 2), [f, g] = pair(r, 1, 2);
          let x = int(r, 12, 78);
          if (x % 10 === 0) x++;
          const up = Math.ceil(x / 10) * 10;
          const [s, t] = pair(r, 1, 5);
          const others = [2, 3, 4].map((k) => Math.floor(t / 10) * 10 + ((t % 10) + k) % 10).filter((v) => v > 0);
          const u = int(r, 1, 9), A = int(r, 1, 5) * 100 + int(r, 0, 8) * 10 + u, B = int(r, 1, 6) * 10 + (10 - u), M = int(r, 21, 79);
          return [
            num(`Tính nhanh: ${a} + ${b} + ${c} = ?`, a + b + c, `Vì ${a % 10} + ${c % 10} = 10 nên ghép ${a} với ${c}: ${a + c} + ${b} = ${a + b + c}.`),
            mc(r, `Khi tính ${p} + ${m} + ${q}, vì sao nên cộng ${p} với ${q} trước?`, `Vì ${p} + ${q} được số tròn chục, cộng tiếp dễ hơn`, ['Vì phải cộng từ trái sang phải', `Vì ${p} + ${q} là số lẻ`, 'Vì số đứng giữa phải cộng sau cùng'], `${p} + ${q} = ${p + q} là số tròn chục. Đổi chỗ các số hạng thì tổng không đổi nên con được cộng cặp này trước.`),
            num(`Tính nhanh: ${e} + ${f} + ${h} + ${g} = ?`, e + f + g + h, `(${e} + ${h}) + (${f} + ${g}) = ${e + h} + ${f + g} = ${e + f + g + h}.`),
            num(`${x} cần thêm bao nhiêu để được số tròn chục gần nhất lớn hơn nó?`, up - x, `Số tròn chục gần nhất lớn hơn ${x} là ${up}. ${up} − ${x} = ${up - x}.`),
            mc(r, `Số nào ghép với ${s} được số tròn chục?`, String(t), others.map(String), `${s % 10} + ${t % 10} = 10.`),
            num(`⭐ Tính nhanh: ${A} + ${M} + ${B} = ?`, A + B + M, `Vì ${u} + ${10 - u} = 10 nên ghép ${A} với ${B}: ${A + B} + ${M} = ${A + B + M}.`, { star: true }),
          ];
        },
        open: 'Giải thích bằng lời cho em Minh Tú hoặc chị Châu: vì sao được đổi chỗ các số khi cộng?',
      },
      {
        id: 'ha-w2-2',
        week: 2,
        title: 'Tách số để cộng, trừ',
        goal: 'Tách một số thành hai phần để đi qua số tròn chục, viết từng bước.',
        minutes: 30,
        theory:
          'Cộng qua số tròn chục: **tách số thứ hai** để làm tròn số thứ nhất.\n' +
          '47 + 25 = 47 + 3 + 22 = 50 + 22 = 72.\n' +
          'Trừ qua số tròn chục: 63 − 18 = 63 − 3 − 15 = 60 − 15 = 45.',
        example: {
          problem: 'Tính 58 + 26 bằng cách tách số.',
          solution: '58 thiếu 2 là 60. Tách 26 = 2 + 24: 58 + 2 + 24 = 60 + 24 = 84.',
        },
        items: (r) => {
          let a = int(r, 21, 68);
          if (a % 10 === 0) a++;
          const need = 10 - (a % 10), b = int(r, need + 11, 99 - a);
          const c = int(r, 4, 9) * 10 + int(r, 1, 8);
          const cu = c % 10;
          const d = int(r, 1, Math.floor(c / 10) - 2) * 10 + int(r, cu + 1, 9);
          let e = int(r, 23, 66);
          if (e % 10 === 0) e++;
          const en = 10 - (e % 10), f = int(r, en + 11, 99 - e);
          let A = int(r, 312, 586);
          if (A % 10 === 0) A++;
          const An = 10 - (A % 10), B = int(r, An + 12, 99);
          return [
            num(`${a} + ${b} = ${a} + ${need} + ?`, b - need, `${b} = ${need} + ${b - need}. Rồi ${a} + ${need} = ${a + need}; ${a + need} + ${b - need} = ${a + b}.`),
            num(`Tính bằng cách tách số: ${a} + ${b} = ?`, a + b, `${a + need} + ${b - need} = ${a + b}.`),
            num(`${c} − ${d} = ${c} − ${cu} − ?`, d - cu, `Tách ${d} = ${cu} + ${d - cu}. ${c} − ${cu} = ${c - cu}; ${c - cu} − ${d - cu} = ${c - d}.`),
            num(`Tính bằng cách tách số: ${c} − ${d} = ?`, c - d, `${c} − ${cu} = ${c - cu}, rồi trừ tiếp ${d - cu}: ${c - d}.`),
            mc(r, `Cách tách nào đúng để tính ${e} + ${f}?`, `${e} + ${en} + ${f - en}`, [`${e} + ${en} + ${f}`, `${e} + ${en} + ${f + en}`, `${e} + ${en + 1} + ${f - en}`], `Lấy ${en} từ ${f} cho ${e} thì ${f} còn ${f - en}.`),
            num(`⭐ Tính bằng cách tách số: ${A} + ${B} = ?`, A + B, `${A} + ${An} = ${A + An}; ${B} − ${An} = ${B - An}; ${A + An} + ${B - An} = ${A + B}.`, { star: true }),
          ];
        },
        open: 'Viết lại từng bước con tính 64 − 27 bằng cách tách số. Con có cách tách khác không?',
      },
      {
        id: 'ha-w2-3',
        week: 2,
        title: 'Thám tử tìm lỗi sai',
        goal: 'Kiểm tra bài của bạn, chỉ ra lỗi và sửa lại cho đúng.',
        minutes: 30,
        theory:
          'Hai lỗi hay gặp khi đặt tính:\n' +
          '• Cộng có nhớ mà **quên nhớ 1** sang hàng chục: 48 + 35 = 73 (sai, đúng là 83).\n' +
          '• Trừ có mượn mà **lấy số lớn trừ số bé** ở hàng đơn vị: 52 − 27 = 35 (sai, đúng là 25).\n' +
          'Cách kiểm tra phép trừ: lấy **hiệu + số trừ** xem có bằng số bị trừ không.',
        example: {
          problem: 'Bạn Nam tính 63 − 28 = 45. Đúng hay sai?',
          solution: 'Kiểm tra: 45 + 28 = 73, không bằng 63, nên sai. Đúng là 63 − 28 = 35 (3 không trừ được 8, mượn 1 chục).',
        },
        items: (r) => {
          const nm = shuffle(r, ['Nam', 'Bình', 'Lan', 'Chi', 'Khôi']);
          const ua = int(r, 4, 9), ub = int(r, 10 - ua, 9);
          const a = int(r, 1, 4) * 10 + ua, b = int(r, 1, 4) * 10 + ub;
          const addRight = r() < 0.35, addShown = addRight ? a + b : wrongAdd(a, b);
          const sa = int(r, 0, 5), sb = int(r, sa + 1, 9);
          const c = int(r, 5, 9) * 10 + sa, d = int(r, 1, Math.floor(c / 10) - 1) * 10 + sb;
          const subRight = r() < 0.35, subShown = subRight ? c - d : wrongSub(c, d);
          const p = int(r, 1, 3) * 10 + int(r, 5, 9), q = int(r, 1, 4) * 10 + int(r, 5, 9);
          const kind = r() < 0.5 ? 'add' : 'sub';
          const fixedP = kind === 'add' ? p : 90 + int(r, 0, 4), fixedQ = kind === 'add' ? q : int(r, 1, 7) * 10 + int(r, (fixedP % 10) + 1, 9);
          return [
            yesNo(`Bạn ${nm[0]} tính ${a} + ${b} = ${addShown}. Bạn làm đúng hay sai?`, addRight, addRight ? `Đúng: ${a} + ${b} = ${a + b}.` : `Sai: ${ua} + ${ub} = ${ua + ub}, viết ${(ua + ub) % 10} nhớ 1 sang hàng chục. Bạn quên nhớ 1. Đúng là ${a + b}.`),
            num(`Kết quả đúng của ${a} + ${b} là bao nhiêu?`, a + b, `${a} + ${b} = ${a + b}.`),
            yesNo(`Bạn ${nm[1]} tính ${c} − ${d} = ${subShown}. Bạn làm đúng hay sai?`, subRight, subRight ? `Đúng: ${subShown} + ${d} = ${c}.` : `Sai. Kiểm tra: ${subShown} + ${d} = ${subShown + d}, không bằng ${c}. ${sa} không trừ được ${sb}, phải mượn 1 chục.`),
            num(`Kết quả đúng của ${c} − ${d} là bao nhiêu?`, c - d, `${c} − ${d} = ${c - d}. Kiểm tra: ${c - d} + ${d} = ${c}.`),
            mc(
              r,
              kind === 'add' ? `Bạn ${nm[2]} tính ${fixedP} + ${fixedQ} = ${wrongAdd(fixedP, fixedQ)}. Bạn đã quên điều gì?` : `Bạn ${nm[2]} tính ${fixedP} − ${fixedQ} = ${wrongSub(fixedP, fixedQ)}. Bạn đã nhầm ở đâu?`,
              kind === 'add' ? 'Quên nhớ 1 sang hàng chục' : 'Lấy số lớn trừ số bé ở hàng đơn vị, không mượn',
              kind === 'add' ? ['Quên mượn 1 ở hàng chục', 'Đặt tính lệch hàng', 'Cộng nhầm thành trừ'] : ['Quên nhớ 1 sang hàng chục', 'Đặt tính lệch hàng', 'Trừ nhầm thành cộng'],
              kind === 'add' ? `Đúng là ${fixedP + fixedQ}.` : `Đúng là ${fixedP - fixedQ}.`,
            ),
            open(`⭐ Con tự viết một phép trừ có lỗi sai (như bạn ${nm[1]}) rồi viết lời chỉ cho bạn cách sửa.`, 'Bố mẹ đọc cùng con: lỗi được chỉ đúng chỗ (hàng nào, quên nhớ hay quên mượn) và có cách kiểm tra lại.', { star: true }),
          ];
        },
        open: 'Con hay mắc lỗi nào nhất? Viết một mẹo để con tự nhắc mình.',
      },
      {
        id: 'ha-w2-4',
        week: 2,
        title: 'Một phép tính, nhiều cách',
        goal: 'Tìm hai cách tính, so sánh và nói cách nào con thích hơn.',
        minutes: 35,
        theory:
          'Một phép tính có thể giải bằng nhiều cách: **gom tròn chục**, **mượn bù** (29 → 30), **tách số**.\n' +
          'Cách nào cũng phải ra **cùng một kết quả**. Nếu hai cách ra khác nhau, chắc chắn có chỗ nhầm.\n' +
          'Khi trình bày, con viết rõ từng bước để người khác đọc hiểu.',
        example: {
          problem: 'Tính 39 + 46 bằng hai cách.',
          solution: 'Cách 1 (mượn bù): 40 + 45 = 85. Cách 2 (tách số): 39 + 1 + 45 = 40 + 45 = 85. Hai cách cùng ra 85.',
        },
        items: (r) => {
          const a = int(r, 1, 5) * 10 + 9, b = int(r, 14, 99 - a);
          const c = int(r, 61, 97), d = int(r, 1, Math.floor(c / 10) - 2) * 10 + 9;
          const S = int(r, 40, 90), k = int(r, 3, 9);
          const D = int(r, 10, 40), k2 = int(r, 2, 8);
          const m = int(r, 1, 5) * 10 + 8, n = int(r, 1, 3) * 10 + int(r, 3, 9);
          return [
            num(`Tính: ${a} + ${b} = ?`, a + b, `Mượn bù: ${a + 1} + ${b - 1} = ${a + b}.`),
            mc(r, `Cách nào tính đúng ${a} + ${b}?`, `${a + 1} + ${b - 1}`, [`${a + 1} + ${b + 1}`, `${a - 1} + ${b - 1}`, `${a + 1} + ${b}`], `Một số thêm 1 thì số kia bớt 1, tổng không đổi.`),
            num(`Tính: ${c} − ${d} = ?`, c - d, `${c} − ${d + 1} + 1 = ${c - d}.`),
            num(`Tổng của hai số là ${S}. Giữ nguyên số thứ nhất, thêm ${k} vào số thứ hai. Tổng mới là bao nhiêu?`, S + k, `Một số hạng thêm ${k} thì tổng cũng thêm ${k}: ${S} + ${k} = ${S + k}.`),
            num(`⭐ Hiệu của hai số là ${D}. Nếu thêm ${k2} vào CẢ hai số thì hiệu mới là bao nhiêu?`, D, `Thêm cùng một số vào cả số bị trừ và số trừ thì hiệu không đổi: vẫn là ${D}.`, { star: true }),
            open(`Viết 2 cách tính ${m} + ${n}. Con thích cách nào hơn? Vì sao?`, `Ví dụ: mượn bù ${m + 2} + ${n - 2} = ${m + n}; tách số ${m} + ${n - (n % 10)} + ${n % 10} = ${m + n}.`),
          ];
        },
        open: 'Nghĩ ra một câu đố "hiệu không đổi" hoặc "tổng không đổi" cho bố mẹ giải.',
      },
    ],
  },
  {
    week: 3,
    title: 'Bài mở: có bao nhiêu cách?',
    lessons: [
      {
        id: 'ha-w3-1',
        week: 3,
        title: 'Hai số có tổng bằng …',
        goal: 'Liệt kê có thứ tự để tìm đủ mọi cách, không sót, không trùng.',
        minutes: 30,
        theory:
          'Để tìm **mọi cách** viết 10 thành tổng hai số, con liệt kê **theo thứ tự** số thứ nhất tăng dần:\n' +
          '0 + 10, 1 + 9, 2 + 8, 3 + 7, 4 + 6, 5 + 5. Dừng ở 5 + 5 vì sau đó lặp lại (6 + 4 giống 4 + 6).\n' +
          'Có **6 cách** (không kể thứ tự).',
        example: {
          problem: 'Có bao nhiêu cách viết 20 thành tổng hai số (không kể thứ tự, được dùng số 0)?',
          solution: '0 + 20, 1 + 19, 2 + 18, …, 10 + 10. Số thứ nhất từ 0 đến 10: 11 cách.',
        },
        items: (r) => {
          const N1 = int(r, 8, 16), N2 = int(r, 8, 16), N3 = int(r, 9, 17), T = int(r, 6, 10), N4 = int(r, 10, 16);
          let digitPairs = 0;
          for (let x = 0; x <= 9; x++) for (let y = x; y <= 9; y++) if (x + y === N4) digitPairs++;
          return [
            num(`Có bao nhiêu cách viết ${N1} thành tổng hai số (không kể thứ tự, được dùng số 0)?`, Math.floor(N1 / 2) + 1, `0 + ${N1}, 1 + ${N1 - 1}, …, ${Math.floor(N1 / 2)} + ${N1 - Math.floor(N1 / 2)}: ${Math.floor(N1 / 2) + 1} cách.`),
            num(`Có bao nhiêu cách viết ${N2} thành tổng hai số KHÁC 0 (không kể thứ tự)?`, Math.floor(N2 / 2), `Bắt đầu từ 1 + ${N2 - 1} đến ${Math.floor(N2 / 2)} + ${N2 - Math.floor(N2 / 2)}: ${Math.floor(N2 / 2)} cách.`),
            num(`Có bao nhiêu cách viết ${N3} thành tổng hai số khác 0 và KHÁC NHAU (không kể thứ tự)?`, Math.floor((N3 - 1) / 2), `Bỏ cách có hai số bằng nhau${N3 % 2 === 0 ? ` (${N3 / 2} + ${N3 / 2})` : ' (không có, vì ' + N3 + ' là số lẻ)'}: còn ${Math.floor((N3 - 1) / 2)} cách.`),
            num(`Có bao nhiêu cách viết ${T * 10} thành tổng hai số TRÒN CHỤC (không kể thứ tự, được dùng số 0)?`, Math.floor(T / 2) + 1, `0 + ${T * 10}, 10 + ${T * 10 - 10}, …: giống viết ${T} thành tổng hai số, có ${Math.floor(T / 2) + 1} cách.`),
            mc(r, 'Để không bỏ sót cách nào, con nên liệt kê thế nào?', 'Cho số thứ nhất tăng dần 0, 1, 2… cho đến khi lặp lại', ['Nghĩ cách nào viết cách đó', 'Chỉ viết các số chẵn', 'Viết thật nhiều cho chắc'], 'Liệt kê có thứ tự giúp không sót và biết lúc nào dừng.'),
            num(`⭐ Có bao nhiêu cách viết ${N4} thành tổng hai số có MỘT chữ số (không kể thứ tự)?`, digitPairs, `Số lớn nhất là 9: ${Array.from({ length: digitPairs }, (_, i) => `${N4 - 9 + i} + ${9 - i}`).join(', ')}: ${digitPairs} cách.`, { star: true }),
          ];
        },
        open: 'Có bao nhiêu cách để được 20? Con tìm càng nhiều cách càng tốt, được dùng cả phép cộng và phép trừ (ví dụ 25 − 5).',
      },
      {
        id: 'ha-w3-2',
        week: 3,
        title: 'Đổi tiền',
        goal: 'Liệt kê theo số tờ tiền lớn nhất để đếm đủ mọi cách đổi.',
        minutes: 35,
        theory:
          'Đổi 10 nghìn đồng bằng tờ 2 nghìn và 5 nghìn: con **bắt đầu từ tờ lớn nhất**.\n' +
          '• 0 tờ 5 nghìn: còn 10 nghìn = 5 tờ 2 nghìn ✓\n• 1 tờ 5 nghìn: còn 5 nghìn, không đổi được bằng tờ 2 nghìn ✗\n• 2 tờ 5 nghìn ✓\n' +
          'Có **2 cách**.',
        example: {
          problem: 'Đổi 12 nghìn đồng bằng tờ 2 nghìn và 5 nghìn có mấy cách?',
          solution: '0 tờ 5 nghìn: 6 tờ 2 nghìn ✓. 1 tờ 5 nghìn: còn 7 ✗. 2 tờ 5 nghìn: còn 2 = 1 tờ 2 nghìn ✓. Có 2 cách.',
        },
        items: (r) => {
          const N1 = int(r, 14, 22), N2 = int(r, 6, 10), N3 = pick3(r, [20, 30]), N4 = pick3(r, [50, 40]);
          const w1 = listWays(N1, [5, 2]);
          return [
            num(`Đổi ${N1} nghìn đồng thành tờ 2 nghìn và 5 nghìn. Có bao nhiêu cách?`, countWays(N1, [2, 5]), `Theo số tờ 5 nghìn: ${w1.map((w) => `${w[0]} tờ 5 nghìn + ${w[1]} tờ 2 nghìn`).join('; ') || 'không có cách nào'}. Có ${w1.length} cách.`),
            num(`Đổi ${N2} nghìn đồng thành tờ 1 nghìn và 2 nghìn. Có bao nhiêu cách?`, countWays(N2, [1, 2]), `Số tờ 2 nghìn có thể là 0, 1, …, ${Math.floor(N2 / 2)}: ${Math.floor(N2 / 2) + 1} cách.`),
            num(`Đổi ${N3} nghìn đồng thành tờ 5 nghìn và 10 nghìn. Có bao nhiêu cách?`, countWays(N3, [5, 10]), `Số tờ 10 nghìn từ 0 đến ${N3 / 10}, phần còn lại đổi tờ 5 nghìn: ${countWays(N3, [5, 10])} cách.`),
            mc(r, 'Khi liệt kê cách đổi tiền, con nên bắt đầu thế nào?', 'Từ số tờ tiền lớn nhất: 0 tờ, 1 tờ, 2 tờ…', ['Chọn ngẫu nhiên', 'Từ tờ nhỏ nhất, càng nhiều càng tốt', 'Chỉ dùng một loại tờ'], 'Đi lần lượt theo số tờ lớn nhất thì không sót cách nào.'),
            num(`⭐ Đổi ${N4} nghìn đồng thành tờ 10 nghìn và 20 nghìn. Có bao nhiêu cách?`, countWays(N4, [10, 20]), `Số tờ 20 nghìn từ 0 đến ${Math.floor(N4 / 20)}: ${countWays(N4, [10, 20])} cách.`, { star: true }),
            num(`⭐ Đổi 20 nghìn đồng thành tờ 2 nghìn, 5 nghìn và 10 nghìn. Có bao nhiêu cách?`, countWays(20, [2, 5, 10]), `0 tờ 10 nghìn: đổi 20 bằng 2 và 5 → ${countWays(20, [2, 5])} cách; 1 tờ 10 nghìn: đổi 10 → ${countWays(10, [2, 5])} cách; 2 tờ 10 nghìn: 1 cách. Tổng ${countWays(20, [2, 5, 10])}.`, { star: true }),
          ];
        },
        open: 'Viết ra TẤT CẢ các cách đổi 20 nghìn đồng bằng tờ 2 nghìn, 5 nghìn và 10 nghìn, thành một bảng.',
      },
      {
        id: 'ha-w3-3',
        week: 3,
        title: 'Lập số và chọn số',
        goal: 'Dùng sơ đồ hoặc liệt kê có thứ tự để đếm số cách lập số.',
        minutes: 35,
        theory:
          'Lập số có hai chữ số khác nhau từ 1, 2, 3: chọn **chữ số hàng chục trước**, rồi chọn hàng đơn vị.\n' +
          'Hàng chục là 1: 12, 13. Là 2: 21, 23. Là 3: 31, 32. Có **6 số**.\n' +
          'Chú ý: chữ số **0 không đứng đầu**.',
        example: {
          problem: 'Có bao nhiêu số có hai chữ số khác nhau lập từ 0, 4, 7?',
          solution: 'Hàng chục không được là 0. Hàng chục là 4: 40, 47. Là 7: 70, 74. Có 4 số.',
        },
        items: (r) => {
          const ds = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort();
          const dz = [0, ...shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2).sort()];
          const S = int(r, 3, 12);
          let digitSum = 0;
          for (let n = 10; n <= 99; n++) if (Math.floor(n / 10) + (n % 10) === S) digitSum++;
          const N = int(r, 8, 15);
          let tri = 0;
          for (let x = 1; x <= 9; x++) for (let y = x + 1; y <= 9; y++) for (let z = y + 1; z <= 9; z++) if (x + y + z === N) tri++;
          const count2 = (d: number[]) => {
            let c = 0;
            for (const a of d) for (const b of d) if (a !== b && a !== 0) c++;
            return c;
          };
          const count3 = (d: number[]) => {
            let c = 0;
            for (const a of d) for (const b of d) for (const e of d) if (a !== b && b !== e && a !== e && a !== 0) c++;
            return c;
          };
          return [
            num(`Có bao nhiêu số có hai chữ số khác nhau lập từ ${ds.join(', ')}?`, count2(ds), `Mỗi chữ số hàng chục ghép với 2 chữ số còn lại: 3 × 2 = 6 số.`),
            num(`Có bao nhiêu số có hai chữ số khác nhau lập từ ${dz.join(', ')}?`, count2(dz), `Hàng chục không được là 0, nên chỉ có ${dz[1]} hoặc ${dz[2]}; mỗi trường hợp có 2 cách chọn hàng đơn vị: 4 số.`),
            num(`Có bao nhiêu số có ba chữ số khác nhau lập từ ${ds.join(', ')} (mỗi chữ số dùng một lần)?`, count3(ds), 'Hàng trăm: 3 cách, hàng chục: 2 cách, hàng đơn vị: 1 cách: 3 × 2 × 1 = 6 số.'),
            num(`Có bao nhiêu số có hai chữ số mà tổng hai chữ số bằng ${S}?`, digitSum, `Liệt kê theo hàng chục từ ${Math.max(1, S - 9)} đến ${Math.min(9, S)}: có ${digitSum} số.`),
            mc(r, 'Vì sao lập số có hai chữ số từ 0, 4, 7 lại ít cách hơn từ 1, 2, 3?', 'Vì chữ số 0 không đứng ở hàng chục được', ['Vì 0 là số nhỏ nhất', 'Vì 4 và 7 là số lớn', 'Vì phải dùng hết 3 chữ số'], 'Số 04 thực ra là số 4, chỉ có một chữ số.'),
            num(`⭐ Có bao nhiêu cách viết ${N} thành tổng của ba số KHÁC NHAU từ 1 đến 9 (không kể thứ tự)?`, tri, `Liệt kê với số bé nhất tăng dần: ${listTri(N).join('; ')}. Có ${tri} cách.`, { star: true }),
          ];
        },
        open: 'Tự đặt một đề "lập số" có đúng 4 đáp án. Viết đề và liệt kê 4 số đó.',
      },
      {
        id: 'ha-w3-4',
        week: 3,
        title: 'Bài mở: tìm thật nhiều cách',
        goal: 'Giải bài có nhiều đáp án, trình bày gọn và kiểm tra đủ.',
        minutes: 40,
        theory:
          'Bài mở không có một đáp án duy nhất. Con cần:\n' +
          '1. **Hiểu điều kiện** của đề (dùng số nào, phép tính nào).\n' +
          '2. **Liệt kê có thứ tự** để không sót.\n' +
          '3. **Kiểm tra lại** từng cách.',
        example: {
          problem: 'Có 3 áo (đỏ, xanh, vàng) và 2 quần (đen, trắng). Có bao nhiêu cách chọn một bộ quần áo?',
          solution: 'Mỗi áo đi với 2 quần: áo đỏ 2 cách, áo xanh 2 cách, áo vàng 2 cách. Tổng 3 × 2 = 6 cách.',
        },
        items: (r) => {
          const k = int(r, 2, 6);
          const ao = int(r, 2, 4), quan = int(r, 2, 3);
          const n = int(r, 3, 6);
          const kids = shuffle(r, ['Tú', 'Hà', 'Châu']);
          const set = shuffle(r, [2, 3, 4, 5, 6, 7, 8]).slice(0, 5).sort((a, b) => a - b);
          return [
            num(`Có bao nhiêu số có hai chữ số mà chữ số hàng chục lớn hơn chữ số hàng đơn vị đúng ${k}?`, 10 - k, `Hàng đơn vị có thể là 0, 1, …, ${9 - k} (hàng chục là ${k}, …, 9): ${10 - k} số.`),
            num(`Có ${ao} chiếc áo và ${quan} chiếc quần. Có bao nhiêu cách chọn một bộ gồm 1 áo và 1 quần?`, ao * quan, `Mỗi áo đi với ${quan} quần: ${ao} × ${quan} = ${ao * quan} cách.`),
            num(`Có ${n} bạn. Cô chọn 2 bạn trực nhật. Có bao nhiêu cách chọn?`, C2(n), `Bạn thứ nhất ghép với ${n - 1} bạn còn lại, bạn thứ hai với ${n - 2} bạn sau…: ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${C2(n)}.`),
            num(`${kids.join(', ')} xếp thành một hàng dọc. Có bao nhiêu cách xếp?`, 6, 'Người đứng đầu: 3 cách, người thứ hai: 2 cách, người cuối: 1 cách. 3 × 2 × 1 = 6.'),
            mc(r, 'Bài nào dưới đây là bài MỞ (có nhiều đáp án)?', 'Tìm hai số có tổng bằng 15', ['Tính 7 + 8', 'Tìm x biết x + 7 = 15', 'Số liền sau của 14 là số nào?'], 'Hai số có tổng 15 có thể là 0 và 15, 1 và 14, 7 và 8…'),
            open(`⭐ Dùng các số ${set.join(', ')} (mỗi số dùng nhiều nhất một lần) và dấu +, −. Tìm càng nhiều cách được 20 càng tốt.`, `Ví dụ một vài cách: hãy kiểm tra từng phép tính của con có đúng bằng 20 không. Bố mẹ khen theo số cách đúng và cách trình bày.`, { star: true }),
          ];
        },
        open: 'Con tự đặt một bài mở cho Minh Tú. Viết đề, và ít nhất 3 đáp án.',
      },
    ],
  },
  {
    week: 4,
    title: 'Quy luật dãy hình',
    lessons: [
      {
        id: 'ha-w4-1',
        week: 4,
        title: 'Dãy hình lặp lại',
        goal: 'Tìm "nhóm lặp" và dùng phép chia để biết hình ở vị trí bất kỳ.',
        minutes: 30,
        theory:
          'Dãy ▲ ● ■ ▲ ● ■ … lặp lại nhóm **▲ ● ■** (3 hình).\n' +
          'Hình thứ 10: đếm theo nhóm 3 → 3 nhóm đủ là 9 hình, hình thứ 10 là hình **đầu tiên** của nhóm tiếp: ▲.\n' +
          'Con cũng có thể viết số thứ tự dưới mỗi hình để thấy quy luật.',
        example: {
          problem: 'Dãy ★ ◆ ★ ◆ … Hình thứ 15 là hình gì?',
          solution: 'Nhóm lặp có 2 hình (★ ◆). Vị trí lẻ là ★, vị trí chẵn là ◆. 15 là số lẻ → ★.',
        },
        items: (r) => {
          const mk = (len: number) => shuffle(r, SHAPES).slice(0, len);
          const at = (p: string[], n: number) => p[(n - 1) % p.length];
          const P1 = mk(int(r, 2, 3)), P2 = mk(int(r, 3, 4)), P3 = mk(3), P4 = mk(4);
          const n2 = int(r, 12, 30), n6 = int(r, 40, 60);
          const target = P3[int(r, 0, 2)];
          let cnt = 0;
          for (let i = 1; i <= 20; i++) if (at(P3, i) === target) cnt++;
          const k5 = int(r, 4, 6), tgt4 = P4[int(r, 0, 3)];
          const firstPos = P4.indexOf(tgt4) + 1, pos5 = firstPos + (k5 - 1) * 4;
          const show = (p: string[], n: number) => Array.from({ length: n }, (_, i) => at(p, i + 1)).join(' ');
          return [
            mc(r, `Hình tiếp theo là gì?  ${show(P1, P1.length * 2 + 1)} ?`, at(P1, P1.length * 2 + 2), SHAPES.filter((s) => s !== at(P1, P1.length * 2 + 2)), `Nhóm lặp: ${P1.join(' ')}.`),
            mc(r, `Dãy ${show(P2, P2.length * 2)} … Hình thứ ${n2} là hình gì?`, at(P2, n2), SHAPES.filter((s) => s !== at(P2, n2)), `Nhóm lặp có ${P2.length} hình. ${n2} = ${P2.length} × ${Math.floor((n2 - 1) / P2.length)} + ${((n2 - 1) % P2.length) + 1}, nên là hình thứ ${((n2 - 1) % P2.length) + 1} của nhóm: ${at(P2, n2)}.`),
            num(`Dãy ${show(P3, 6)} … Trong 20 hình đầu tiên có bao nhiêu hình ${target}?`, cnt, `Mỗi nhóm 3 hình có 1 hình ${target}. 20 hình = 6 nhóm đủ (18 hình) và 2 hình nữa (${at(P3, 19)} ${at(P3, 20)}). Có ${cnt} hình ${target}.`),
            num(`Dãy ${show(P4, 8)} … Hình ${tgt4} xuất hiện lần thứ ${k5} ở vị trí số mấy?`, pos5, `${tgt4} lần đầu ở vị trí ${firstPos}, cứ 4 hình lại gặp lại: ${firstPos} + ${k5 - 1} × 4 = ${pos5}.`),
            mc(r, 'Muốn biết hình thứ 100 của một dãy lặp, con nên làm gì?', 'Tìm nhóm lặp có mấy hình, rồi xem 100 nằm ở vị trí nào trong nhóm', ['Vẽ đủ 100 hình', 'Đoán hình đầu tiên', 'Lấy hình cuối cùng đã vẽ'], 'Nhóm lặp giúp con không phải vẽ hết.'),
            mc(r, `⭐ Dãy ${show(P4, 8)} … Hình thứ ${n6} là hình gì?`, at(P4, n6), SHAPES.filter((s) => s !== at(P4, n6)), `Nhóm lặp 4 hình. ${n6} = 4 × ${Math.floor((n6 - 1) / 4)} + ${((n6 - 1) % 4) + 1} → hình thứ ${((n6 - 1) % 4) + 1} của nhóm: ${at(P4, n6)}.`, { star: true }),
          ];
        },
        open: 'Con tự tạo một dãy hình lặp (nhóm lặp 4 hình). Đố bố mẹ tìm hình thứ 25 và viết lời giải.',
      },
      {
        id: 'ha-w4-2',
        week: 4,
        title: 'Dãy hình lớn dần',
        goal: 'Tìm xem mỗi hình sau thêm bao nhiêu, rồi tính hình ở xa.',
        minutes: 35,
        theory:
          'Xếp que thành các ô vuông thẳng hàng: 1 ô cần 4 que, 2 ô cần 7 que, 3 ô cần 10 que.\n' +
          'Mỗi ô thêm vào chỉ cần **3 que mới** (vì dùng chung một que với ô trước).\n' +
          'Hình thứ n: **4 + 3 × (n − 1)** que. Con hãy nói thành lời: "que đầu tiên, mỗi ô thêm 3 que".',
        example: {
          problem: 'Hình 1, 2, 3 xếp tam giác bằng que: 3, 5, 7 que. Hình 6 cần bao nhiêu que?',
          solution: 'Mỗi hình thêm 2 que. Từ hình 1 đến hình 6 thêm 5 lần: 3 + 5 × 2 = 13 que.',
          figure: figRow([figTriangles(1), figTriangles(2), figTriangles(3)], ['Hình 1', 'Hình 2', 'Hình 3']),
        },
        items: (r) => {
          const n2 = int(r, 6, 10), n4 = int(r, 5, 9), m = int(r, 5, 9);
          const a = int(r, 2, 5), d = int(r, 2, 4), n5 = int(r, 7, 10);
          return [
            num('Hình 4 cần bao nhiêu que?', 13, 'Mỗi hình thêm 3 que: 10 + 3 = 13.', { figure: figRow([figSquares(1), figSquares(2), figSquares(3)], ['Hình 1: 4 que', 'Hình 2: 7 que', 'Hình 3: 10 que']) }),
            num(`Theo dãy ô vuông bằng que ở trên (4, 7, 10 que…), hình ${n2} cần bao nhiêu que?`, 4 + 3 * (n2 - 1), `4 + 3 × ${n2 - 1} = ${4 + 3 * (n2 - 1)} que.`, { figure: figRow([figSquares(1), figSquares(2), figSquares(3)], ['Hình 1', 'Hình 2', 'Hình 3']) }),
            mc(r, 'Ở dãy tam giác bằng que, mỗi hình sau thêm bao nhiêu que?', '2 que', ['3 que', '1 que', '4 que'], 'Mỗi tam giác mới dùng chung một que với tam giác trước, nên chỉ thêm 2 que.', { figure: figRow([figTriangles(1), figTriangles(2), figTriangles(3)], ['Hình 1: 3 que', 'Hình 2: 5 que', 'Hình 3: 7 que']) }),
            num(`Dãy tam giác bằng que: 3, 5, 7 que… Hình ${n4} cần bao nhiêu que?`, 3 + 2 * (n4 - 1), `3 + 2 × ${n4 - 1} = ${3 + 2 * (n4 - 1)} que.`),
            num(`Hình 1 có ${a} chấm tròn, mỗi hình sau thêm ${d} chấm. Hình ${n5} có bao nhiêu chấm?`, a + d * (n5 - 1), `${a} + ${d} × ${n5 - 1} = ${a + d * (n5 - 1)}.`),
            num(`⭐ Dãy ô vuông bằng que (4, 7, 10…). Hình thứ mấy dùng đúng ${4 + 3 * (m - 1)} que?`, m, `${4 + 3 * (m - 1)} − 4 = ${3 * (m - 1)}; ${3 * (m - 1)} : 3 = ${m - 1} lần thêm, nên là hình ${m}.`, { star: true }),
          ];
        },
        open: 'Giải thích bằng lời vì sao mỗi ô vuông mới chỉ cần 3 que chứ không phải 4.',
      },
      {
        id: 'ha-w4-3',
        week: 4,
        title: 'Bậc thang và chọn quy luật',
        goal: 'Nhận ra dãy thêm đều, dãy thêm tăng dần (bậc thang), và chọn quy luật đúng.',
        minutes: 35,
        theory:
          'Bậc thang khối vuông: hình 1 có 1 khối, hình 2 có 1 + 2 = 3 khối, hình 3 có 1 + 2 + 3 = 6 khối.\n' +
          'Ở đây mỗi hình **thêm một cột cao hơn cột trước 1 khối**: thêm 2, thêm 3, thêm 4…\n' +
          'Khi gặp dãy mới, con **viết số thêm vào** dưới mỗi bước để tìm quy luật.',
        example: { problem: 'Hình 4 có bao nhiêu khối?', solution: 'Hình 3 có 6 khối, hình 4 thêm một cột 4 khối: 6 + 4 = 10.', figure: figRow([figStairs(1), figStairs(2), figStairs(3)], ['Hình 1', 'Hình 2', 'Hình 3']) },
        items: (r) => {
          const n = int(r, 5, 7);
          const tri = (k: number) => (k * (k + 1)) / 2;
          const a = int(r, 3, 9), d = int(r, 3, 6);
          const S = [0, 1, 2, 3].map((i) => a + i * d);
          const b = int(r, 1, 4), G = [0, 1, 2, 3].map((i) => b * 2 ** i);
          const c = int(r, 1, 5), H = [c, c + 1, c + 3, c + 6];
          const sq = int(r, 5, 6);
          return [
            num(`Theo dãy bậc thang (1, 3, 6 khối…), hình ${n} có bao nhiêu khối?`, tri(n), `1 + 2 + … + ${n} = ${tri(n)}.`, { figure: figRow([figStairs(1), figStairs(2), figStairs(3)], ['Hình 1', 'Hình 2', 'Hình 3']) }),
            mc(r, `Dãy ${seq(S)} có quy luật nào?`, `Mỗi số thêm ${d}`, [`Mỗi số thêm ${d + 1}`, 'Mỗi số gấp đôi', 'Số thêm vào tăng dần'], `${S[1]} − ${S[0]} = ${d}, ${S[2]} − ${S[1]} = ${d}…`),
            mc(r, `Dãy ${seq(G)} có quy luật nào?`, 'Mỗi số gấp đôi số trước', [`Mỗi số thêm ${b}`, 'Số thêm vào tăng dần 1, 2, 3', 'Hai dãy xen kẽ'], `${G[0]} × 2 = ${G[1]}, ${G[1]} × 2 = ${G[2]}…`),
            num(`Số tiếp theo: ${seq(H)}, ?`, c + 10, `Số thêm vào: 1, 2, 3, rồi 4: ${H[3]} + 4 = ${c + 10}.`),
            yesNo(`Bạn Lan nói: "Dãy 1, 3, 6, 10 thì mỗi số thêm 3". Bạn Lan nói đúng không?`, false, 'Số thêm vào là 2, 3, 4 (tăng dần), không phải luôn thêm 3.'),
            num(`⭐ Dãy hình vuông xếp từ khối: hình 1 có 1 khối, hình 2 có 4 khối (2 × 2), hình 3 có 9 khối (3 × 3). Hình ${sq} có bao nhiêu khối?`, sq * sq, `Hình ${sq} là hình vuông ${sq} × ${sq} = ${sq * sq} khối. Số thêm vào: 3, 5, 7, 9… (các số lẻ).`, { star: true }),
          ];
        },
        open: 'Viết bằng lời quy luật của dãy bậc thang và giải thích hình 10 có bao nhiêu khối.',
      },
      {
        id: 'ha-w4-4',
        week: 4,
        title: 'Nói quy luật bằng lời',
        goal: 'Viết quy luật thành câu hoàn chỉnh rồi dùng câu đó để tính.',
        minutes: 40,
        theory:
          'Một câu quy luật tốt gồm **bắt đầu** và **mỗi bước thay đổi thế nào**:\n' +
          '"Hình 1 có 5 chấm, mỗi hình sau thêm 3 chấm."\n' +
          'Từ câu đó con tính được hình bất kỳ: hình 10 có 5 + 9 × 3 = 32 chấm.',
        example: {
          problem: 'Một dãy: 6, 10, 14, 18. Viết quy luật bằng lời và tìm số thứ 8.',
          solution: '"Bắt đầu từ 6, mỗi lần thêm 4." Số thứ 8: 6 + 7 × 4 = 34.',
        },
        items: (r) => {
          const a = int(r, 3, 8), d = int(r, 2, 5), n = int(r, 8, 12);
          const b = int(r, 40, 60), e = int(r, 3, 6);
          const k = int(r, 6, 9);
          const c = int(r, 2, 6), f = int(r, 2, 4), target = c + f * (int(r, 6, 10) - 1);
          return [
            mc(r, `Dãy ${seq([0, 1, 2, 3].map((i) => a + i * d))}. Câu nào nói đúng quy luật?`, `Bắt đầu từ ${a}, mỗi lần thêm ${d}`, [`Bắt đầu từ ${a}, mỗi lần thêm ${d + 1}`, `Bắt đầu từ ${a + d}, mỗi lần thêm ${d}`, `Bắt đầu từ ${a}, mỗi lần gấp đôi`], `${a} + ${d} = ${a + d}, ${a + d} + ${d} = ${a + 2 * d}…`),
            num(`Theo quy luật "bắt đầu từ ${a}, mỗi lần thêm ${d}", số thứ ${n} là bao nhiêu?`, a + (n - 1) * d, `${a} + ${n - 1} × ${d} = ${a + (n - 1) * d}.`),
            num(`Dãy ${seq([0, 1, 2, 3].map((i) => b - i * e))}, … Số thứ 6 là bao nhiêu?`, b - 5 * e, `Bắt đầu từ ${b}, mỗi lần bớt ${e}: ${b} − 5 × ${e} = ${b - 5 * e}.`),
            num(`Theo dãy tam giác bằng que (3, 5, 7…), hình ${k} cần bao nhiêu que?`, 2 * k + 1, `Bắt đầu 3 que, mỗi hình thêm 2: 3 + ${k - 1} × 2 = ${2 * k + 1}.`),
            num(`⭐ Quy luật "bắt đầu từ ${c}, mỗi lần thêm ${f}". Số ${target} là số thứ mấy?`, (target - c) / f + 1, `${target} − ${c} = ${target - c}; ${target - c} : ${f} = ${(target - c) / f} bước, nên là số thứ ${(target - c) / f + 1}.`, { star: true }),
            open('Con nhìn quanh nhà (bậc cầu thang, gạch lát, cúc áo…), tìm một thứ xếp theo quy luật. Viết quy luật bằng lời.', 'Bố mẹ đọc cùng con: câu quy luật có đủ "bắt đầu" và "mỗi bước thay đổi thế nào".'),
          ];
        },
        open: 'Tự vẽ một dãy hình lớn dần (3 hình đầu), viết quy luật bằng lời, và tính hình thứ 10.',
      },
    ],
  },
  {
    week: 6,
    title: 'Đố vui Tết (tuần nhẹ)',
    lessons: [
      {
        id: 'ha-w6-1',
        week: 6,
        title: 'Lịch ngày Tết',
        goal: 'Đếm ngày trên lịch, biết sau 7 ngày lại về đúng thứ cũ.',
        minutes: 15,
        theory:
          'Một tuần có **7 ngày**: Thứ Hai, Thứ Ba, Thứ Tư, Thứ Năm, Thứ Sáu, Thứ Bảy, Chủ nhật.\n' +
          'Muốn biết mấy ngày nữa là thứ mấy, con **đếm tiếp từng ngày** trên đầu ngón tay.\n' +
          'Sau đúng **7 ngày** thì lại về **đúng thứ cũ**.',
        example: {
          problem: 'Hôm nay là Thứ Năm. 3 ngày nữa là thứ mấy?',
          solution: 'Đếm tiếp: Thứ Sáu (1), Thứ Bảy (2), Chủ nhật (3). Vậy 3 ngày nữa là Chủ nhật.',
        },
        items: (r) => {
          const i = int(r, 0, 6), k = int(r, 1, 6);
          const j = int(r, 0, 6);
          const t = int(r, 0, 6), m = int(r, 2, 7);
          const a = int(r, 15, 25);
          const s = int(r, 0, 6), k2 = int(r, 8, 13);
          const D = (x: number) => DAYS[x % 7];
          const walk = (from: number, n: number) => Array.from({ length: n }, (_, q) => `${D(from + q + 1)} (${q + 1})`).join(', ');
          return [
            mc(r, `Hôm nay là ${D(i)}. ${k} ngày nữa là thứ mấy?`, D(i + k), [D(i + k + 1), D(i + k + 6), D(i)], `Đếm tiếp: ${walk(i, k)}. Vậy ${k} ngày nữa là ${D(i + k)}.`),
            mc(r, `Hôm nay là ${D(j)}. 7 ngày nữa là thứ mấy?`, D(j), [D(j + 1), D(j + 6), D(j + 2)], `Một tuần có 7 ngày, nên sau 7 ngày lại về đúng ${D(j)}.`),
            mc(r, `Mùng 1 Tết là ${D(t)}. Mùng ${m} Tết là thứ mấy?`, D(t + m - 1), [D(t + m), D(t + m - 2), D(t + m + 1)], `Từ mùng 1 đến mùng ${m} là thêm ${m - 1} ngày: ${walk(t, m - 1)}. Mùng ${m} là ${D(t + m - 1)}.`),
            num(`Hôm nay là ngày ${a} tháng Chạp. Tháng Chạp năm nay có 30 ngày. Còn mấy ngày nữa là mùng 1 Tết?`, 31 - a, `Từ ngày ${a} đến ngày 30 tháng Chạp còn 30 − ${a} = ${30 - a} ngày. Thêm 1 ngày nữa là mùng 1 Tết: ${30 - a} + 1 = ${31 - a} ngày.`),
            mc(r, `⭐ Hôm nay là ${D(s)}. ${k2} ngày nữa là thứ mấy?`, D(s + k2), [D(s + k2 + 1), D(s + k2 + 6), D(s + k2 + 2)], `Sau 7 ngày lại là ${D(s)}. Còn ${k2} − 7 = ${k2 - 7} ngày nữa: ${walk(s, k2 - 7)}. Vậy là ${D(s + k2)}.`, { star: true }),
            open('Con xem lịch nhà mình: mùng 1, mùng 2, mùng 3 Tết năm nay là thứ mấy? Con nói cách con tìm ra.', 'Bố mẹ xem lịch cùng con: con đếm tiếp từng ngày hay dùng mẹo “7 ngày lại về thứ cũ” đều được.'),
          ];
        },
        open: 'Nếu mùng 1 Tết là Chủ nhật thì ngày rằm tháng Giêng (ngày 15) là thứ mấy? Con giải thích cách tính.',
      },
      {
        id: 'ha-w6-2',
        week: 6,
        title: 'Câu đố mẹo ngày Tết',
        goal: 'Đọc thật kỹ đề, không vội tính, và nói được vì sao đáp án đúng.',
        minutes: 15,
        theory:
          'Câu đố mẹo thường có **một chữ quan trọng** trong đề. Con đọc chậm, gạch chân câu hỏi.\n' +
          'Tự hỏi: **đề hỏi cái gì?** Có cần tính không, hay chỉ cần suy nghĩ?\n' +
          'Nhiều khi vẽ một hình nhỏ là thấy ngay đáp án.',
        example: {
          problem: 'Trên bàn có 5 cái bánh. Con ăn 2 cái. Trên bàn còn mấy cái bánh?',
          solution: 'Con đã ăn 2 cái nên trên bàn còn 5 − 2 = 3 cái. Nhưng nếu đề hỏi “con đã ăn mấy cái” thì đáp án là 2. Đọc kỹ câu hỏi nhé!',
        },
        items: (r) => {
          const a = int(r, 6, 12), b = int(r, 2, a - 2);
          const x = int(r, 2, 4);
          const c = int(r, 2, 6);
          const p = int(r, 2, 6), q = int(r, 2, 6);
          return [
            num(`Trên mâm ngũ quả có ${a} quả quýt. Con lấy ${b} quả để mời khách. Trong tay con đang cầm mấy quả quýt?`, b, `Con lấy ${b} quả nên trong tay con cầm ${b} quả. (Trên mâm còn ${a} − ${b} = ${a - b} quả, nhưng đề hỏi trong tay con.)`),
            num(`Một con gà đứng một chân nặng ${x} kg. Khi đứng hai chân, con gà nặng mấy kg?`, x, `Con gà vẫn là con gà ấy, đứng mấy chân thì vẫn nặng ${x} kg.`),
            num(`Mẹ cắt một sợi lạt gói bánh ${c} nhát (mỗi nhát cắt một chỗ, không gập sợi lạt). Mẹ được mấy đoạn lạt?`, c + 1, `Vẽ thử: 1 nhát được 2 đoạn, 2 nhát được 3 đoạn. Số đoạn nhiều hơn số nhát 1: ${c} + 1 = ${c + 1} đoạn.`),
            num('Hai người bố và hai người con đi chúc Tết. Ít nhất có mấy người?', 3, 'Ông, bố và cháu: ông là bố của bố, bố là bố của cháu. Bố vừa là “bố” vừa là “con”, nên chỉ cần 3 người.'),
            num(`Bánh chưng xếp thành một hàng. Cái bánh của con đứng thứ ${p} tính từ trái sang, và đứng thứ ${q} tính từ phải sang. Hàng có bao nhiêu cái bánh?`, p + q - 1, `${p} + ${q} = ${p + q}, nhưng cái bánh của con được đếm 2 lần, nên bớt 1: ${p + q} − 1 = ${p + q - 1} cái.`),
            open('⭐ Con nghĩ một câu đố mẹo về ngày Tết để đố cả nhà. Viết đề và đáp án.', 'Bố mẹ giải đố của con. Hỏi con: “Chữ nào trong đề là chỗ mẹo?”', { star: true }),
          ];
        },
        open: 'Trong các câu đố hôm nay, câu nào làm con suýt bị lừa? Con giải thích vì sao.',
      },
      {
        id: 'ha-w6-3',
        week: 6,
        title: 'Tháp số hái lộc',
        goal: 'Điền tháp số: mỗi ô bằng tổng hai ô ngay dưới nó, và tìm ngược ô còn thiếu.',
        minutes: 20,
        theory:
          'Trong **tháp số**, mỗi ô bằng **tổng hai ô ngay dưới** nó.\n' +
          'Đi lên: cộng. Ví dụ đáy 3, 5, 2 → tầng giữa 8, 7 → đỉnh 15.\n' +
          'Đi xuống (tìm ô thiếu): lấy ô trên **trừ** ô bên cạnh.',
        example: {
          problem: 'Đáy tháp là 3, 5, 2. Số ở đỉnh là bao nhiêu?',
          solution: 'Tầng giữa: 3 + 5 = 8 và 5 + 2 = 7. Đỉnh: 8 + 7 = 15.',
          figure: figPyramid([['?'], [8, 7], [3, 5, 2]]),
        },
        items: (r) => {
          const a = int(r, 2, 15), b = int(r, 2, 15), c = int(r, 2, 15);
          const S = int(r, 20, 60), x = int(r, 5, S - 5);
          const p = int(r, 3, 15), q = int(r, 3, 15), s = int(r, 3, 15), mid = p + q;
          const e = int(r, 2, 12), f = int(r, 2, 12), g = int(r, 2, 12), T = e + 2 * f + g;
          const vals = shuffle(r, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort((u, v) => u - v);
          return [
            num('Số ở đỉnh tháp là bao nhiêu?', a + 2 * b + c, `Tầng giữa: ${a} + ${b} = ${a + b} và ${b} + ${c} = ${b + c}. Đỉnh: ${a + b} + ${b + c} = ${a + 2 * b + c}.`, { figure: figPyramid([['?'], ['', ''], [a, b, c]]) }),
            num('Tìm số trong ô “?”.', S - x, `Ô trên = tổng hai ô dưới, nên ? = ${S} − ${x} = ${S - x}. Thử lại: ${x} + ${S - x} = ${S}.`, { figure: figPyramid([[S], [x, '?']]) }),
            num('Tìm số trong ô “?” ở đáy tháp.', q, `Ô ${mid} = ${p} + ?, nên ? = ${mid} − ${p} = ${q}.`, { figure: figPyramid([[''], [mid, ''], [p, '?', s]]) }),
            mc(r, 'Đổi chỗ hai số ở hai góc đáy tháp 3 tầng (số bên trái và số bên phải). Số ở đỉnh thay đổi thế nào?', 'Không thay đổi', ['Lớn hơn', 'Bé hơn'], 'Đỉnh = số trái + số giữa + số giữa + số phải. Đổi chỗ trái và phải thì tổng không đổi.', { fixed: ['Lớn hơn', 'Bé hơn', 'Không thay đổi'] }),
            mc(r, `Con được xếp ba số ${vals.join(', ')} vào đáy tháp 3 tầng. Muốn số ở đỉnh lớn nhất, đặt số nào ở giữa?`, String(vals[2]), [String(vals[0]), String(vals[1])], `Số ở giữa đáy được cộng 2 lần (nó đi lên cả hai ô tầng giữa), nên đặt số lớn nhất ${vals[2]} ở giữa.`),
            num('⭐ Tìm số trong ô “?” ở giữa đáy.', f, `Đỉnh = ${e} + ? + ? + ${g}. Vậy ? + ? = ${T} − ${e} − ${g} = ${2 * f}, nên ? = ${f}. Thử lại: tầng giữa ${e + f} và ${f + g}, đỉnh ${T}.`, { figure: figPyramid([[T], ['', ''], [e, '?', g]]), star: true }),
          ];
        },
        open: 'Con tự làm một tháp số 3 tầng có số 20 ở đỉnh. Có mấy cách khác nhau? Viết 2 cách.',
      },
      {
        id: 'ha-w6-4',
        week: 6,
        title: 'Lì xì và chợ hoa',
        goal: 'Cộng, trừ tiền trong phạm vi 100 nghìn và kiểm tra lại bằng phép tính ngược.',
        minutes: 20,
        theory:
          'Đếm tiền lì xì: **cộng** các tờ tiền lại. Đi chợ mua đồ: lấy tiền có **trừ** giá tiền.\n' +
          'Muốn biết có đủ tiền mua hai món không: **cộng giá** hai món rồi so với số tiền mình có.\n' +
          'Kiểm tra phép trừ: **tiền còn lại + tiền đã tiêu = tiền lúc đầu**.',
        example: {
          problem: 'Con có 50 nghìn, mua một cành đào nhỏ giá 35 nghìn. Con còn bao nhiêu tiền?',
          solution: '50 − 35 = 15 (nghìn). Kiểm tra: 15 + 35 = 50 ✓. Con còn 15 nghìn đồng.',
        },
        items: (r) => {
          const n10 = int(r, 1, 5);
          const m = r() < 0.5 ? 50 : 100, p = int(r, 12, m - 8);
          const y = int(r, 20, 60), x = int(r, y + 5, 95);
          const d = int(r, 41, 45), b = int(r, 10, 20), k = int(r, 10, 50 - b);
          const [u, w] = pair(r, 1, 2), v = int(r, 10, 100 - u - w);
          return [
            num(`Con nhận ${n10} tờ 10 nghìn và 1 tờ 20 nghìn tiền lì xì. Con có tất cả bao nhiêu nghìn đồng?`, n10 * 10 + 20, `${n10} tờ 10 nghìn là ${n10 * 10} nghìn. ${n10 * 10} + 20 = ${n10 * 10 + 20} (nghìn).`),
            num(`Con có ${m} nghìn, mua một chậu hoa giá ${p} nghìn. Con còn lại bao nhiêu nghìn?`, m - p, `${m} − ${p} = ${m - p} (nghìn). Kiểm tra: ${m - p} + ${p} = ${m}.`),
            num(`Chị được lì xì ${x} nghìn, em được ${y} nghìn. Chị được nhiều hơn em bao nhiêu nghìn?`, x - y, `${x} − ${y} = ${x - y} (nghìn).`),
            mc(r, `Con có 50 nghìn. Ở chợ hoa: bóng bay giá ${b} nghìn, đèn lồng giá ${d} nghìn, túi kẹo giá ${k} nghìn. Con mua được cả hai món nào?`, 'Bóng bay và túi kẹo', ['Bóng bay và đèn lồng', 'Đèn lồng và túi kẹo'], `Bóng bay + túi kẹo = ${b} + ${k} = ${b + k} (đủ tiền). Bóng bay + đèn lồng = ${b + d}, đèn lồng + túi kẹo = ${d + k}, đều hơn 50.`),
            num(`⭐ Con có 100 nghìn, mua 3 món giá ${u} nghìn, ${v} nghìn và ${w} nghìn. Con còn lại bao nhiêu nghìn?`, 100 - u - v - w, `Gom tròn chục: ${u} + ${w} = ${u + w}; ${u + w} + ${v} = ${u + v + w}. Còn lại: 100 − ${u + v + w} = ${100 - u - v - w} (nghìn).`, { star: true }),
            open('Nếu con có 100 nghìn tiền lì xì, con muốn chia ra làm những việc gì? Viết phép cộng để kiểm tra tổng đúng bằng 100.', 'Bố mẹ xem phép cộng của con có đúng bằng 100 không, và hỏi con vì sao chọn chia như vậy.'),
          ];
        },
        open: 'Con có 50 nghìn. Tìm 2 cách mua đồ ở chợ hoa (tự đặt giá) sao cho tiêu vừa hết đúng 50 nghìn.',
      },
    ],
  },
  {
    week: 7,
    title: 'Toán tuổi: hiệu không đổi, trình bày 3 dòng',
    lessons: [
      {
        id: 'ha-w7-1',
        week: 7,
        title: 'Hơn kém bao nhiêu tuổi',
        goal: 'Biết khi nào cộng, khi nào trừ trong bài toán tuổi, và trình bày bài giải 3 dòng.',
        minutes: 30,
        theory:
          '“Mẹ **hơn** Lan 27 tuổi”: tuổi mẹ = tuổi Lan **+** 27.\n' +
          '“Mẹ hơn Lan **bao nhiêu** tuổi?”: lấy tuổi mẹ **−** tuổi Lan.\n' +
          '“Lan **kém** mẹ 27 tuổi” cũng có nghĩa là mẹ hơn Lan 27 tuổi.\n' +
          'Bài giải **3 dòng**: câu lời giải → phép tính (ghi “tuổi” trong ngoặc) → đáp số.',
        example: {
          problem: 'Lan 8 tuổi, mẹ hơn Lan 27 tuổi. Hỏi mẹ bao nhiêu tuổi?',
          solution: 'Bài giải\nTuổi của mẹ là:\n8 + 27 = 35 (tuổi)\nĐáp số: 35 tuổi.',
        },
        items: (r) => {
          const n = shuffle(r, NAMES);
          const x = int(r, 6, 9), d = int(r, 22, 32);
          const y = int(r, 30, 45), x2 = int(r, 5, 10);
          const c = int(r, 9, 15), k = int(r, 2, 5);
          const x3 = int(r, 6, 9), d3 = int(r, 50, 60);
          const x4 = int(r, 6, 9), g = int(r, 55, 65);
          return [
            num(`${n[0]} ${x} tuổi, mẹ ${n[0]} hơn ${n[0]} ${d} tuổi. Hỏi mẹ ${n[0]} bao nhiêu tuổi?`, x + d, `Tuổi của mẹ ${n[0]} là:\n${x} + ${d} = ${x + d} (tuổi)\nĐáp số: ${x + d} tuổi.`),
            num(`Bố ${n[1]} ${y} tuổi, ${n[1]} ${x2} tuổi. Hỏi bố hơn ${n[1]} bao nhiêu tuổi?`, y - x2, `Bố hơn ${n[1]} số tuổi là:\n${y} − ${x2} = ${y - x2} (tuổi)\nĐáp số: ${y - x2} tuổi.`),
            num(`Anh của ${n[2]} ${c} tuổi, ${n[2]} kém anh ${k} tuổi. Hỏi ${n[2]} bao nhiêu tuổi?`, c - k, `“Kém” thì ${n[2]} ít tuổi hơn anh, phải trừ.\nTuổi của ${n[2]} là:\n${c} − ${k} = ${c - k} (tuổi)\nĐáp số: ${c - k} tuổi.`),
            mc(r, `Bài toán: “${n[3]} ${x3} tuổi, bà hơn ${n[3]} ${d3} tuổi. Hỏi bà bao nhiêu tuổi?” Câu lời giải nào phù hợp nhất?`, 'Tuổi của bà là:', [`Bà hơn ${n[3]} số tuổi là:`, `Tuổi của ${n[3]} là:`, `Bà kém ${n[3]} số tuổi là:`], `Đề hỏi tuổi của bà, nên câu lời giải là “Tuổi của bà là:”, rồi viết ${x3} + ${d3} = ${x3 + d3} (tuổi).`),
            mc(r, `“${n[4]} kém chị ${k} tuổi” có nghĩa là gì?`, `Chị hơn ${n[4]} ${k} tuổi`, [`${n[4]} hơn chị ${k} tuổi`, `Chị kém ${n[4]} ${k} tuổi`, 'Hai chị em bằng tuổi nhau'], `${n[4]} kém chị ${k} tuổi thì chị nhiều tuổi hơn: chị hơn ${n[4]} ${k} tuổi.`),
            open(`Viết bài giải 3 dòng cho bài: “${n[5]} ${x4} tuổi, ông hơn ${n[5]} ${g} tuổi. Hỏi ông bao nhiêu tuổi?”`, `Bài giải mẫu:\nTuổi của ông là:\n${x4} + ${g} = ${x4 + g} (tuổi)\nĐáp số: ${x4 + g} tuổi.`),
          ];
        },
        open: 'Giải thích bằng lời cho em: vì sao “hơn” thì có khi cộng, có khi lại trừ? Cho một ví dụ mỗi loại.',
      },
      {
        id: 'ha-w7-2',
        week: 7,
        title: 'Mỗi năm ai cũng thêm 1 tuổi',
        goal: 'Hiểu vì sao hiệu số tuổi của hai người không bao giờ thay đổi.',
        minutes: 30,
        theory:
          'Mỗi năm **mọi người đều thêm 1 tuổi**. Sau 5 năm, ai cũng thêm 5 tuổi.\n' +
          'Vì hai người cùng thêm như nhau, nên **hai người hơn kém nhau bao nhiêu tuổi thì mãi mãi hơn kém nhau bấy nhiêu**.\n' +
          'Đây là **hiệu không đổi** (giống bài “thêm cùng một số vào cả hai số thì hiệu không đổi” ở tuần 2).',
        example: {
          problem: 'Năm nay An 7 tuổi, anh Bình 11 tuổi. 10 năm nữa anh hơn An mấy tuổi?',
          solution: 'Năm nay anh hơn An 11 − 7 = 4 tuổi. Hiệu tuổi không đổi, nên 10 năm nữa anh vẫn hơn An 4 tuổi.\nKiểm tra: 10 năm nữa An 17 tuổi, anh 21 tuổi, 21 − 17 = 4 ✓.',
        },
        items: (r) => {
          const n = shuffle(r, NAMES);
          const a = int(r, 5, 9), b = a + int(r, 2, 8), k = int(r, 2, 9);
          const j = int(r, 1, a - 1);
          const m = int(r, a + 3, a + 15);
          const S = int(r, 12, 30), y = int(r, 2, 5);
          return [
            num(`Năm nay ${n[0]} ${a} tuổi. ${k} năm nữa ${n[0]} bao nhiêu tuổi?`, a + k, `Mỗi năm thêm 1 tuổi, ${k} năm thêm ${k} tuổi: ${a} + ${k} = ${a + k} (tuổi).`),
            num(`Năm nay ${n[0]} ${a} tuổi, anh ${n[1]} ${b} tuổi. ${k} năm nữa anh ${n[1]} hơn ${n[0]} mấy tuổi?`, b - a, `Năm nay anh hơn ${b} − ${a} = ${b - a} tuổi. Hiệu tuổi không đổi nên ${k} năm nữa vẫn hơn ${b - a} tuổi. Kiểm tra: ${b + k} − ${a + k} = ${b - a}.`),
            num(`Năm nay anh ${n[1]} ${b} tuổi. ${j} năm trước anh ${n[1]} bao nhiêu tuổi?`, b - j, `${j} năm trước thì bớt ${j} tuổi: ${b} − ${j} = ${b - j} (tuổi).`),
            num(`Năm nay ${n[0]} ${a} tuổi, anh ${n[1]} ${b} tuổi. Khi ${n[0]} ${m} tuổi thì anh ${n[1]} bao nhiêu tuổi?`, m + b - a, `Anh hơn ${n[0]} ${b} − ${a} = ${b - a} tuổi, và mãi hơn như vậy. Khi ${n[0]} ${m} tuổi, anh: ${m} + ${b - a} = ${m + b - a} (tuổi).`),
            yesNo(`Bạn ${n[2]} nói: “Càng lớn thì anh hơn em càng nhiều tuổi.” Bạn ${n[2]} nói đúng hay sai?`, false, 'Sai. Mỗi năm cả anh và em đều thêm 1 tuổi, nên anh hơn em bao nhiêu tuổi thì mãi hơn bấy nhiêu tuổi.'),
            num(`⭐ Năm nay tổng số tuổi của hai anh em là ${S}. Sau ${y} năm nữa, tổng số tuổi của hai anh em là bao nhiêu?`, S + 2 * y, `Mỗi người thêm ${y} tuổi, hai người thêm ${y} + ${y} = ${2 * y} tuổi. Tổng mới: ${S} + ${2 * y} = ${S + 2 * y}. Chú ý: hiệu không đổi nhưng tổng thì thay đổi!`, { star: true }),
          ];
        },
        open: 'Giải thích bằng lời vì sao hiệu tuổi không đổi nhưng tổng tuổi lại tăng mỗi năm.',
      },
      {
        id: 'ha-w7-3',
        week: 7,
        title: 'Toán tuổi nhiều bước',
        goal: 'Tìm hiệu tuổi trước, rồi dùng hiệu để tính tuổi ở năm khác; trình bày từng bước.',
        minutes: 35,
        theory:
          'Bài nhiều bước: **bước 1** tìm hiệu tuổi (hiệu không đổi), **bước 2** dùng hiệu để tính tuổi lúc khác.\n' +
          'Mỗi bước viết **một câu lời giải + một phép tính**, cuối cùng **một dòng đáp số**.\n' +
          'Làm xong, con **thử lại** bằng cách khác.',
        example: {
          problem: 'Năm nay mẹ 34 tuổi, Lan 8 tuổi. Khi Lan 15 tuổi thì mẹ bao nhiêu tuổi?',
          solution: 'Mẹ hơn Lan số tuổi là:\n34 − 8 = 26 (tuổi)\nKhi Lan 15 tuổi, tuổi của mẹ là:\n15 + 26 = 41 (tuổi)\nĐáp số: 41 tuổi.',
        },
        items: (r) => {
          const n = shuffle(r, NAMES);
          const F = int(r, 30, 42), a = int(r, 6, 9), m = int(r, a + 2, a + 12);
          const M = int(r, 28, 40), a2 = int(r, 5, 9), mm = int(r, M + 1, M + 10);
          const d = int(r, 22, 30), e = int(r, 24, 32);
          const c = int(r, 9, 14), ee = int(r, 4, c - 2), t = int(r, ee + 1, ee + 10);
          const dd = int(r, 22, 30), cc = int(r, 5, 10), SS = 2 * cc + dd;
          return [
            num(`Năm nay bố ${F} tuổi, ${n[0]} ${a} tuổi. Khi ${n[0]} ${m} tuổi thì bố bao nhiêu tuổi?`, m + F - a, `Bố hơn ${n[0]} số tuổi là: ${F} − ${a} = ${F - a} (tuổi).\nKhi ${n[0]} ${m} tuổi, tuổi của bố là: ${m} + ${F - a} = ${m + F - a} (tuổi).`),
            num(`Năm nay mẹ ${M} tuổi, ${n[1]} ${a2} tuổi. Khi mẹ ${mm} tuổi thì ${n[1]} bao nhiêu tuổi?`, mm - (M - a2), `Mẹ hơn ${n[1]} số tuổi là: ${M} − ${a2} = ${M - a2} (tuổi).\nKhi mẹ ${mm} tuổi, tuổi của ${n[1]} là: ${mm} − ${M - a2} = ${mm - M + a2} (tuổi).`),
            num(`Ông hơn bố ${d} tuổi, bố hơn ${n[2]} ${e} tuổi. Ông hơn ${n[2]} bao nhiêu tuổi?`, d + e, `Ông hơn ${n[2]} số tuổi là: ${d} + ${e} = ${d + e} (tuổi). Vẽ sơ đồ: đoạn ông dài hơn đoạn bố ${d}, đoạn bố dài hơn đoạn ${n[2]} ${e}.`),
            num(`Năm nay chị ${c} tuổi, em ${ee} tuổi. Mấy năm nữa thì em ${t} tuổi?`, t - ee, `Số năm nữa là: ${t} − ${ee} = ${t - ee} (năm).`),
            num(`Năm nay chị ${c} tuổi, em ${ee} tuổi. Khi em ${t} tuổi thì chị bao nhiêu tuổi?`, t + c - ee, `Cách 1: chị hơn em ${c} − ${ee} = ${c - ee} tuổi; khi em ${t} tuổi, chị ${t} + ${c - ee} = ${t + c - ee} tuổi.\nCách 2: sau ${t - ee} năm chị thêm ${t - ee} tuổi: ${c} + ${t - ee} = ${t + c - ee}.`),
            num(`⭐ Mẹ hơn con ${dd} tuổi. Tổng số tuổi của hai mẹ con là ${SS}. Hỏi con bao nhiêu tuổi?`, cc, `Bớt phần mẹ hơn con: ${SS} − ${dd} = ${2 * cc}, đó là 2 lần tuổi con. Tuổi con: ${2 * cc} : 2 = ${cc} (tuổi). Thử lại: mẹ ${cc + dd} tuổi, ${cc} + ${cc + dd} = ${SS} ✓.`, { star: true }),
          ];
        },
        open: 'Giải lại bài ví dụ bằng cách khác: tính xem mấy năm nữa Lan 15 tuổi, rồi cộng số năm đó vào tuổi mẹ. Hai cách có ra cùng đáp số không?',
      },
      {
        id: 'ha-w7-4',
        week: 7,
        title: 'Trình bày 3 dòng và tìm lỗi',
        goal: 'Kiểm tra một bài giải: câu lời giải, phép tính và đáp số có đúng không.',
        minutes: 30,
        theory:
          'Một bài giải tốt có **3 dòng**: câu lời giải – phép tính (ghi đơn vị trong ngoặc) – đáp số.\n' +
          'Kiểm tra 3 câu hỏi:\n• Câu lời giải có **trả lời đúng câu hỏi** của đề không?\n• Phép tính **cộng hay trừ** có hợp lý không? (Người lớn tuổi hơn phải có số tuổi lớn hơn.)\n• Đáp số có **đơn vị** không?',
        example: {
          problem: 'Bạn Nam giải bài “Năm nay em 6 tuổi, chị hơn em 3 tuổi. Hỏi chị bao nhiêu tuổi?” như sau: Tuổi của chị là: 6 − 3 = 3 (tuổi). Đáp số: 3 tuổi. Bạn sai ở đâu?',
          solution: 'Chị hơn em thì chị phải nhiều tuổi hơn em, nên phải cộng: 6 + 3 = 9 (tuổi). Đáp số: 9 tuổi. (Chị 3 tuổi mà em 6 tuổi là vô lý!)',
        },
        items: (r) => {
          const n = shuffle(r, NAMES);
          const x = int(r, 8, 12), d = int(r, 2, 6), right = r() < 0.4, shown = right ? x + d : x - d;
          const M = int(r, 28, 42), a = int(r, 5, 10);
          const N = int(r, 30, 70);
          const A = int(r, 5, 9), F = int(r, 28, 40), k = int(r, 3, 9);
          return [
            yesNo(`Bài: “${n[0]} ${x} tuổi, anh hơn ${n[0]} ${d} tuổi. Hỏi anh bao nhiêu tuổi?” Bạn ${n[1]} viết: Tuổi của anh là: ${right ? `${x} + ${d}` : `${x} − ${d}`} = ${shown} (tuổi). Bạn làm đúng hay sai?`, right, right ? `Đúng: anh hơn thì cộng, ${x} + ${d} = ${x + d} (tuổi).` : `Sai: anh hơn ${n[0]} thì anh nhiều tuổi hơn, phải cộng. Tuổi của anh: ${x} + ${d} = ${x + d} (tuổi).`),
            num(`Bài: “${n[0]} ${x} tuổi, anh hơn ${n[0]} ${d} tuổi.” Anh bao nhiêu tuổi?`, x + d, `Tuổi của anh là: ${x} + ${d} = ${x + d} (tuổi). Đáp số: ${x + d} tuổi.`),
            mc(r, `Bài: “Mẹ ${M} tuổi, ${n[2]} ${a} tuổi. Hỏi mẹ hơn ${n[2]} bao nhiêu tuổi?” Dòng phép tính nào đúng?`, `${M} − ${a} = ${M - a} (tuổi)`, [`${M} + ${a} = ${M + a} (tuổi)`, `${M} − ${a} = ${M - a + 1} (tuổi)`, `${M} − ${a} = ${M - a} (cái)`], `Hỏi “hơn bao nhiêu” thì lấy tuổi lớn trừ tuổi bé: ${M} − ${a} = ${M - a}, đơn vị là “tuổi”.`),
            mc(r, `Bài giải có phép tính ra ${N} (tuổi). Dòng đáp số nào viết đúng?`, `Đáp số: ${N} tuổi.`, [`Đáp số: ${N}`, `Đáp số: ${N} năm.`, `Tuổi của mẹ là: ${N}`], `Dòng đáp số ghi số và đơn vị: “Đáp số: ${N} tuổi.”`),
            num(`⭐ Bài: “Năm nay ${n[3]} ${A} tuổi, bố ${F} tuổi. Sau ${k} năm nữa, bố hơn ${n[3]} bao nhiêu tuổi?” Bạn ${n[4]} ghi đáp số ${F - A + k} tuổi. Đáp số đúng là bao nhiêu?`, F - A, `Hiệu tuổi không đổi: bố hơn ${n[3]} ${F} − ${A} = ${F - A} tuổi, năm nào cũng vậy. Bạn ${n[4]} đã cộng thêm ${k} là sai.`, { star: true }),
            open('Con tự đặt một bài toán tuổi có chữ “kém”, rồi trình bày bài giải 3 dòng.', 'Bố mẹ kiểm tra: đề có chữ “kém”, câu lời giải trả lời đúng câu hỏi, phép tính hợp lý, đáp số có đơn vị “tuổi”.'),
          ];
        },
        open: 'Đọc bài giải của con cho bố mẹ nghe. Bố mẹ hỏi: “Vì sao con cộng (hoặc trừ)?” Con trả lời bằng một câu đầy đủ.',
      },
    ],
  },
  {
    week: 8,
    title: 'Đếm hình và tự tạo hình đố',
    lessons: [
      {
        id: 'ha-w8-1',
        week: 8,
        title: 'Đếm đoạn thẳng',
        goal: 'Đếm đoạn thẳng có thứ tự từ điểm đầu tiên, không sót, không trùng.',
        minutes: 30,
        theory:
          'Trên một đường thẳng có các điểm A, B, C, D. Đếm **có thứ tự**:\n' +
          'Từ A: AB, AC, AD (3 đoạn). Từ B: BC, BD (2 đoạn). Từ C: CD (1 đoạn).\n' +
          'Tổng: 3 + 2 + 1 = **6 đoạn**. Không đếm BA vì **BA chính là AB**.',
        example: {
          problem: 'Có bao nhiêu đoạn thẳng trong hình?',
          solution: 'Từ A: 4 đoạn, từ B: 3, từ C: 2, từ D: 1. Tổng 4 + 3 + 2 + 1 = 10 đoạn.',
          figure: figPoints(5),
        },
        items: (r) => {
          const n1 = int(r, 3, 5), n2 = int(r, 6, 8), n3 = int(r, 4, 7);
          const n5 = int(r, 3, 7), T = C2(n5);
          const down = (k: number) => Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' + ');
          return [
            num('Có bao nhiêu đoạn thẳng trong hình?', C2(n1), `${n1} điểm: ${down(n1)} = ${C2(n1)} đoạn.`, { figure: figPoints(n1) }),
            num(`Trên một đường thẳng có ${n2} điểm. Có bao nhiêu đoạn thẳng?`, C2(n2), `Điểm đầu nối với ${n2 - 1} điểm, điểm thứ hai với ${n2 - 2} điểm sau nó…: ${down(n2)} = ${C2(n2)} đoạn.`),
            num(`Trên đường thẳng có ${n3} điểm. Thêm 1 điểm nữa thì có thêm bao nhiêu đoạn thẳng?`, n3, `Điểm mới nối được với ${n3} điểm cũ, nên có thêm ${n3} đoạn. (Trước: ${C2(n3)}, sau: ${C2(n3 + 1)}.)`),
            mc(r, 'Bạn Nam đếm 4 điểm A, B, C, D và được 12 đoạn thẳng. Bạn nhầm ở đâu?', 'Đếm AB và BA là hai đoạn khác nhau', ['Quên đoạn AD', 'Đếm thiếu điểm D', 'Không nhầm, 12 là đúng'], 'Mỗi điểm nối với 3 điểm khác: 4 × 3 = 12, nhưng mỗi đoạn bị đếm 2 lần (AB và BA). Đúng là 6 đoạn.'),
            num(`⭐ Trên một đường thẳng có một số điểm, đếm được đúng ${T} đoạn thẳng. Có bao nhiêu điểm?`, n5, `Thử cộng dần: 1, 1 + 2 = 3, 3 + 3 = 6, 6 + 4 = 10, 10 + 5 = 15, 15 + 6 = 21. ${T} = ${down(n5)}, ứng với ${n5} điểm.`, { star: true }),
            open('Vẽ 5 điểm không thẳng hàng (như 5 đỉnh ngôi sao) rồi nối mọi cặp điểm. Con đếm được mấy đoạn? Có giống 5 điểm thẳng hàng không? Vì sao?', 'Vẫn là 10 đoạn: mỗi cặp điểm cho đúng một đoạn thẳng, dù các điểm xếp thế nào.'),
          ];
        },
        open: 'Giải thích bằng lời cho em: vì sao đếm đoạn thẳng lại là 3 + 2 + 1 chứ không phải 4 × 3?',
      },
      {
        id: 'ha-w8-2',
        week: 8,
        title: 'Đếm tam giác chung đỉnh',
        goal: 'Biến bài đếm tam giác thành bài đếm đoạn thẳng trên cạnh đáy.',
        minutes: 35,
        theory:
          'Kẻ các đường từ đỉnh tam giác xuống cạnh đáy. Mỗi tam giác có đáy là **một đoạn thẳng trên cạnh đáy**.\n' +
          'Vậy **số tam giác = số đoạn thẳng trên cạnh đáy**. Đáy có 4 điểm → 3 + 2 + 1 = 6 tam giác.\n' +
          'Nếu kẻ thêm **một đường ngang** cắt hai cạnh bên, ta có thêm một “đáy” nữa → số tam giác **gấp đôi**.',
        example: {
          problem: 'Có bao nhiêu tam giác trong hình?',
          solution: 'Cạnh đáy có 4 điểm (2 góc + 2 điểm của đường kẻ). Số đoạn trên đáy: 3 + 2 + 1 = 6. Vậy có 6 tam giác.',
          figure: figFan(2),
        },
        items: (r) => {
          const k1 = int(r, 1, 3), k2 = int(r, 0, 2), k4 = int(r, 3, 5), k5 = int(r, 1, 2);
          const down = (p: number) => Array.from({ length: p - 1 }, (_, i) => p - 1 - i).join(' + ');
          return [
            num('Có bao nhiêu tam giác trong hình?', C2(k1 + 2), `Cạnh đáy có ${k1 + 2} điểm. Số đoạn trên đáy: ${down(k1 + 2)} = ${C2(k1 + 2)}. Có ${C2(k1 + 2)} tam giác.`, { figure: figFan(k1) }),
            num('Có bao nhiêu tam giác trong hình?', 2 * C2(k2 + 2), `Mỗi “đáy” (cạnh đáy và đường ngang) cho ${C2(k2 + 2)} tam giác. Có 2 đáy: ${C2(k2 + 2)} + ${C2(k2 + 2)} = ${2 * C2(k2 + 2)} tam giác.`, { figure: figFan(k2, 1) }),
            mc(r, 'Trong hình tam giác có các đường kẻ từ đỉnh, số tam giác bằng với số nào?', 'Số đoạn thẳng trên cạnh đáy', ['Số đường kẻ từ đỉnh', 'Số điểm trên cạnh đáy', 'Số góc của hình'], 'Mỗi tam giác ứng với đúng một đoạn thẳng trên cạnh đáy (đáy của nó).'),
            num(`Một hình tam giác có ${k4} đường kẻ từ đỉnh xuống cạnh đáy (không vẽ hình). Có bao nhiêu tam giác?`, C2(k4 + 2), `Cạnh đáy có ${k4} + 2 = ${k4 + 2} điểm. Số tam giác: ${down(k4 + 2)} = ${C2(k4 + 2)}.`),
            num('⭐ Có bao nhiêu tam giác trong hình?', 3 * C2(k5 + 2), `Có 3 đáy (cạnh đáy và 2 đường ngang), mỗi đáy cho ${C2(k5 + 2)} tam giác: ${C2(k5 + 2)} + ${C2(k5 + 2)} + ${C2(k5 + 2)} = ${3 * C2(k5 + 2)}.`, { figure: figFan(k5, 2), star: true }),
            open('Đếm lại hình đầu tiên bằng cách khác: đếm tam giác nhỏ (1 phần), tam giác ghép 2 phần, ghép 3 phần… Hai cách có ra cùng kết quả không?', 'Ví dụ với 2 đường kẻ: 3 tam giác 1 phần, 2 tam giác 2 phần, 1 tam giác 3 phần: 3 + 2 + 1 = 6, giống cách đếm đoạn thẳng.'),
          ];
        },
        open: 'Giải thích bằng lời: vì sao kẻ thêm một đường ngang thì số tam giác gấp đôi?',
      },
      {
        id: 'ha-w8-3',
        week: 8,
        title: 'Đếm hình chữ nhật, hình vuông',
        goal: 'Đếm hình chữ nhật trong một hàng ô và đếm hình vuông theo cỡ.',
        minutes: 35,
        theory:
          'Một hàng có 3 ô: hình chữ nhật gồm 1 ô (3 hình), 2 ô liền nhau (2 hình), 3 ô (1 hình). Tổng 3 + 2 + 1 = **6**. Giống hệt đếm đoạn thẳng!\n' +
          'Đếm hình vuông trong lưới: đếm **theo cỡ**. Lưới 2 × 2: hình vuông nhỏ 4, hình vuông to 1, tổng **5**.\n' +
          '(Ở bài này, ô vuông nhỏ cũng tính là hình chữ nhật.)',
        example: {
          problem: 'Có bao nhiêu hình chữ nhật trong băng 4 ô?',
          solution: '1 ô: 4 hình; 2 ô: 3 hình; 3 ô: 2 hình; 4 ô: 1 hình. Tổng 4 + 3 + 2 + 1 = 10.',
          figure: figGridSq(1, 4),
        },
        items: (r) => {
          const n1 = int(r, 2, 5), c3 = int(r, 2, 3), n4 = int(r, 6, 8);
          const down = (k: number) => Array.from({ length: k }, (_, i) => k - i).join(' + ');
          const tri = (k: number) => (k * (k + 1)) / 2;
          return [
            num('Có bao nhiêu hình chữ nhật trong hình (tính cả các ô nhỏ)?', tri(n1), `Theo số ô ghép liền nhau: ${down(n1)} = ${tri(n1)} hình.`, { figure: figGridSq(1, n1) }),
            num('Có bao nhiêu hình vuông trong hình?', 5, 'Hình vuông 1 ô: 4. Hình vuông 2 × 2 ô: 1. Tổng 4 + 1 = 5.', { figure: figGridSq(2, 2) }),
            num('Có bao nhiêu hình vuông trong hình?', 2 * c3 + (c3 - 1), `Hình vuông 1 ô: ${2 * c3}. Hình vuông 2 × 2 ô: ${c3 - 1}. Tổng ${2 * c3} + ${c3 - 1} = ${3 * c3 - 1}.`, { figure: figGridSq(2, c3) }),
            num(`Một băng giấy gồm ${n4} ô xếp thành một hàng. Có bao nhiêu hình chữ nhật (tính cả các ô nhỏ)?`, tri(n4), `${down(n4)} = ${tri(n4)} hình.`),
            mc(r, 'Đếm hình chữ nhật trong một hàng ô giống với đếm gì?', 'Đếm đoạn thẳng', ['Đếm số ô', 'Đếm số cạnh', 'Đếm số góc'], 'Hàng có các vạch dọc. Mỗi cặp vạch cho một hình chữ nhật, giống mỗi cặp điểm cho một đoạn thẳng.'),
            num('⭐ Có bao nhiêu hình vuông trong hình?', 14, 'Hình vuông 1 ô: 9. Hình vuông 2 × 2: 4. Hình vuông 3 × 3: 1. Tổng 9 + 4 + 1 = 14.', { figure: figGridSq(3, 3), star: true }),
          ];
        },
        open: 'Trong lưới 2 × 2 ô có bao nhiêu hình chữ nhật (tính cả hình vuông)? Con đếm bằng hai cách khác nhau.',
      },
      {
        id: 'ha-w8-4',
        week: 8,
        title: 'Tự tạo hình đố',
        goal: 'Đi ngược từ đáp án để vẽ hình đố, giải trước rồi mới đố người khác.',
        minutes: 40,
        theory:
          'Đi ngược: muốn hình có **đúng 6 tam giác** thì đáy cần 6 đoạn thẳng → 6 = 3 + 2 + 1 → đáy có 4 điểm → kẻ **2 đường** từ đỉnh.\n' +
          'Muốn **gấp đôi** số tam giác: kẻ thêm **1 đường ngang**.\n' +
          'Khi tự tạo hình đố, con **giải trước** để biết đáp án, rồi mới đố người khác.',
        example: {
          problem: 'Vẽ một hình tam giác có đúng 10 tam giác.',
          solution: '10 = 4 + 3 + 2 + 1 → cạnh đáy có 5 điểm → kẻ 3 đường từ đỉnh (cùng 2 cạnh bên là 5 đường).',
          figure: figFan(3),
        },
        items: (r) => {
          const k1 = int(r, 1, 4), T1 = C2(k1 + 2);
          const k2 = int(r, 1, 3), c2 = C2(k2 + 2);
          const n3 = int(r, 4, 6), T3 = C2(n3);
          const bad = [4, 5, 7, 8, 9][int(r, 0, 4)];
          const n5 = int(r, 3, 5), T5 = (n5 * (n5 + 1)) / 2;
          return [
            num(`Con muốn vẽ hình tam giác có đúng ${T1} tam giác bằng cách kẻ đường từ đỉnh xuống đáy. Cần kẻ mấy đường (không tính 2 cạnh bên)?`, k1, `${T1} = ${Array.from({ length: k1 + 1 }, (_, i) => k1 + 1 - i).join(' + ')} → cạnh đáy có ${k1 + 2} điểm → bớt 2 góc, kẻ ${k1} đường.`),
            num(`Một hình có ${c2} tam giác (các đường kẻ từ đỉnh). Kẻ thêm 1 đường ngang cắt hai cạnh bên. Hình mới có bao nhiêu tam giác?`, 2 * c2, `Đường ngang là một đáy mới, cho thêm ${c2} tam giác: ${c2} + ${c2} = ${2 * c2}.`),
            num(`Muốn có đúng ${T3} đoạn thẳng thì cần mấy điểm trên một đường thẳng?`, n3, `${T3} = ${Array.from({ length: n3 - 1 }, (_, i) => n3 - 1 - i).join(' + ')} → cần ${n3} điểm.`),
            mc(r, `Bạn Lan muốn vẽ hình có đúng ${bad} tam giác, CHỈ bằng cách kẻ đường từ đỉnh xuống đáy. Được không?`, 'Không được, vì chỉ ra được 1, 3, 6, 10, 15… tam giác', ['Được, kẻ 2 đường', 'Được, kẻ 3 đường', `Được, kẻ ${bad} đường`], `Số tam giác chỉ có thể là 1, 3, 6, 10, 15… (cộng dần 2, 3, 4, 5). ${bad} không có trong dãy này.`),
            num(`Con muốn một băng giấy một hàng có đúng ${T5} hình chữ nhật (tính cả ô nhỏ). Băng cần mấy ô?`, n5, `${T5} = ${Array.from({ length: n5 }, (_, i) => n5 - i).join(' + ')} → băng có ${n5} ô.`),
            open('⭐ Tự vẽ một hình đố đếm tam giác hoặc hình chữ nhật. Giải trước, ghi đáp án, rồi đố bố mẹ. Bố mẹ đếm có đúng không?', 'Bố mẹ giải hình đố của con. Con kiểm tra lại cách đếm của bố mẹ và chỉ ra hình bị sót (nếu có).', { star: true }),
          ];
        },
        open: 'Con vẽ được hình có đúng 12 tam giác không? Gợi ý: dùng cả đường từ đỉnh và đường ngang. Giải thích cách con nghĩ.',
      },
    ],
  },
  {
    week: 9,
    title: 'Logic “ai nói đúng” bằng bảng',
    lessons: [
      {
        id: 'ha-w9-1',
        week: 9,
        title: 'Bảng ✓ ✗: ai có gì',
        goal: 'Vẽ bảng, đánh dấu ✓ ✗ theo từng dữ kiện để tìm ai có gì.',
        minutes: 30,
        theory:
          'Câu đố “ai có gì”: vẽ **bảng**, mỗi hàng là một bạn, mỗi cột là một đồ vật.\n' +
          '• Dữ kiện “không” → đánh **✗**.\n' +
          '• Hàng nào chỉ còn **1 ô trống** → ô đó là **✓**.\n' +
          '• Có ✓ rồi thì các ô khác **cùng hàng và cùng cột** đều là ✗.',
        example: {
          problem: 'An, Bình, Chi: mỗi bạn nuôi một con vật khác nhau (mèo, chó, thỏ). An không nuôi mèo, cũng không nuôi chó. Bình không nuôi mèo. Ai nuôi con gì?',
          solution: 'An ✗ mèo, ✗ chó → An nuôi thỏ. Cột thỏ đã có ✓ nên Bình ✗ thỏ; Bình cũng ✗ mèo → Bình nuôi chó. Còn lại Chi nuôi mèo.',
        },
        items: (r) => {
          const E = exclusionPuzzle(r), F = exclusionPuzzle(r);
          const ask = (X: ReturnType<typeof exclusionPuzzle>, i: number) =>
            mc(r, `${X.story}\n${X.P[i]} ${X.th.q}?`, X.has(i), X.it.filter((v) => v !== X.has(i)), X.explain);
          const fi = int(r, 0, 2);
          return [
            ask(E, 0),
            ask(E, 1),
            ask(E, 2),
            ask(F, fi),
            mc(r, 'Trong bảng ✓ ✗, khi một ô đã có ✓ thì các ô khác cùng hàng và cùng cột là gì?', '✗ (không thể)', ['✓ (có)', 'Chưa biết được'], 'Mỗi bạn chỉ có một thứ và mỗi thứ chỉ thuộc một bạn, nên cùng hàng, cùng cột với ô ✓ đều là ✗.'),
            open('Con vẽ bảng ✓ ✗ cho câu đố ở câu 1, đánh dấu theo thứ tự từng dữ kiện, và viết vì sao đánh như vậy.', `Bảng đúng: ${E.P.map((p, i) => `${p} – ${E.has(i)}`).join(', ')}. Bố mẹ xem con có đánh ✗ cả cột sau khi có ✓ không.`),
          ];
        },
        open: 'Tự đặt một câu đố “ai có gì” cho 3 người trong nhà. Kiểm tra: câu đố chỉ có đúng một đáp án.',
      },
      {
        id: 'ha-w9-2',
        week: 9,
        title: 'Ai nói thật? Thử từng trường hợp',
        goal: 'Lập bảng Đ/S cho mỗi trường hợp, đếm số câu đúng để tìm ra đáp án.',
        minutes: 35,
        theory:
          'Câu đố “chỉ có 1 bạn nói thật”: con **thử lần lượt từng trường hợp** và lập bảng.\n' +
          'Với mỗi trường hợp, xem mỗi câu nói **đúng (Đ)** hay **sai (S)**, rồi **đếm số câu đúng**.\n' +
          'Trường hợp nào khớp với đề thì đó là đáp án. Thử **đủ cả 3 trường hợp** để chắc chỉ có một đáp án.',
        example: {
          problem: 'Một trong ba bạn An, Bình, Chi đã làm đổ lọ hoa. An nói: “Là Bình.” Bình nói: “Không phải tớ.” Chi nói: “Không phải tớ.” Biết chỉ có đúng 1 bạn nói thật. Ai làm đổ lọ hoa?',
          solution: 'Nếu là An: An S, Bình Đ, Chi Đ → 2 câu đúng ✗.\nNếu là Bình: An Đ, Bình S, Chi Đ → 2 câu đúng ✗.\nNếu là Chi: An S, Bình Đ, Chi S → 1 câu đúng ✓.\nVậy Chi làm đổ lọ hoa.',
        },
        items: (r) => {
          const A = truthPuzzle(r, 1), B = truthPuzzle(r, 2), C = truthPuzzle(r), D = truthPuzzle(r);
          const x = int(r, 0, 2), g = int(r, 0, 2);
          return [
            mc(r, `${A.story}\nAi đã ${A.deed}?`, A.P[A.culprit], A.P.filter((_, i) => i !== A.culprit), A.explain),
            mc(r, `${B.story}\nAi đã ${B.deed}?`, B.P[B.culprit], B.P.filter((_, i) => i !== B.culprit), B.explain),
            num(`${C.story}\nNếu ${C.P[x]} là người ${C.deed} thì có mấy bạn nói đúng?`, C.counts[x], `Nếu là ${C.P[x]}: ${C.table.split('\n')[x].split(': ').slice(1).join(': ')}.`),
            yesNo(`${D.story}\nBạn Mai đoán: “${D.P[g]} là người ${D.deed}.” Bạn Mai đoán đúng hay sai?`, g === D.culprit, D.explain),
            mc(r, 'Vì sao cần thử đủ cả 3 trường hợp, không dừng lại ở trường hợp đầu tiên khớp với đề?', 'Để chắc chắn chỉ có một đáp án', ['Vì đề bắt viết dài', 'Vì trường hợp đầu luôn sai', 'Không cần, dừng lại là được'], 'Nếu có hai trường hợp cùng khớp thì câu đố có hai đáp án. Thử đủ mới biết chắc.'),
            open('⭐ Con tự đặt một câu đố “ai nói thật” cho 3 bạn. Lập bảng Đ/S để kiểm tra câu đố chỉ có một đáp án.', 'Bố mẹ giải câu đố của con, rồi xem bảng Đ/S của con: đúng một trường hợp khớp với đề là đạt.', { star: true }),
          ];
        },
        open: 'Giải thích bằng lời cho bố mẹ: vì sao lập bảng Đ/S giúp con không đoán mò?',
      },
      {
        id: 'ha-w9-3',
        week: 9,
        title: 'Ai về nhất? Xếp thứ tự',
        goal: 'Viết ra các thứ tự có thể rồi gạch dần theo dữ kiện.',
        minutes: 35,
        theory:
          'Câu đố xếp thứ tự (ai về nhất, ai đứng đầu hàng): con **viết ra mọi thứ tự có thể**, rồi **gạch** thứ tự nào trái với dữ kiện.\n' +
          '3 bạn A, B, C có **6 thứ tự**: ABC, ACB, BAC, BCA, CAB, CBA.\n' +
          'Còn **đúng 1** thứ tự thì đó là đáp án.',
        example: {
          problem: 'An, Bình, Chi chạy thi. An về đích trước Bình. Chi không về nhất. Bình không về cuối. Ai về nhất?',
          solution: 'Gạch thứ tự Bình trước An: BAC, BCA, CBA ✗. Gạch Chi nhất: CAB ✗. Gạch Bình cuối: ACB ✗. Còn ABC: An nhất, Bình nhì, Chi ba.',
        },
        items: (r) => {
          const O = orderPuzzle(r, 3), Q = orderPuzzle(r, 4);
          const p = int(r, 0, 2), q = int(r, 1, 2);
          const others = (X: typeof O, who: number) => X.P.filter((v) => v !== X.P[who]);
          return [
            mc(r, `${O.story}\nAi về nhất?`, O.P[O.ord[0]], others(O, O.ord[0]), O.explain),
            mc(r, `${O.story}\nAi về cuối?`, O.P[O.ord[2]], others(O, O.ord[2]), O.explain),
            num(`${O.story}\n${O.P[p]} về thứ mấy?`, O.rank[p] + 1, O.explain),
            num('Ba bạn xếp thành một hàng. Có bao nhiêu thứ tự khác nhau?', 6, 'Người đứng đầu: 3 cách, người thứ hai: 2 cách, người cuối: 1 cách. 3 × 2 × 1 = 6 thứ tự.'),
            yesNo(`${O.story}\nBạn Nam nói: “Chỉ có đúng một bạn về đích trước ${O.P[O.ord[q]]}.” Đúng hay sai?`, q === 1, `Thứ tự là ${O.ord.map((i) => O.P[i]).join(' – ')}. ${O.P[O.ord[q]]} về thứ ${RANK[q]}, có ${q} bạn về trước, nên câu của Nam ${q === 1 ? 'đúng' : 'sai'}.`),
            mc(r, `⭐ ${Q.story}\nAi về nhất?`, Q.P[Q.ord[0]], others(Q, Q.ord[0]), Q.explain, { star: true }),
          ];
        },
        open: 'Tự đặt một câu đố xếp thứ tự cho 3 bạn. Viết đủ 6 thứ tự rồi gạch để kiểm tra câu đố chỉ có một đáp án.',
      },
      {
        id: 'ha-w9-4',
        week: 9,
        title: 'Thám tử nhỏ tổng hợp',
        goal: 'Chọn đúng công cụ (bảng ✓ ✗, bảng Đ/S, viết các thứ tự) cho từng câu đố.',
        minutes: 35,
        theory:
          'Ba công cụ của thám tử:\n' +
          '• **Bảng ✓ ✗** cho câu đố “ai có gì”.\n' +
          '• **Thử từng trường hợp (Đ/S)** cho câu đố “ai nói thật”.\n' +
          '• **Viết các thứ tự** cho câu đố “ai về trước”.\n' +
          'Chú ý: “**Không phải tất cả** đều thích kẹo” khác với “**tất cả đều không** thích kẹo”.',
        example: {
          problem: 'Câu “Không phải bạn nào trong lớp cũng thích kẹo” có nghĩa là gì?',
          solution: 'Có ít nhất một bạn không thích kẹo. Vẫn có thể có nhiều bạn thích kẹo.',
        },
        items: (r) => {
          const E = exclusionPuzzle(r), T = truthPuzzle(r), O = orderPuzzle(r, 3);
          const i = int(r, 0, 2), p = int(r, 0, 2);
          const n = shuffle(r, NAMES);
          return [
            mc(r, `${E.story}\n${E.P[i]} ${E.th.q}?`, E.has(i), E.it.filter((v) => v !== E.has(i)), E.explain),
            mc(r, `${T.story}\nAi đã ${T.deed}?`, T.P[T.culprit], T.P.filter((_, j) => j !== T.culprit), T.explain),
            num(`${O.story}\n${O.P[p]} về thứ mấy?`, O.rank[p] + 1, O.explain),
            yesNo('Câu “Tất cả các bạn trong nhóm đều thích kẹo” là SAI. Vậy chắc chắn không bạn nào trong nhóm thích kẹo. Đúng hay sai?', false, 'Sai. Câu kia sai chỉ cần có ít nhất một bạn không thích kẹo. Các bạn khác vẫn có thể thích kẹo.'),
            yesNo(`${n[0]} nói thật: “Tớ không về nhất.” Ba bạn chạy thi. ${n[0]} có thể về cuối không?`, true, `${n[0]} không về nhất thì có thể về nhì hoặc về ba (về cuối). Vậy có thể.`, ['Có thể', 'Không thể']),
            open('⭐ Con tự đặt một câu đố cho cả nhà, dùng một trong ba công cụ thám tử. Ghi đáp án và cách kiểm tra.', 'Bố mẹ giải câu đố của con. Hỏi con: “Con dùng công cụ nào để kiểm tra chỉ có một đáp án?”', { star: true }),
          ];
        },
        open: 'Trong ba công cụ thám tử, con thích công cụ nào nhất? Giải thích bằng một ví dụ.',
      },
    ],
  },
  {
    week: 10,
    title: 'Trồng cây, cắt khúc',
    lessons: [
      {
        id: 'ha-w10-1',
        week: 10,
        title: 'Trồng cây ở cả hai đầu',
        goal: 'Phân biệt số cây và số khoảng; trồng cả hai đầu thì số cây nhiều hơn số khoảng 1.',
        minutes: 30,
        theory:
          'Trồng cây dọc một đoạn đường, **cả hai đầu đều trồng**: **số cây = số khoảng + 1**.\n' +
          'Số khoảng = chiều dài : khoảng cách. Ví dụ: đường 20 m, cứ 5 m trồng một cây → 20 : 5 = 4 khoảng → 5 cây.\n' +
          'Con vẽ thử với số nhỏ: 1 khoảng có 2 cây, 2 khoảng có 3 cây.',
        example: {
          problem: 'Đường dài 20 m, cứ 5 m trồng một cây, cả hai đầu đều trồng. Có bao nhiêu cây?',
          solution: 'Số khoảng: 20 : 5 = 4 (khoảng). Số cây: 4 + 1 = 5 (cây).',
          figure: figTrees(4, 'both'),
        },
        items: (r) => {
          const k1 = int(r, 3, 6);
          const d2 = r() < 0.5 ? 2 : 5, k2 = int(r, 3, 10), L2 = d2 * k2;
          const n3 = int(r, 5, 12);
          const d4 = r() < 0.5 ? 2 : 5, n4 = int(r, 4, 9);
          const d5 = r() < 0.5 ? 2 : 5, k5 = int(r, 3, 8), L5 = d5 * k5;
          return [
            num(`Hình có ${k1} khoảng, cả hai đầu đều trồng cây. Có bao nhiêu cây?`, k1 + 1, `Cả hai đầu đều trồng: số cây = số khoảng + 1 = ${k1} + 1 = ${k1 + 1}.`, { figure: figTrees(k1, 'both') }),
            num(`Đường dài ${L2} m, cứ ${d2} m trồng một cây, cả hai đầu đều trồng. Có bao nhiêu cây?`, k2 + 1, `Số khoảng: ${L2} : ${d2} = ${k2}. Số cây: ${k2} + 1 = ${k2 + 1}.`),
            num(`Có ${n3} cây trồng thành một hàng thẳng (hai đầu đều có cây). Có bao nhiêu khoảng giữa các cây?`, n3 - 1, `Số khoảng = số cây − 1 = ${n3} − 1 = ${n3 - 1}.`),
            num(`Có ${n4} cây trồng thẳng hàng, cây nọ cách cây kia ${d4} m (hai đầu đều có cây). Từ cây đầu đến cây cuối dài bao nhiêu mét?`, (n4 - 1) * d4, `${n4} cây có ${n4 - 1} khoảng. Mỗi khoảng ${d4} m: ${addStr(d4, n4 - 1)} = ${(n4 - 1) * d4} (m).`),
            mc(r, `Bạn Khôi nói: “Đường dài ${L5} m, cứ ${d5} m trồng một cây ở cả hai đầu thì có ${k5} cây.” Bạn sai ở đâu?`, `Quên cây ở một đầu đường, đúng là ${k5 + 1} cây`, [`Bạn đúng: ${L5} : ${d5} = ${k5}`, `Thừa một cây, đúng là ${k5 - 1} cây`, `Phải lấy ${L5} + ${d5} = ${L5 + d5} cây`], `${L5} : ${d5} = ${k5} là số khoảng. Hai đầu đều trồng nên số cây = ${k5} + 1 = ${k5 + 1}.`),
            open('Con vẽ một đoạn đường dài 10 ô vở, cứ 2 ô trồng một cây ở cả hai đầu. Đếm số cây và giải thích vì sao số cây nhiều hơn số khoảng 1.', 'Có 5 khoảng và 6 cây. Mỗi khoảng có một cây ở đầu bên trái, còn thêm cây ở đầu cuối cùng.'),
          ];
        },
        open: 'Giải thích bằng lời cho em: “số cây” và “số khoảng” khác nhau thế nào? Vẽ hình minh họa.',
      },
      {
        id: 'ha-w10-2',
        week: 10,
        title: 'Một đầu, không đầu và quanh hồ',
        goal: 'Nhận ra 4 kiểu trồng cây và dùng đúng công thức cho từng kiểu.',
        minutes: 35,
        theory:
          'So sánh **số cây** với **số khoảng**:\n' +
          '• Trồng **cả hai đầu**: số cây = số khoảng + 1.\n' +
          '• Trồng **một đầu**: số cây = số khoảng.\n' +
          '• **Không trồng ở hai đầu**: số cây = số khoảng − 1.\n' +
          '• Trồng **quanh vòng khép kín** (quanh hồ, quanh sân): điểm cuối trùng điểm đầu, nên số cây = số khoảng.',
        example: {
          problem: 'Quanh một cái hồ dài 30 m, cứ 5 m trồng một cây. Có bao nhiêu cây?',
          solution: 'Số khoảng: 30 : 5 = 6. Quanh vòng khép kín nên số cây = số khoảng = 6 cây.',
          figure: figLoop(6),
        },
        items: (r) => {
          const d1 = r() < 0.5 ? 2 : 5, k1 = int(r, 3, 8);
          const d2 = r() < 0.5 ? 2 : 5, k2 = int(r, 3, 8);
          const d3 = r() < 0.5 ? 2 : 5, k3 = int(r, 4, 10);
          const mode = int(r, 0, 3), k4 = int(r, 4, 12);
          const desc = ['cả hai đầu đều trồng', 'chỉ trồng ở một đầu', 'không trồng ở hai đầu', 'trồng quanh một vòng khép kín'][mode];
          const ans4 = [k4 + 1, k4, k4 - 1, k4][mode];
          const why4 = ['số cây = số khoảng + 1', 'số cây = số khoảng', 'số cây = số khoảng − 1', 'số cây = số khoảng'][mode];
          const d5 = r() < 0.5 ? 5 : 10, k5 = int(r, 3, 8);
          return [
            num(`Đường dài ${d1 * k1} m, cứ ${d1} m trồng một cây, chỉ trồng ở đầu bên trái (đầu bên phải không trồng). Có bao nhiêu cây?`, k1, `Số khoảng: ${d1 * k1} : ${d1} = ${k1}. Trồng một đầu: số cây = số khoảng = ${k1}.`, { figure: figTrees(k1, 'one') }),
            num(`Đường dài ${d2 * k2} m, cứ ${d2} m trồng một cây, KHÔNG trồng ở hai đầu đường. Có bao nhiêu cây?`, k2 - 1, `Số khoảng: ${d2 * k2} : ${d2} = ${k2}. Không trồng hai đầu: số cây = ${k2} − 1 = ${k2 - 1}.`, { figure: figTrees(k2, 'none') }),
            num(`Quanh một cái ao dài ${d3 * k3} m, cứ ${d3} m trồng một cây. Có bao nhiêu cây?`, k3, `Số khoảng: ${d3 * k3} : ${d3} = ${k3}. Quanh vòng khép kín: số cây = số khoảng = ${k3}.`, { figure: figLoop(k3) }),
            mc(r, `Có ${k4} khoảng, ${desc}. Có bao nhiêu cây?`, String(ans4), [k4 - 1, k4, k4 + 1, k4 + 2].map(String), `Kiểu “${desc}”: ${why4}, nên có ${ans4} cây.`),
            num(`⭐ Hai bên một con đường dài ${d5 * k5} m, mỗi bên cứ ${d5} m trồng một cây, cả hai đầu đều trồng. Cả hai bên có bao nhiêu cây?`, 2 * (k5 + 1), `Một bên: ${d5 * k5} : ${d5} = ${k5} khoảng, ${k5} + 1 = ${k5 + 1} cây. Hai bên: ${k5 + 1} + ${k5 + 1} = ${2 * (k5 + 1)} cây.`, { star: true }),
            open('Giải thích bằng lời vì sao trồng quanh hồ thì số cây bằng số khoảng, còn trồng dọc đường (cả hai đầu) thì nhiều hơn 1.', 'Quanh hồ, đi hết một vòng thì quay về cây đầu tiên, nên “cây cuối” chính là cây đầu, không cần thêm cây.'),
          ];
        },
        open: 'Con tự đặt 2 bài trồng cây: một bài dọc đường, một bài quanh hồ, có cùng số khoảng. Hai bài có cùng số cây không?',
      },
      {
        id: 'ha-w10-3',
        week: 10,
        title: 'Cưa gỗ, cắt dây',
        goal: 'Biết số nhát cắt ít hơn số khúc 1, và tính thời gian cưa.',
        minutes: 35,
        theory:
          'Cắt một khúc gỗ thành nhiều khúc: **số nhát cắt = số khúc − 1**.\n' +
          '(Giống trồng cây **không trồng ở hai đầu**: các nhát cắt nằm ở giữa.)\n' +
          'Ví dụ: cắt thành 4 khúc cần 3 nhát. Nếu mỗi nhát mất 5 phút thì 3 nhát mất 5 + 5 + 5 = 15 phút.',
        example: {
          problem: 'Khúc gỗ dài 10 dm, cưa thành các khúc dài 2 dm. Phải cưa mấy nhát?',
          solution: 'Số khúc: 10 : 2 = 5 (khúc). Số nhát cưa: 5 − 1 = 4 (nhát).',
        },
        items: (r) => {
          const k1 = int(r, 3, 10), c2 = int(r, 2, 9);
          const d3 = r() < 0.5 ? 2 : 5, k3 = int(r, 3, 8);
          const t4 = r() < 0.5 ? 2 : 5, k4 = int(r, 3, 6);
          const t5 = r() < 0.5 ? 5 : 10, f5 = int(r, 4, 6);
          return [
            num(`Cắt một sợi dây thành ${k1} đoạn thì cần mấy nhát cắt?`, k1 - 1, `Số nhát = số đoạn − 1 = ${k1} − 1 = ${k1 - 1}.`),
            num(`Cắt ${c2} nhát vào một sợi dây (không gập dây) thì được mấy đoạn?`, c2 + 1, `Số đoạn = số nhát + 1 = ${c2} + 1 = ${c2 + 1}.`),
            num(`Khúc gỗ dài ${d3 * k3} dm, cưa thành các khúc dài ${d3} dm. Phải cưa mấy nhát?`, k3 - 1, `Số khúc: ${d3 * k3} : ${d3} = ${k3}. Số nhát cưa: ${k3} − 1 = ${k3 - 1}.`),
            num(`Mỗi nhát cưa mất ${t4} phút. Cưa một khúc gỗ thành ${k4} khúc mất bao nhiêu phút?`, (k4 - 1) * t4, `Cần ${k4} − 1 = ${k4 - 1} nhát. Thời gian: ${addStr(t4, k4 - 1)} = ${(k4 - 1) * t4} (phút).`),
            num(`⭐ Đi cầu thang từ tầng 1 lên tầng 3 mất ${2 * t5} giây. Đi đều như vậy, từ tầng 1 lên tầng ${f5} mất bao nhiêu giây?`, (f5 - 1) * t5, `Từ tầng 1 lên tầng 3 là 2 đoạn cầu thang, mỗi đoạn ${t5} giây. Lên tầng ${f5} là ${f5 - 1} đoạn: ${addStr(t5, f5 - 1)} = ${(f5 - 1) * t5} (giây).`, { star: true }),
            mc(r, 'Bài cưa gỗ giống kiểu trồng cây nào?', 'Không trồng ở hai đầu', ['Trồng cả hai đầu', 'Trồng một đầu', 'Trồng quanh hồ'], 'Nhát cưa chỉ nằm ở giữa khúc gỗ, không ở hai đầu, nên số nhát = số khúc − 1.'),
          ];
        },
        open: 'Vì sao cắt thành 5 khúc lại chỉ cần 4 nhát? Con giải thích bằng hình vẽ.',
      },
      {
        id: 'ha-w10-4',
        week: 10,
        title: 'Khoảng cách quanh ta',
        goal: 'Nhận ra bài “trồng cây” trong cột đèn, hàng rào, xếp hàng, đồng hồ đánh chuông.',
        minutes: 35,
        theory:
          'Nhiều bài giống trồng cây: **cột đèn**, **cọc rào**, **xếp hàng**, **đồng hồ đánh chuông**, **leo cầu thang**.\n' +
          'Bí quyết: **vẽ hình nhỏ**, đếm **số điểm** (cây, cột, tiếng chuông) và **số khoảng** giữa chúng.\n' +
          'Rồi xem bài thuộc kiểu nào: hai đầu, một đầu, không đầu hay vòng khép kín.',
        example: {
          problem: 'Đồng hồ đánh 3 tiếng chuông hết 4 giây. Đánh 5 tiếng hết mấy giây?',
          solution: '3 tiếng có 2 khoảng nghỉ, mỗi khoảng 4 : 2 = 2 giây. 5 tiếng có 4 khoảng: 2 + 2 + 2 + 2 = 8 giây.',
        },
        items: (r) => {
          const n1 = int(r, 5, 12), n2 = int(r, 6, 15);
          const t3 = int(r, 1, 3), a3 = int(r, 2, 4), b3 = int(r, a3 + 1, a3 + 4);
          const d4 = r() < 0.5 ? 5 : 10, n4 = int(r, 3, 8);
          return [
            num(`Hàng có ${n1} bạn đứng thẳng. Giữa hai bạn đứng cạnh nhau có 1 lá cờ. Có bao nhiêu lá cờ?`, n1 - 1, `Lá cờ nằm ở các khoảng giữa hai bạn (không ở hai đầu): ${n1} − 1 = ${n1 - 1} lá cờ.`),
            num(`Quanh một vườn hoa (vòng khép kín) có ${n2} cọc rào cách đều nhau. Có bao nhiêu khoảng giữa các cọc?`, n2, `Vòng khép kín: số khoảng = số cọc = ${n2}.`),
            num(`Đồng hồ đánh ${a3} tiếng chuông hết ${(a3 - 1) * t3} giây. Đánh ${b3} tiếng thì hết bao nhiêu giây?`, (b3 - 1) * t3, `${a3} tiếng có ${a3 - 1} khoảng, mỗi khoảng ${t3} giây. ${b3} tiếng có ${b3 - 1} khoảng: ${addStr(t3, b3 - 1)} = ${(b3 - 1) * t3} (giây).`),
            num(`Dọc một con đường có ${n4} cột đèn, đầu và cuối đường đều có cột, hai cột liền nhau cách nhau ${d4} m. Đường dài bao nhiêu mét?`, (n4 - 1) * d4, `${n4} cột có ${n4 - 1} khoảng: ${addStr(d4, n4 - 1)} = ${(n4 - 1) * d4} (m).`),
            mc(r, 'Bài nào giống bài “trồng cây quanh hồ”?', 'Xếp ghế quanh một bàn tròn', ['Cắt sợi dây thành nhiều đoạn', 'Cột đèn dọc con đường thẳng', 'Leo cầu thang lên tầng'], 'Bàn tròn là vòng khép kín: số ghế bằng số khoảng giữa các ghế.'),
            open('⭐ Tìm trong nhà một ví dụ giống bài trồng cây (răng lược, cúc áo, bậc thang, song cửa…). Con đặt một đề toán và giải.', 'Bố mẹ xem con có đếm đúng số điểm, số khoảng và chọn đúng kiểu (hai đầu, một đầu, không đầu, vòng khép kín) không.', { star: true }),
          ];
        },
        open: 'Giải thích vì sao đồng hồ đánh 6 tiếng không mất gấp đôi thời gian đánh 3 tiếng.',
      },
    ],
  },
  {
    week: 11,
    title: 'Thử thách mở cấp 4, 3 cách giải',
    lessons: [
      {
        id: 'ha-w11-1',
        week: 11,
        title: 'Ba cách tính một tổng',
        goal: 'Tính tổng dãy số bằng 3 cách: cộng lần lượt, ghép cặp, gom tròn chục.',
        minutes: 35,
        theory:
          'Tính 1 + 2 + 3 + … + 10 bằng **3 cách**:\n' +
          '**Cách 1 – Cộng lần lượt**: 1, 3, 6, 10, 15, 21, 28, 36, 45, 55 (chậm nhưng chắc).\n' +
          '**Cách 2 – Ghép cặp đầu cuối**: (1 + 10), (2 + 9), (3 + 8), (4 + 7), (5 + 6): 5 cặp, mỗi cặp 11 → 55.\n' +
          '**Cách 3 – Gom tròn chục**: (1 + 9) + (2 + 8) + (3 + 7) + (4 + 6) + 5 + 10 = 40 + 15 = 55.',
        example: {
          problem: 'Tính 1 + 2 + 3 + 4 + 5 + 6 bằng hai cách.',
          solution: 'Cộng lần lượt: 1, 3, 6, 10, 15, 21. Ghép cặp: (1 + 6) + (2 + 5) + (3 + 4) = 7 + 7 + 7 = 21. Hai cách cùng ra 21.',
        },
        items: (r) => {
          const n = 2 * int(r, 3, 6), h = n / 2, S = (n * (n + 1)) / 2;
          const a = int(r, 11, 20), S2 = 4 * a + 6;
          const m = int(r, 3, 6), ev = Array.from({ length: m }, (_, i) => 2 * (i + 1));
          const run = ev.reduce<number[]>((acc, v) => [...acc, (acc[acc.length - 1] ?? 0) + v], []);
          const [p, q] = pair(r, 1, 2), [s, t] = pair(r, 1, 2), z = int(r, 5, 30);
          const n5 = 2 * int(r, 3, 5);
          const n6 = 2 * int(r, 3, 5);
          return [
            num(`Tính: 1 + 2 + 3 + … + ${n} = ?`, S, `Ghép cặp đầu cuối: (1 + ${n}), (2 + ${n - 1}), … có ${h} cặp, mỗi cặp ${n + 1}: ${addStr(n + 1, h)} = ${S}.`),
            num(`Tính nhanh: ${a} + ${a + 1} + ${a + 2} + ${a + 3} = ?`, S2, `Ghép cặp: (${a} + ${a + 3}) + (${a + 1} + ${a + 2}) = ${2 * a + 3} + ${2 * a + 3} = ${S2}.`),
            num(`Tính: ${ev.join(' + ')} = ?`, run[m - 1], `Cộng lần lượt: ${run.join(', ')}. Kết quả ${run[m - 1]}.`),
            num(`Tính nhanh: ${p} + ${s} + ${z} + ${q} + ${t} = ?`, p + q + s + t + z, `Gom tròn chục: (${p} + ${q}) + (${s} + ${t}) + ${z} = ${p + q} + ${s + t} + ${z} = ${p + q + s + t + z}.`),
            mc(r, `Tính 1 + 2 + … + ${n5} bằng cách ghép (1 + ${n5}), (2 + ${n5 - 1}), … Có mấy cặp, mỗi cặp bằng mấy?`, `${n5 / 2} cặp, mỗi cặp ${n5 + 1}`, [`${n5} cặp, mỗi cặp ${n5 + 1}`, `${n5 / 2} cặp, mỗi cặp ${n5}`, `${n5 + 1} cặp, mỗi cặp ${n5 / 2}`], `${n5} số ghép thành từng đôi nên có ${n5} : 2 = ${n5 / 2} cặp; mỗi cặp bằng 1 + ${n5} = ${n5 + 1}.`),
            open(`⭐ Tính 1 + 2 + … + ${n6} bằng cả 3 cách (cộng lần lượt, ghép cặp, gom tròn chục). Viết rõ từng cách.`, `Đáp số: ${(n6 * (n6 + 1)) / 2}. Ba cách phải ra cùng một kết quả; nếu khác nhau, con tìm lại chỗ nhầm.`, { star: true }),
          ];
        },
        open: 'Trong 3 cách, cách nào con thấy nhanh nhất? Cách nào dễ kiểm tra nhất? Vì sao?',
      },
      {
        id: 'ha-w11-2',
        week: 11,
        title: 'Gà và chó: thử, giả sử, vẽ hình',
        goal: 'Giải bài “gà – chó” bằng 3 cách: lập bảng thử, giả sử tất cả là gà, vẽ hình.',
        minutes: 40,
        theory:
          'Bài: “Có 5 con vừa gà vừa chó, có 14 chân. Có mấy con chó?”\n' +
          '**Cách 1 – Lập bảng thử**: 1 chó 4 gà → 4 + 8 = 12 chân; 2 chó 3 gà → 8 + 6 = 14 chân ✓.\n' +
          '**Cách 2 – Giả sử tất cả là gà**: 5 con gà có 10 chân, còn thiếu 4 chân. Đổi 1 gà thành 1 chó thì thêm 2 chân → đổi 2 lần → 2 con chó.\n' +
          '**Cách 3 – Vẽ hình**: vẽ 5 con, mỗi con 2 chân (10 chân). Còn 4 chân, vẽ thêm mỗi con 2 chân → 2 con có 4 chân là chó.',
        example: {
          problem: 'Có 4 con vừa gà vừa chó, có 12 chân. Có mấy con chó?',
          solution: 'Giả sử cả 4 con là gà: 2 + 2 + 2 + 2 = 8 chân, thiếu 12 − 8 = 4 chân. Mỗi chó hơn gà 2 chân: 4 : 2 = 2 con chó, 2 con gà.\nThử lại: 2 chó có 8 chân, 2 gà có 4 chân, 8 + 4 = 12 ✓.',
        },
        items: (r) => {
          const H = int(r, 3, 7), d = int(r, 1, H - 1), L = 2 * H + 2 * d;
          const H2 = int(r, 3, 7), d2 = int(r, 1, H2 - 1), L2 = 2 * H2 + 2 * d2;
          const V = int(r, 3, 8), t = int(r, 1, V - 1), W = 2 * V + t;
          const H5 = int(r, 8, 12), d5 = int(r, 2, H5 - 2), L5 = 2 * H5 + 2 * d5;
          return [
            num(`Có ${H} con vừa gà vừa chó, có tất cả ${L} chân. Có mấy con chó?`, d, `Giả sử tất cả là gà: ${addStr(2, H)} = ${2 * H} chân, thiếu ${L} − ${2 * H} = ${L - 2 * H} chân. Mỗi chó hơn gà 2 chân: ${L - 2 * H} : 2 = ${d} con chó. Thử lại: ${d} chó có ${4 * d} chân, ${H - d} gà có ${2 * (H - d)} chân, cộng lại ${L} ✓.`),
            num(`Có ${H2} con vừa gà vừa chó, có tất cả ${L2} chân. Có mấy con gà?`, H2 - d2, `Giả sử tất cả là gà: ${2 * H2} chân, thiếu ${L2 - 2 * H2} chân → ${d2} con chó. Số gà: ${H2} − ${d2} = ${H2 - d2} con.`),
            num(`Sân có ${V} chiếc xe, vừa xe đạp (2 bánh) vừa xe ba bánh. Đếm được ${W} bánh xe. Có mấy chiếc xe ba bánh?`, t, `Giả sử tất cả là xe đạp: ${addStr(2, V)} = ${2 * V} bánh, thiếu ${W} − ${2 * V} = ${t} bánh. Mỗi xe ba bánh hơn xe đạp 1 bánh, nên có ${t} xe ba bánh.`),
            mc(r, 'Khi “giả sử tất cả là gà”, số chân tính ra so với số chân thật thế nào?', 'Ít hơn số chân thật', ['Nhiều hơn số chân thật', 'Bằng số chân thật', 'Không biết được'], 'Chó có 4 chân, nhiều hơn gà. Coi chó là gà thì mỗi con chó bị thiếu 2 chân, nên tính ra ít hơn thật.'),
            num(`⭐ Có ${H5} con vừa gà vừa chó, có tất cả ${L5} chân. Có mấy con chó?`, d5, `Giả sử tất cả là gà: ${2 * H5} chân, thiếu ${L5} − ${2 * H5} = ${L5 - 2 * H5} chân. Số chó: ${L5 - 2 * H5} : 2 = ${d5} con.`, { star: true }),
            open('Giải bài “6 con vừa gà vừa chó, có 16 chân. Có mấy con chó?” bằng cả 3 cách: lập bảng thử, giả sử, vẽ hình.', 'Đáp số: 2 con chó, 4 con gà. Giả sử 6 gà: 12 chân, thiếu 4 → 2 chó. Thử lại: 8 + 8 = 16 ✓.'),
          ];
        },
        open: 'Con tự đặt một bài “gà – chó” (hoặc “xe đạp – xe ba bánh”), giải bằng 2 cách và kiểm tra hai cách ra cùng đáp số.',
      },
      {
        id: 'ha-w11-3',
        week: 11,
        title: 'Tìm số bí ẩn',
        goal: 'Tìm số bí ẩn bằng 3 cách: đi ngược, thử và chỉnh, gộp bước.',
        minutes: 35,
        theory:
          '“Nghĩ một số, cộng 8, rồi trừ 5, được 20. Số đó là bao nhiêu?”\n' +
          '**Cách 1 – Đi ngược**: làm phép tính ngược, từ cuối lên: 20 + 5 = 25, 25 − 8 = 17.\n' +
          '**Cách 2 – Thử và chỉnh**: thử 10 → 10 + 8 − 5 = 13, còn thiếu 7 → thử 17 → 20 ✓.\n' +
          '**Cách 3 – Gộp bước**: cộng 8 rồi trừ 5 giống như cộng 3 → số đó + 3 = 20 → 17.',
        example: {
          problem: 'Nghĩ một số, trừ 6 rồi cộng 10, được 30. Số đó là bao nhiêu?',
          solution: 'Đi ngược: 30 − 10 = 20, 20 + 6 = 26.\nGộp bước: trừ 6 rồi cộng 10 giống cộng 4 → 30 − 4 = 26.\nThử lại: 26 − 6 + 10 = 30 ✓.',
        },
        items: (r) => {
          const x1 = int(r, 10, 40), a1 = int(r, 5, 20), b1 = int(r, 2, 15), R1 = x1 + a1 - b1;
          const x2 = int(r, 20, 60), a2 = int(r, 3, 15), b2 = int(r, 2, 20), R2 = x2 - a2 + b2;
          const y = int(r, 6, 25);
          const b4 = int(r, 5, 30), D4 = int(r, 2, 20), S4 = 2 * b4 + D4;
          const a5 = int(r, 6, 15), b5 = int(r, 1, a5 - 1);
          return [
            num(`Nghĩ một số, cộng ${a1} rồi trừ ${b1}, được ${R1}. Số đó là bao nhiêu?`, x1, `Đi ngược: ${R1} + ${b1} = ${R1 + b1}, ${R1 + b1} − ${a1} = ${x1}. Thử lại: ${x1} + ${a1} − ${b1} = ${R1} ✓.`),
            num(`Nghĩ một số, trừ ${a2} rồi cộng ${b2}, được ${R2}. Số đó là bao nhiêu?`, x2, `Đi ngược: ${R2} − ${b2} = ${R2 - b2}, ${R2 - b2} + ${a2} = ${x2}. Thử lại: ${x2} − ${a2} + ${b2} = ${R2} ✓.`),
            num(`Số nào cộng với chính nó thì được ${2 * y}?`, y, `Hai số bằng nhau có tổng ${2 * y}, mỗi số là ${2 * y} : 2 = ${y}. Thử lại: ${y} + ${y} = ${2 * y} ✓.`),
            mc(r, `Nghĩ một số, cộng ${a5} rồi trừ ${b5}. Gộp hai bước thành một bước thì là gì?`, `Cộng ${a5 - b5}`, [`Cộng ${a5 + b5}`, `Trừ ${a5 - b5}`, `Cộng ${a5}`], `Thêm ${a5} rồi bớt ${b5} thì tính ra chỉ thêm ${a5} − ${b5} = ${a5 - b5}.`),
            num(`⭐ Tổng hai số là ${S4}. Số lớn hơn số bé ${D4}. Số bé là bao nhiêu?`, b4, `Bớt phần hơn: ${S4} − ${D4} = ${2 * b4}, đó là 2 lần số bé. Số bé: ${2 * b4} : 2 = ${b4}. Thử lại: ${b4} + ${b4 + D4} = ${S4} ✓.`, { star: true }),
            open('Con nghĩ một câu đố “số bí ẩn” có 2 bước cho bố mẹ. Giải trước bằng 2 cách khác nhau để chắc đáp án đúng.', 'Bố mẹ giải câu đố của con, rồi so đáp án. Hỏi con: “Con kiểm tra bằng cách nào?”'),
          ];
        },
        open: 'Con thích cách nào nhất trong 3 cách (đi ngược, thử và chỉnh, gộp bước)? Giải thích vì sao.',
      },
      {
        id: 'ha-w11-4',
        week: 11,
        title: 'Thử thách mở cấp 4',
        goal: 'Giải bài nhiều đáp án: thử vài trường hợp, liệt kê có thứ tự, giải thích và kiểm tra bằng cách thứ hai.',
        minutes: 40,
        theory:
          'Thử thách **cấp 4**: bài có thể có nhiều đáp án (hoặc không có đáp án) và cần **giải thích**.\n' +
          'Con làm 3 bước: **thử vài trường hợp** → **liệt kê có thứ tự** để không sót → **kiểm tra lại** và viết lời giải.\n' +
          'Nếu được, giải lại bằng **cách thứ hai** để chắc chắn.',
        example: {
          problem: 'Điền dấu + hoặc − vào 10 □ 1 □ 2 □ 3 để được 12. Có mấy cách?',
          solution: 'Có 8 cách điền dấu. Thử có thứ tự: 10 + 1 + 2 + 3 = 16; đổi dấu trước số 2 thì bớt 2 lần số 2 (bớt 4): 10 + 1 − 2 + 3 = 12 ✓. Muốn từ 16 xuống 12 phải bớt 4, chỉ có cách đổi dấu trước số 2. Vậy có 1 cách.',
        },
        items: (r) => {
          const k = int(r, 0, 10), T = 30 - 2 * k, ways = signWays(k);
          const S2 = int(r, 5, 17), S3 = int(r, 3, 17), N4 = int(r, 6, 15), S5 = int(r, 4, 14);
          let big = 0, small = 0, evenCnt = 0;
          const evens: number[] = [];
          for (let v = 10; v <= 99; v++) {
            const tt = Math.floor(v / 10), u = v % 10;
            if (tt + u === S2) big = v;
            if (!small && tt + u === S3 && tt !== u) small = v;
            if (tt + u === S5 && u % 2 === 0) {
              evenCnt++;
              evens.push(v);
            }
          }
          return [
            num(`Điền dấu + hoặc − vào mỗi ô: 20 □ 1 □ 2 □ 3 □ 4 = ${T}. Có bao nhiêu cách điền?`, ways.length, `Nếu điền toàn dấu +: 20 + 1 + 2 + 3 + 4 = 30. Đổi dấu trước một số thì kết quả bớt 2 lần số đó. Cần bớt 30 − ${T} = ${2 * k}, tức các số mang dấu − có tổng ${k}.\nCác cách: ${ways.join('; ')}. Có ${ways.length} cách.`),
            num(`Số lớn nhất có hai chữ số mà tổng hai chữ số bằng ${S2} là số nào?`, big, `Muốn số lớn nhất, chữ số hàng chục phải lớn nhất có thể: hàng chục ${Math.floor(big / 10)}, hàng đơn vị ${S2} − ${Math.floor(big / 10)} = ${big % 10}. Số đó là ${big}.`),
            num(`Số bé nhất có hai chữ số KHÁC NHAU mà tổng hai chữ số bằng ${S3} là số nào?`, small, `Thử hàng chục từ bé đến lớn: hàng chục ${Math.floor(small / 10)}, hàng đơn vị ${small % 10} (hai chữ số khác nhau, tổng ${S3}). Số đó là ${small}.`),
            num(`Chia ${N4} cái kẹo cho An và Bình, bạn nào cũng có ít nhất 1 cái. Có bao nhiêu cách chia? (An 3 cái, Bình 5 cái khác với An 5 cái, Bình 3 cái.)`, N4 - 1, `Số kẹo của An có thể là 1, 2, …, ${N4 - 1} (Bình nhận phần còn lại, ít nhất 1 cái). Có ${N4 - 1} cách.`),
            num(`⭐ Có bao nhiêu số chẵn có hai chữ số mà tổng hai chữ số bằng ${S5}?`, evenCnt, evenCnt ? `Liệt kê theo hàng chục, chỉ giữ số có hàng đơn vị chẵn: ${evens.join(', ')}. Có ${evenCnt} số.` : `Không có số nào thỏa mãn, đáp số là 0.`, { star: true }),
            open('Bài mở: Dùng 4 chữ số 1, 2, 3, 4 (mỗi chữ số dùng một lần), lập hai số có hai chữ số sao cho tổng của chúng lớn nhất. Con thử, rồi giải thích vì sao.', 'Tổng lớn nhất là 73 (ví dụ 41 + 32 hoặc 42 + 31). Lý do: hai chữ số lớn nhất 4 và 3 phải đứng ở hàng chục, vì hàng chục có giá trị gấp 10 lần.'),
          ];
        },
        open: 'Giải lại câu điền dấu bằng cách khác: viết đủ 16 cách điền dấu thành bảng rồi đánh dấu các cách đúng. Hai cách có cùng kết quả không?',
      },
    ],
  },
  {
    week: 12,
    title: 'Đánh giá lại',
    lessons: [
      {
        id: 'ha-w12-1',
        week: 12,
        title: 'Ôn: tính nhẩm và bài nhiều cách',
        goal: 'Ôn lại tính nhẩm có giải thích (tuần 2), liệt kê mọi cách (tuần 3) và tháp số (tuần 6).',
        minutes: 35,
        theory:
          'Nhắc lại:\n' +
          '• **Gom tròn chục**: ghép hai số có hàng đơn vị cộng lại bằng 10.\n' +
          '• **Hiệu không đổi**: thêm cùng một số vào cả hai số thì hiệu không đổi.\n' +
          '• **Liệt kê có thứ tự** để đếm mọi cách, không sót, không trùng.\n' +
          'Mỗi câu, con nói được **vì sao** là con đã giỏi rồi!',
        example: {
          problem: 'Tính nhanh 37 + 25 + 13 và nói vì sao con làm như vậy.',
          solution: 'Vì 7 + 3 = 10 nên con ghép 37 với 13: (37 + 13) + 25 = 50 + 25 = 75.',
        },
        items: (r) => {
          const [a, c] = pair(r, 1, 3), b = int(r, 11, 99 - a - c);
          let x = int(r, 21, 68);
          if (x % 10 === 0) x++;
          const need = 10 - (x % 10), y = int(r, need + 11, 99 - x);
          const D = int(r, 10, 40), k = int(r, 2, 9);
          const N = int(r, 8, 18);
          const M = int(r, 10, 20), w = listWays(M, [5, 2]);
          const e = int(r, 2, 12), f = int(r, 2, 12), g = int(r, 2, 12);
          return [
            num(`Tính nhanh: ${a} + ${b} + ${c} = ?`, a + b + c, `Vì ${a % 10} + ${c % 10} = 10 nên ghép ${a} với ${c}: ${a + c} + ${b} = ${a + b + c}.`),
            num(`Tính bằng cách tách số: ${x} + ${y} = ?`, x + y, `${x} + ${need} = ${x + need}; ${y} − ${need} = ${y - need}; ${x + need} + ${y - need} = ${x + y}.`),
            num(`Hiệu của hai số là ${D}. Thêm ${k} vào cả hai số thì hiệu mới là bao nhiêu?`, D, `Thêm cùng một số vào cả số bị trừ và số trừ thì hiệu không đổi: vẫn là ${D}. (Giống tuổi: hai người cùng thêm tuổi, hiệu tuổi không đổi.)`),
            num(`Có bao nhiêu cách viết ${N} thành tổng hai số (không kể thứ tự, được dùng số 0)?`, Math.floor(N / 2) + 1, `0 + ${N}, 1 + ${N - 1}, …, ${Math.floor(N / 2)} + ${N - Math.floor(N / 2)}: ${Math.floor(N / 2) + 1} cách.`),
            num(`Đổi ${M} nghìn đồng thành tờ 2 nghìn và 5 nghìn. Có bao nhiêu cách?`, countWays(M, [2, 5]), `Theo số tờ 5 nghìn: ${w.map((v) => `${v[0]} tờ 5 nghìn + ${v[1]} tờ 2 nghìn`).join('; ') || 'không có cách nào'}. Có ${w.length} cách.`),
            num('⭐ Số ở đỉnh tháp là bao nhiêu?', e + 2 * f + g, `Tầng giữa: ${e} + ${f} = ${e + f} và ${f} + ${g} = ${f + g}. Đỉnh: ${e + f} + ${f + g} = ${e + 2 * f + g}.`, { figure: figPyramid([['?'], ['', ''], [e, f, g]]), star: true }),
          ];
        },
        open: 'Viết 2 cách tính 48 + 27, và giải thích bằng lời vì sao hai cách ra cùng kết quả.',
      },
      {
        id: 'ha-w12-2',
        week: 12,
        title: 'Ôn: quy luật và đếm hình',
        goal: 'Ôn lại dãy hình (tuần 4) và đếm hình có hệ thống (tuần 8).',
        minutes: 35,
        theory:
          'Nhắc lại:\n' +
          '• **Dãy lặp**: tìm nhóm lặp có mấy hình rồi xem vị trí trong nhóm.\n' +
          '• **Dãy lớn dần**: “bắt đầu từ …, mỗi bước thêm …”.\n' +
          '• **Đếm đoạn thẳng, tam giác chung đỉnh, hình chữ nhật một hàng**: đều là 1 + 2 + 3 + … (cộng dần).',
        example: {
          problem: 'Dãy ô vuông bằng que: 4, 7, 10 que… Hình 6 cần bao nhiêu que?',
          solution: 'Bắt đầu 4 que, mỗi hình thêm 3 que: 4 + 3 + 3 + 3 + 3 + 3 = 19 que.',
          figure: figRow([figSquares(1), figSquares(2), figSquares(3)], ['Hình 1', 'Hình 2', 'Hình 3']),
        },
        items: (r) => {
          const P = shuffle(r, SHAPES).slice(0, int(r, 3, 4));
          const n1 = int(r, 13, 30), at = P[(n1 - 1) % P.length];
          const n2 = int(r, 5, 10);
          const n3 = int(r, 4, 6), k4 = int(r, 1, 3), n5 = int(r, 3, 6);
          const down = (q: number) => Array.from({ length: q - 1 }, (_, i) => q - 1 - i).join(' + ');
          const show = Array.from({ length: P.length * 2 }, (_, i) => P[i % P.length]).join(' ');
          return [
            mc(r, `Dãy ${show} … Hình thứ ${n1} là hình gì?`, at, SHAPES.filter((s) => s !== at), `Nhóm lặp có ${P.length} hình. ${n1} = ${P.length} × ${Math.floor((n1 - 1) / P.length)} + ${((n1 - 1) % P.length) + 1}, nên là hình thứ ${((n1 - 1) % P.length) + 1} của nhóm: ${at}.`),
            num(`Dãy ô vuông bằng que (4, 7, 10 que…). Hình ${n2} cần bao nhiêu que?`, 4 + 3 * (n2 - 1), `Bắt đầu 4 que, mỗi hình thêm 3 que: 4 + 3 × ${n2 - 1} = ${4 + 3 * (n2 - 1)}.`),
            num('Có bao nhiêu đoạn thẳng trong hình?', C2(n3), `${down(n3)} = ${C2(n3)} đoạn.`, { figure: figPoints(n3) }),
            num('Có bao nhiêu tam giác trong hình?', C2(k4 + 2), `Cạnh đáy có ${k4 + 2} điểm: ${down(k4 + 2)} = ${C2(k4 + 2)} tam giác.`, { figure: figFan(k4) }),
            num('Có bao nhiêu hình chữ nhật trong hình (tính cả các ô nhỏ)?', (n5 * (n5 + 1)) / 2, `${Array.from({ length: n5 }, (_, i) => n5 - i).join(' + ')} = ${(n5 * (n5 + 1)) / 2}.`, { figure: figGridSq(1, n5) }),
            num('⭐ Có bao nhiêu tam giác trong hình?', 2 * C2(k4 + 2), `Hai đáy (cạnh đáy và đường ngang), mỗi đáy ${C2(k4 + 2)} tam giác: ${C2(k4 + 2)} + ${C2(k4 + 2)} = ${2 * C2(k4 + 2)}.`, { figure: figFan(k4, 1), star: true }),
          ];
        },
        open: 'Vì sao đếm đoạn thẳng, đếm tam giác chung đỉnh và đếm hình chữ nhật một hàng lại ra cùng kiểu 1 + 2 + 3 + …? Con giải thích bằng lời.',
      },
      {
        id: 'ha-w12-3',
        week: 12,
        title: 'Ôn: toán tuổi và trồng cây',
        goal: 'Ôn lại toán tuổi trình bày 3 dòng (tuần 7) và trồng cây, cắt khúc (tuần 10).',
        minutes: 35,
        theory:
          'Nhắc lại:\n' +
          '• **Toán tuổi**: hiệu tuổi không bao giờ đổi. Trình bày 3 dòng: lời giải – phép tính – đáp số.\n' +
          '• **Trồng cây**: hai đầu → số khoảng + 1; một đầu hoặc quanh hồ → bằng số khoảng; không trồng hai đầu → số khoảng − 1.\n' +
          '• **Cắt khúc**: số nhát = số khúc − 1.',
        example: {
          problem: 'Năm nay mẹ 32 tuổi, Hoa 7 tuổi. Khi Hoa 12 tuổi thì mẹ bao nhiêu tuổi?',
          solution: 'Mẹ hơn Hoa số tuổi là:\n32 − 7 = 25 (tuổi)\nKhi Hoa 12 tuổi, tuổi của mẹ là:\n12 + 25 = 37 (tuổi)\nĐáp số: 37 tuổi.',
        },
        items: (r) => {
          const n = shuffle(r, NAMES);
          const a = int(r, 6, 9), F = int(r, 30, 42), m = int(r, a + 2, a + 12);
          const c = int(r, 9, 14), k = int(r, 2, 5), y = int(r, 3, 9);
          const d3 = r() < 0.5 ? 2 : 5, k3 = int(r, 3, 9);
          const d4 = r() < 0.5 ? 2 : 5, k4 = int(r, 4, 10);
          const k5 = int(r, 3, 9);
          return [
            num(`Năm nay bố ${F} tuổi, ${n[0]} ${a} tuổi. Khi ${n[0]} ${m} tuổi thì bố bao nhiêu tuổi?`, m + F - a, `Bố hơn ${n[0]} số tuổi là: ${F} − ${a} = ${F - a} (tuổi).\nKhi ${n[0]} ${m} tuổi, tuổi của bố là: ${m} + ${F - a} = ${m + F - a} (tuổi).`),
            num(`Chị ${c} tuổi, ${n[1]} kém chị ${k} tuổi. ${y} năm nữa chị hơn ${n[1]} mấy tuổi?`, k, `${n[1]} kém chị ${k} tuổi nghĩa là chị hơn ${n[1]} ${k} tuổi. Hiệu tuổi không đổi nên ${y} năm nữa chị vẫn hơn ${k} tuổi.`),
            num(`Đường dài ${d3 * k3} m, cứ ${d3} m trồng một cây, cả hai đầu đều trồng. Có bao nhiêu cây?`, k3 + 1, `Số khoảng: ${d3 * k3} : ${d3} = ${k3}. Số cây: ${k3} + 1 = ${k3 + 1}.`, { figure: figTrees(k3, 'both') }),
            num(`Quanh một sân hình tròn dài ${d4 * k4} m, cứ ${d4} m đặt một chậu hoa. Có bao nhiêu chậu hoa?`, k4, `Số khoảng: ${d4 * k4} : ${d4} = ${k4}. Vòng khép kín nên số chậu = số khoảng = ${k4}.`),
            num(`Cưa một thanh gỗ thành ${k5} khúc thì cần mấy nhát cưa?`, k5 - 1, `Số nhát = số khúc − 1 = ${k5} − 1 = ${k5 - 1}.`),
            open(`⭐ Trình bày bài giải 3 dòng: “${n[2]} ${a} tuổi, ông hơn ${n[2]} ${F + 25 - a} tuổi. Hỏi ông bao nhiêu tuổi?”`, `Tuổi của ông là:\n${a} + ${F + 25 - a} = ${F + 25} (tuổi)\nĐáp số: ${F + 25} tuổi.`, { star: true }),
          ];
        },
        open: 'Bài trồng cây quanh hồ và bài toán tuổi có gì giống nhau không? Con nghĩ và giải thích (có thể trả lời “không giống”, miễn là có lý do).',
      },
      {
        id: 'ha-w12-4',
        week: 12,
        title: 'Ôn: logic và thử thách mở',
        goal: 'Ôn lại câu đố logic bằng bảng (tuần 9) và các bài nhiều cách giải (tuần 11); tự nhìn lại 12 tuần.',
        minutes: 40,
        theory:
          'Nhắc lại:\n' +
          '• **Logic**: bảng ✓ ✗, thử từng trường hợp (Đ/S), viết các thứ tự.\n' +
          '• **Gà – chó**: giả sử tất cả là gà rồi điều chỉnh.\n' +
          '• **Số bí ẩn**: đi ngược phép tính.\n' +
          '• **Tổng dãy số**: ghép cặp đầu cuối.\n' +
          'Hôm nay là bài **đánh giá lại**: con làm chậm, chắc, và viết rõ cách nghĩ.',
        example: {
          problem: 'Nghĩ một số, cộng 9 rồi trừ 4, được 25. Số đó là bao nhiêu? Giải bằng hai cách.',
          solution: 'Đi ngược: 25 + 4 = 29, 29 − 9 = 20.\nGộp bước: cộng 9 trừ 4 là cộng 5 → 25 − 5 = 20.\nThử lại: 20 + 9 − 4 = 25 ✓.',
        },
        items: (r) => {
          const T = truthPuzzle(r), E = exclusionPuzzle(r);
          const i = int(r, 0, 2);
          const H = int(r, 3, 7), d = int(r, 1, H - 1), L = 2 * H + 2 * d;
          const x = int(r, 10, 40), a = int(r, 5, 20), b = int(r, 2, 15), R = x + a - b;
          const n = 2 * int(r, 3, 6), S = (n * (n + 1)) / 2;
          return [
            mc(r, `${T.story}\nAi đã ${T.deed}?`, T.P[T.culprit], T.P.filter((_, j) => j !== T.culprit), T.explain),
            mc(r, `${E.story}\n${E.P[i]} ${E.th.q}?`, E.has(i), E.it.filter((v) => v !== E.has(i)), E.explain),
            num(`Có ${H} con vừa gà vừa chó, có tất cả ${L} chân. Có mấy con chó?`, d, `Giả sử tất cả là gà: ${2 * H} chân, thiếu ${L} − ${2 * H} = ${L - 2 * H} chân. Mỗi chó hơn gà 2 chân: ${L - 2 * H} : 2 = ${d} con chó.`),
            num(`Nghĩ một số, cộng ${a} rồi trừ ${b}, được ${R}. Số đó là bao nhiêu?`, x, `Đi ngược: ${R} + ${b} = ${R + b}, ${R + b} − ${a} = ${x}. Thử lại: ${x} + ${a} − ${b} = ${R} ✓.`),
            num(`⭐ Tính: 1 + 2 + 3 + … + ${n} = ?`, S, `Ghép cặp: ${n / 2} cặp, mỗi cặp ${n + 1}: ${addStr(n + 1, n / 2)} = ${S}.`, { star: true }),
            open('Nhìn lại 12 tuần: con thích chủ đề nào nhất? Chủ đề nào con thấy khó nhất? Con muốn học thêm điều gì?', 'Bố mẹ đọc cùng con và ghi lại để chọn chủ đề cho giai đoạn sau.'),
          ];
        },
        open: 'Con tự đặt 3 bài cho bố mẹ, mỗi bài một chủ đề khác nhau trong 12 tuần. Ghi đáp án và cách giải của con.',
      },
    ],
  },
];

function pick3<T>(r: Rng, a: T[]): T {
  return a[Math.floor(r() * a.length)];
}

function listTri(N: number): string[] {
  const out: string[] = [];
  for (let x = 1; x <= 9; x++) for (let y = x + 1; y <= 9; y++) for (let z = y + 1; z <= 9; z++) if (x + y + z === N) out.push(`${x} + ${y} + ${z}`);
  return out;
}

export type { RmItem };
