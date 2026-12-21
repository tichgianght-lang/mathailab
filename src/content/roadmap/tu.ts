/*
 * Minh Tú (lớp 2): đi sâu, chuỗi bài nối nhau, có câu ⭐ thử thách thêm.
 * Tuần 2 tính nhẩm (gom tròn chục, bù số, 2 cách) · Tuần 3 dãy số 2 tầng · Tuần 4 đếm hình có hệ thống.
 * Tuần 5 nghỉ Tết · Tuần 6 đố vui Tết (tuần nhẹ) · Tuần 7 bài toán 3 bước, sơ đồ đoạn thẳng · Tuần 8 nhân chia bảng 2, 5, chia đều
 * · Tuần 9 logic: cân thăng bằng, điền ô · Tuần 10 tổ hợp: liệt kê mọi cách · Tuần 11 Olympic: chẵn lẻ, que diêm · Tuần 12 đánh giá lại.
 */
import { C2, NAMES, cmp, figFan, figGrid, figPoints, figSquares, figTriangles, int, mc, num, open, shuffle, yesNo, type Rng, type RmItem, type RmWeek } from './core';

/** Cặp số có hàng đơn vị cộng lại bằng 10 */
function pair(r: Rng, tLo = 1, tHi = 3): [number, number] {
  const u = int(r, 1, 9);
  return [int(r, tLo, tHi) * 10 + u, int(r, tLo, tHi) * 10 + (10 - u)];
}

/** Số có hàng đơn vị u (ví dụ x9), nhỏ hơn max */
const endsWith = (r: Rng, u: number, tLo: number, tHi: number) => int(r, tLo, tHi) * 10 + u;

function fourPairs(r: Rng): RmItem {
  const [a, d] = pair(r, 1, 2), [b, c] = pair(r, 1, 2);
  const list = [a, b, c, d];
  return num(`Tính nhanh: ${list.join(' + ')} = ?`, a + b + c + d, `Ghép số có hàng đơn vị cộng lại bằng 10: (${a} + ${d}) + (${b} + ${c}) = ${a + d} + ${b + c} = ${a + b + c + d}.`);
}

function seqText(t: Array<number | string>) {
  return t.join(', ');
}

/* ---------- Tuần 6–12: hàm phụ ---------- */
const DAYS = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
/** v + v + … + v (k lần) */
const rep = (v: number | string, k: number, sep = ' + ') => Array.from({ length: k }, () => v).join(sep);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sumTo = (n: number) => (n * (n + 1)) / 2;
const who = (r: Rng, k: number) => shuffle(r, NAMES).slice(0, k);
function pickOne<T>(r: Rng, a: T[]): T {
  return a[int(r, 0, a.length - 1)];
}
/** Dãy 2 tầng: khoảng cách đầu d0, mỗi lần tăng thêm inc */
function twoTier(a0: number, d0: number, inc: number, n: number) {
  const t = [a0];
  for (let i = 1; i < n; i++) t.push(t[i - 1] + d0 + (i - 1) * inc);
  return t;
}
const gaps = (t: number[]) => t.slice(1).map((v, i) => v - t[i]);
/** Liệt kê các số có hai chữ số lập từ các chữ số ds, theo hàng chục tăng dần */
function twoDigitNums(ds: number[], repeat: boolean) {
  const sorted = [...ds].sort((a, b) => a - b);
  const groups = sorted.filter((t) => t !== 0).map((t) => ({ t, us: sorted.filter((u) => repeat || u !== t).map((u) => t * 10 + u) }));
  const count = groups.reduce((s, g) => s + g.us.length, 0);
  return { count, text: groups.map((g) => `Hàng chục ${g.t}: ${g.us.join(', ')}`).join('. ') };
}
/** Các cách đổi N nghìn bằng tờ 5 nghìn và tờ 2 nghìn */
function ways25(N: number) {
  const list: string[] = [];
  for (let f = 0; 5 * f <= N; f++) {
    const R = N - 5 * f;
    if (R % 2 === 0) list.push(`${f} tờ 5 nghìn và ${R / 2} tờ 2 nghìn`);
  }
  return list;
}
/** Số cách đổi N nghìn bằng tờ 5, 2, 1 nghìn, kèm lời giải theo số tờ 5 nghìn */
function ways125(N: number) {
  const rows: string[] = [];
  let total = 0;
  for (let f = 0; 5 * f <= N; f++) {
    const R = N - 5 * f, w = Math.floor(R / 2) + 1;
    total += w;
    rows.push(`${f} tờ 5 nghìn: còn ${R} nghìn, dùng từ 0 đến ${Math.floor(R / 2)} tờ 2 nghìn (phần còn lại là tờ 1 nghìn) → ${w} cách`);
  }
  return { rows, total };
}
/** Que diêm kiểu đồng hồ điện tử: các nét a (trên), b (phải trên), c (phải dưới), d (dưới), e (trái dưới), f (trái trên), g (giữa) */
const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
const sticks = (n: number) => String(n).split('').reduce((s, d) => s + SEG[d].length, 0);
const capFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const sticksText = (n: number) => String(n).split('').map((d) => `số ${d} cần ${SEG[d].length} que`).join(', ');
/** Số có hai chữ số lớn nhất dùng đúng N que */
function bestWithSticks(N: number) {
  for (let n = 99; n >= 10; n--) if (sticks(n) === N) return n;
  return 0;
}
/** Dãy 1 … n có dấu + / − cho kết quả 0 (n chia 4 dư 0 hoặc 3) */
function zeroSigns(n: number) {
  const signs: string[] = [];
  let start = 1;
  if (n % 4 === 3) {
    signs.push('+', '+', '−');
    start = 4;
  }
  for (let k = start; k + 3 <= n; k += 4) signs.push('+', '−', '−', '+');
  return range(1, n).map((v, i) => (i === 0 ? String(v) : `${signs[i]} ${v}`)).join(' ');
}

/* ---------- Tuần 6–12: hình vẽ ---------- */
const INK = 'stroke="#1d2b53" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const box = (w: number, h: number, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial" font-size="14">${body}</svg>`;

interface TapeRow {
  label: string;
  parts: number[];
  texts: string[];
  right?: string;
}
/** Sơ đồ đoạn thẳng: mỗi hàng một đoạn, chia thành các phần có ghi số */
function figTape(rows: TapeRow[]) {
  const max = Math.max(...rows.map((row) => row.parts.reduce((a, b) => a + b, 0)));
  const unit = 190 / Math.max(1, max), x0 = 60, rowH = 50;
  let b = '', maxX = 0;
  rows.forEach((row, i) => {
    const y = 34 + i * rowH;
    b += `<text x="4" y="${y + 5}" font-weight="bold">${row.label}</text>`;
    let x = x0;
    b += `<line x1="${x}" y1="${y - 7}" x2="${x}" y2="${y + 7}" ${INK}/>`;
    row.parts.forEach((p, j) => {
      const w = Math.max(18, p * unit);
      b += `<line x1="${x.toFixed(1)}" y1="${y}" x2="${(x + w).toFixed(1)}" y2="${y}" ${INK}/>`;
      b += `<line x1="${(x + w).toFixed(1)}" y1="${y - 7}" x2="${(x + w).toFixed(1)}" y2="${y + 7}" ${INK}/>`;
      b += `<text x="${(x + w / 2).toFixed(1)}" y="${y - 11}" text-anchor="middle">${row.texts[j] ?? ''}</text>`;
      x += w;
    });
    if (row.right) b += `<text x="${(x + 10).toFixed(1)}" y="${y + 5}" fill="#7c3aed" font-weight="bold">${row.right}</text>`;
    maxX = Math.max(maxX, x + (row.right ? 20 + row.right.length * 8 : 10));
  });
  return box(Math.ceil(maxX), 20 + rows.length * rowH, b);
}

/** Cân đĩa thăng bằng: các vật trên đĩa trái và đĩa phải */
function figScale(left: string[], right: string[]) {
  const n = Math.max(left.length, right.length), top = 12 + n * 20, h = top + 60;
  const beamY = top + 10;
  let b = `<polygon points="150,${beamY} 132,${beamY + 40} 168,${beamY + 40}" ${INK}/>`;
  b += `<line x1="20" y1="${beamY}" x2="280" y2="${beamY}" ${INK}/>`;
  b += `<line x1="20" y1="${beamY - 6}" x2="120" y2="${beamY - 6}" ${INK}/><line x1="180" y1="${beamY - 6}" x2="280" y2="${beamY - 6}" ${INK}/>`;
  left.forEach((t, i) => (b += `<text x="70" y="${beamY - 12 - i * 20}" text-anchor="middle">${t}</text>`));
  right.forEach((t, i) => (b += `<text x="230" y="${beamY - 12 - i * 20}" text-anchor="middle">${t}</text>`));
  return box(300, h, b);
}

/** Tháp số: rows[0] là ô trên cùng, mỗi hàng dưới nhiều hơn 1 ô */
function figPyramid(rows: Array<Array<number | string>>) {
  const bw = 46, bh = 32, n = rows.length, w = n * bw + 20;
  let b = '';
  rows.forEach((row, i) => {
    const x0 = 10 + ((n - row.length) * bw) / 2;
    row.forEach((v, j) => {
      const x = x0 + j * bw, y = 10 + i * bh;
      b += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" stroke="#1d2b53" stroke-width="2" fill="${v === '' || v === '?' ? '#ffffff' : '#ede9fe'}"/>`;
      b += `<text x="${x + bw / 2}" y="${y + 21}" text-anchor="middle" font-weight="bold">${v}</text>`;
    });
  });
  return box(w, n * bh + 20, b);
}

/** Chữ số và dấu + = ghép bằng que diêm kiểu đồng hồ điện tử */
function figDigits(s: string) {
  const W = 22, cw = 36, Y0 = 10, Y1 = 34, Y2 = 58;
  const STK = 'stroke="#c2410c" stroke-width="4" stroke-linecap="round"';
  const ln = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${STK}/>`;
  let b = '';
  s.split('').forEach((ch, i) => {
    const x = 10 + i * cw;
    if (ch === '+') b += ln(x + 2, Y1, x + 20, Y1) + ln(x + 11, Y1 - 9, x + 11, Y1 + 9);
    else if (ch === '=') b += ln(x + 2, Y1 - 6, x + 20, Y1 - 6) + ln(x + 2, Y1 + 6, x + 20, Y1 + 6);
    else
      for (const sg of SEG[ch] ?? '') {
        if (sg === 'a') b += ln(x + 3, Y0, x + W - 3, Y0);
        if (sg === 'b') b += ln(x + W, Y0 + 3, x + W, Y1 - 3);
        if (sg === 'c') b += ln(x + W, Y1 + 3, x + W, Y2 - 3);
        if (sg === 'd') b += ln(x + 3, Y2, x + W - 3, Y2);
        if (sg === 'e') b += ln(x, Y1 + 3, x, Y2 - 3);
        if (sg === 'f') b += ln(x, Y0 + 3, x, Y1 - 3);
        if (sg === 'g') b += ln(x + 3, Y1, x + W - 3, Y1);
      }
  });
  return box(s.length * cw + 10, 68, b);
}

export const TU_WEEKS: RmWeek[] = [
  {
    week: 2,
    title: 'Tính nhẩm thông minh',
    lessons: [
      {
        id: 'tu-w2-1',
        week: 2,
        title: 'Gom thành số tròn chục',
        goal: 'Tìm các số "bạn thân" (hàng đơn vị cộng lại bằng 10) và cộng chúng trước.',
        minutes: 30,
        theory:
          'Khi cộng nhiều số, con **không bắt buộc cộng từ trái sang phải**. Đổi chỗ các số hạng thì tổng không đổi.\n' +
          'Hãy tìm các cặp có **hàng đơn vị cộng lại bằng 10**: 1 và 9, 2 và 8, 3 và 7, 4 và 6, 5 và 5.\n' +
          'Cộng cặp đó trước sẽ được số tròn chục, rồi cộng tiếp rất dễ.',
        example: {
          problem: 'Tính nhanh: 27 + 45 + 13',
          solution: '7 + 3 = 10 nên ghép 27 với 13: (27 + 13) + 45 = 40 + 45 = 85.',
        },
        items: (r) => {
          const [a, c] = pair(r, 1, 3);
          const b = int(r, 11, 99 - a - c);
          let x = int(r, 12, 78);
          if (x % 10 === 0) x++;
          const target = (Math.floor(x / 10) + 2) * 10;
          const [p, q] = pair(r, 1, 6);
          const others = [1, 2, 3, 4, 5].map((k) => Math.floor(q / 10) * 10 + ((q + k) % 10)).filter((v) => v % 10 !== q % 10 && v > 0);
          const u = int(r, 1, 9);
          const A = int(r, 1, 4) * 100 + int(r, 0, 8) * 10 + u, Cc = int(r, 1, 5) * 10 + (10 - u), B = int(r, 21, 89);
          return [
            num(`Tính nhanh: ${a} + ${b} + ${c} = ?`, a + b + c, `${a % 10} + ${c % 10} = 10 nên ghép ${a} với ${c}: (${a} + ${c}) + ${b} = ${a + c} + ${b} = ${a + b + c}.`),
            fourPairs(r),
            mc(r, `Số nào ghép với ${p} để được số tròn chục?`, String(q), others.map(String), `${p % 10} + ${q % 10} = 10, nên ${p} + ${q} = ${p + q} là số tròn chục.`),
            num(`Cần cộng thêm bao nhiêu vào ${x} để được ${target}?`, target - x, `Từ ${x} lên ${Math.ceil(x / 10) * 10 === x ? x : Math.ceil(x / 10) * 10} cần ${Math.ceil(x / 10) * 10 - x}, lên tiếp ${target} cần thêm ${target - Math.ceil(x / 10) * 10}. Tất cả là ${target - x}.`),
            num(`⭐ Tính nhanh: ${A} + ${B} + ${Cc} = ?`, A + B + Cc, `Ghép ${A} với ${Cc}: ${A} + ${Cc} = ${A + Cc}; ${A + Cc} + ${B} = ${A + B + Cc}.`, { star: true }),
            fourPairs(r),
          ];
        },
        open: 'Con tự nghĩ ra một phép cộng 4 số mà gom thành số tròn chục thì tính rất nhanh. Viết phép tính và cách gom.',
      },
      {
        id: 'tu-w2-2',
        week: 2,
        title: 'Bù số khi cộng',
        goal: 'Biến một số gần tròn chục (29, 38, 99…) thành số tròn chục bằng cách "mượn" của số kia.',
        minutes: 30,
        theory:
          '29 chỉ thiếu 1 là thành 30. Con **mượn 1** của số kia: 29 + 46 = 30 + 45.\n' +
          '38 thiếu 2 là thành 40: 38 + 27 = 40 + 25.\n' +
          'Số này thêm bao nhiêu thì số kia bớt đúng bấy nhiêu, **tổng không đổi**.',
        example: {
          problem: 'Tính nhanh: 99 + 57',
          solution: 'Mượn 1 của 57 cho 99: 99 + 57 = 100 + 56 = 156.',
        },
        items: (r) => {
          const a = endsWith(r, 9, 1, 6), b = int(r, 12, 99 - a);
          const c = endsWith(r, 8, 1, 6), d = int(r, 13, 99 - c);
          const e = endsWith(r, 8, 1, 5), f = int(r, 13, 99 - e);
          const g = int(r, 12, 88);
          const h = r() < 0.5 ? 198 : 297, add = h === 198 ? 2 : 3, k = int(r, 25, 99);
          const m = endsWith(r, 9, 2, 5), n = int(r, 14, 99 - m);
          return [
            num(`Tính nhanh: ${a} + ${b} = ?`, a + b, `Mượn 1 của ${b}: ${a} + ${b} = ${a + 1} + ${b - 1} = ${a + b}.`),
            num(`Tính nhanh: ${c} + ${d} = ?`, c + d, `Mượn 2 của ${d}: ${c} + ${d} = ${c + 2} + ${d - 2} = ${c + d}.`),
            num(`Để tính ${e} + ${f}, Tú mượn 2 của ${f} cho ${e}. Phép tính mới là ${e + 2} + ? `, f - 2, `${f} bớt 2 còn ${f - 2}. ${e + 2} + ${f - 2} = ${e + f}.`),
            num(`Tính nhanh: 99 + ${g} = ?`, 99 + g, `99 + ${g} = 100 + ${g - 1} = ${99 + g}.`),
            num(`⭐ Tính nhanh: ${h} + ${k} = ?`, h + k, `${h} thiếu ${add} nữa là ${h + add}: ${h} + ${k} = ${h + add} + ${k - add} = ${h + k}.`, { star: true }),
            mc(r, `Cách nào tính đúng ${m} + ${n}?`, `${m + 1} + ${n - 1}`, [`${m + 1} + ${n + 1}`, `${m + 1} + ${n}`, `${m - 1} + ${n - 1}`], `${m} thêm 1, thì ${n} phải bớt 1: ${m + 1} + ${n - 1} = ${m + n}.`),
          ];
        },
        open: 'Tính 59 + 37 bằng hai cách: mượn cho 59, rồi mượn cho 37. Cách nào nhanh hơn? Vì sao?',
      },
      {
        id: 'tu-w2-3',
        week: 2,
        title: 'Bù số khi trừ',
        goal: 'Trừ một số gần tròn chục: trừ số tròn chục rồi trả lại phần trừ thừa.',
        minutes: 30,
        theory:
          'Trừ 29 khó, trừ 30 dễ. Nếu con trừ 30 tức là **trừ thừa 1**, nên phải **cộng trả lại 1**.\n' +
          '73 − 29 = 73 − 30 + 1 = 43 + 1 = 44.\n' +
          'Trừ 38 thì trừ 40 rồi cộng lại 2. Trừ 99 thì trừ 100 rồi cộng lại 1.',
        example: {
          problem: 'Tính nhanh: 82 − 38',
          solution: '82 − 40 = 42, trừ thừa 2 nên cộng lại 2: 42 + 2 = 44.',
        },
        items: (r) => {
          const a = int(r, 52, 99), b = endsWith(r, 9, 1, Math.floor(a / 10) - 1);
          const c = int(r, 52, 99), d = endsWith(r, 8, 1, Math.floor(c / 10) - 1);
          const u = int(r, 7, 9), e = int(r, 60, 99), f = endsWith(r, u, 1, Math.floor(e / 10) - 1);
          const g = int(r, 130, 480);
          const h = int(r, 60, 99), k = endsWith(r, 9, 2, Math.floor(h / 10) - 1);
          const [p, q] = pair(r, 1, 2);
          const s = int(r, p + q + 10, 99);
          return [
            num(`Tính nhanh: ${a} − ${b} = ?`, a - b, `${a} − ${b + 1} = ${a - b - 1}, trừ thừa 1 nên cộng lại 1: ${a - b}.`),
            num(`Tính nhanh: ${c} − ${d} = ?`, c - d, `${c} − ${d + 2} = ${c - d - 2}, trừ thừa 2 nên cộng lại 2: ${c - d}.`),
            num(`Để tính ${e} − ${f}, Tú trừ đi ${f + 10 - u}. Sau đó Tú phải cộng thêm bao nhiêu?`, 10 - u, `${f + 10 - u} hơn ${f} là ${10 - u}, Tú đã trừ thừa ${10 - u} nên phải cộng lại ${10 - u}. Kết quả: ${e - f}.`),
            num(`⭐ Tính nhanh: ${g} − 99 = ?`, g - 99, `${g} − 100 = ${g - 100}, cộng lại 1: ${g - 99}.`, { star: true }),
            mc(r, `${h} − ${k} bằng phép tính nào?`, `${h} − ${k + 1} + 1`, [`${h} − ${k + 1} − 1`, `${h} − ${k - 1}`, `${h} + 1 − ${k - 1}`], `Trừ ${k + 1} là trừ thừa 1, nên cộng lại 1.`),
            num(`Tính nhanh: ${s} − ${p} − ${q} = ?`, s - p - q, `Trừ liền hai số bằng trừ tổng của chúng: ${p} + ${q} = ${p + q}, ${s} − ${p + q} = ${s - p - q}.`),
          ];
        },
        open: 'Bạn Nam nói: "73 − 29 thì con trừ 30 rồi TRỪ thêm 1". Bạn Nam đúng hay sai? Con giải thích cho bạn hiểu.',
      },
      {
        id: 'tu-w2-4',
        week: 2,
        title: 'Hai cách tính, chọn cách hay',
        goal: 'Phối hợp gom tròn chục và bù số; giải một phép tính bằng hai cách.',
        minutes: 35,
        theory:
          'Một phép tính có thể có **nhiều cách tính nhanh**. Trước khi tính, con nhìn hàng đơn vị của các số:\n' +
          '• Có cặp cộng lại bằng 10 → gom tròn chục.\n' +
          '• Có số tận cùng 8, 9 → bù cho tròn chục.\n' +
          '• Cộng rồi trừ cùng hàng đơn vị (+36 − 16) → gộp thành +20.',
        example: {
          problem: 'Tính nhanh: 47 + 36 − 16',
          solution: '36 − 16 = 20, nên 47 + 36 − 16 = 47 + 20 = 67.',
        },
        items: (r) => {
          const a = int(r, 21, 59), u = int(r, 1, 9), tb = int(r, 2, 4), b = tb * 10 + u, c = int(r, 1, tb - 1) * 10 + u;
          const T = r() < 0.5 ? 20 : 30, s0 = int(r, 3, T === 20 ? 6 : 10);
          const six = [s0, s0 + 1, s0 + 2, T - s0 - 2, T - s0 - 1, T - s0];
          const x = endsWith(r, int(r, 7, 9), 1, 5), y = int(r, x + 12, 99);
          const p = int(r, 61, 98), q = int(r, 13, p - 11);
          const m = endsWith(r, 9, 2, 5), n = int(r, 15, 99 - m);
          return [
            fourPairs(r),
            num(`Tính nhanh: ${a} + ${b} − ${c} = ?`, a + b - c, `${b} − ${c} = ${b - c}, nên ${a} + ${b} − ${c} = ${a} + ${b - c} = ${a + b - c}.`),
            num(`Tính nhanh: ${six.join(' + ')} = ?`, 3 * T, `Ghép số đầu với số cuối: ${six[0]} + ${six[5]} = ${T}, ${six[1]} + ${six[4]} = ${T}, ${six[2]} + ${six[3]} = ${T}. Ba cặp: ${3 * T}.`),
            num(`Tìm số còn thiếu: ${x} + ? = ${y}`, y - x, `? = ${y} − ${x} = ${y - x}. Kiểm tra: ${x} + ${y - x} = ${y}.`),
            num(`⭐ Tìm số còn thiếu: ${p} − ? = ${q}`, p - q, `Số bị trừ − số trừ = hiệu, nên số trừ = ${p} − ${q} = ${p - q}.`, { star: true }),
            open(`Tính ${m} + ${n} bằng HAI cách khác nhau. Viết cả hai cách.`, `Ví dụ: mượn bù ${m + 1} + ${n - 1} = ${m + n}; hoặc tách ${n} = ${n - (n % 10)} + ${n % 10}: ${m} + ${n - (n % 10)} = ${m + n - (n % 10)}, cộng tiếp ${n % 10} được ${m + n}.`),
          ];
        },
        open: 'Con thích cách tính nhanh nào nhất trong tuần này? Viết một ví dụ và giải thích vì sao cách đó hay.',
      },
    ],
  },
  {
    week: 3,
    title: 'Dãy số 2 tầng',
    lessons: [
      {
        id: 'tu-w3-1',
        week: 3,
        title: 'Dãy số cách đều',
        goal: 'Tìm khoảng cách giữa hai số liền nhau, từ đó tìm số tiếp theo, số còn thiếu, số thứ 10.',
        minutes: 30,
        theory:
          'Dãy **cách đều**: hai số liền nhau luôn hơn (hoặc kém) nhau cùng một số, gọi là **khoảng cách**.\n' +
          'Ví dụ 3, 7, 11, 15: khoảng cách là 4.\n' +
          'Số thứ 10 = số đầu + 9 lần khoảng cách (vì từ số 1 đến số 10 có 9 bước).',
        example: {
          problem: 'Dãy 5, 8, 11, 14, … Số thứ 10 là số nào?',
          solution: 'Khoảng cách là 3. Từ số thứ 1 đến số thứ 10 có 9 bước: 5 + 9 × 3 = 5 + 27 = 32.',
        },
        items: (r) => {
          const s = int(r, 1, 20), k = int(r, 2, 9);
          const t = int(r, 70, 99), j = int(r, 3, 9);
          const a = int(r, 2, 15), d = int(r, 3, 8);
          const b = int(r, 1, 9), e = int(r, 2, 5);
          const f = int(r, 1, 9), g = int(r, 2, 5), jj = int(r, 6, 10), member = f + (jj - 1) * g;
          const h = int(r, 1, 6), st = int(r, 2, 5), n = int(r, 8, 15), last = h + (n - 1) * st;
          return [
            num(`Số tiếp theo: ${seqText([0, 1, 2, 3, 4].map((i) => s + i * k))}, ?`, s + 5 * k, `Mỗi lần thêm ${k}: ${s + 4 * k} + ${k} = ${s + 5 * k}.`),
            num(`Số tiếp theo: ${seqText([0, 1, 2, 3, 4].map((i) => t - i * j))}, ?`, t - 5 * j, `Mỗi lần bớt ${j}: ${t - 4 * j} − ${j} = ${t - 5 * j}.`),
            num(`Số còn thiếu: ${seqText([a, a + d, '?', a + 3 * d, a + 4 * d, a + 5 * d])}`, a + 2 * d, `Khoảng cách ${d}: ${a + d} + ${d} = ${a + 2 * d}.`),
            num(`Dãy ${seqText([b, b + e, b + 2 * e])}, … Số thứ 10 là số nào?`, b + 9 * e, `Có 9 bước, mỗi bước ${e}: ${b} + 9 × ${e} = ${b + 9 * e}.`),
            mc(r, `Số nào có trong dãy ${seqText([f, f + g, f + 2 * g])}, …?`, String(member), [member + 1, member - 1, member + 2].filter((v) => (v - f) % g !== 0).map(String), `Các số trong dãy đều bằng ${f} cộng một số lần ${g}: ${member} = ${f} + ${jj - 1} × ${g}.`),
            num(`⭐ Dãy ${seqText([h, h + st, h + 2 * st])}, …, ${last} có bao nhiêu số?`, n, `Từ ${h} đến ${last} có ${last - h} : ${st} = ${n - 1} bước, nên có ${n - 1} + 1 = ${n} số.`, { star: true }),
          ];
        },
        open: 'Vì sao số thứ 10 lại cộng 9 lần khoảng cách mà không phải 10 lần? Con giải thích bằng lời hoặc vẽ hình.',
      },
      {
        id: 'tu-w3-2',
        week: 3,
        title: 'Dãy 2 tầng: khoảng cách thay đổi',
        goal: 'Viết dãy khoảng cách ở "tầng 2" để tìm ra quy luật ẩn.',
        minutes: 35,
        theory:
          'Có dãy mà khoảng cách **không** bằng nhau. Khi đó con viết các khoảng cách thành một dãy mới ở **tầng 2**.\n' +
          'Ví dụ 1, 2, 4, 7, 11: khoảng cách là 1, 2, 3, 4 → tầng 2 tăng thêm 1 mỗi lần.\n' +
          'Số tiếp theo: khoảng cách tiếp là 5, nên 11 + 5 = 16.',
        example: {
          problem: 'Số tiếp theo: 3, 5, 9, 15, 23, ?',
          solution: 'Khoảng cách: 2, 4, 6, 8 (tăng 2). Khoảng cách tiếp là 10: 23 + 10 = 33.',
        },
        items: (r) => {
          const two = (a0: number, d0: number, inc: number, n: number) => {
            const t = [a0];
            for (let i = 1; i < n; i++) t.push(t[i - 1] + d0 + (i - 1) * inc);
            return t;
          };
          const A = two(int(r, 1, 10), int(r, 1, 3), int(r, 1, 2), 7);
          const B = two(int(r, 1, 8), int(r, 2, 4), int(r, 1, 3), 7);
          const C = two(int(r, 1, 6), int(r, 1, 3), 2, 6);
          const top = int(r, 50, 70), d0 = int(r, 9, 11);
          const D = [top];
          for (let i = 1; i < 6; i++) D.push(D[i - 1] - (d0 - (i - 1)));
          const inc = int(r, 1, 3);
          const E = two(int(r, 2, 9), int(r, 1, 3), inc, 5);
          const s = int(r, 1, 3);
          const F = [s];
          for (let i = 1; i < 6; i++) F.push(F[i - 1] + 2 ** (i - 1));
          return [
            num(`Số tiếp theo: ${seqText(A.slice(0, 5))}, ?`, A[5], `Khoảng cách: ${A.slice(1, 5).map((v, i) => v - A[i]).join(', ')}. Khoảng cách tiếp là ${A[5] - A[4]}: ${A[4]} + ${A[5] - A[4]} = ${A[5]}.`),
            num(`Tìm số thứ 7 của dãy: ${seqText(B.slice(0, 5))}, …`, B[6], `Khoảng cách: ${B.slice(1).map((v, i) => v - B[i]).join(', ')}. Số thứ 6 là ${B[5]}, số thứ 7 là ${B[6]}.`),
            num(`Số còn thiếu: ${seqText([C[0], C[1], C[2], '?', C[4], C[5]])}`, C[3], `Khoảng cách tăng 2 mỗi lần: ${C.slice(1).map((v, i) => v - C[i]).join(', ')}. Số còn thiếu là ${C[3]}.`),
            num(`Số tiếp theo: ${seqText(D.slice(0, 5))}, ?`, D[5], `Khoảng cách giảm dần: ${D.slice(1).map((v, i) => D[i] - v).join(', ')}. ${D[4]} − ${D[4] - D[5]} = ${D[5]}.`),
            mc(r, `Dãy ${seqText(E)}: các khoảng cách thay đổi thế nào?`, `Mỗi lần tăng thêm ${inc}`, [1, 2, 3].filter((v) => v !== inc).map((v) => `Mỗi lần tăng thêm ${v}`).concat(['Luôn bằng nhau']), `Khoảng cách: ${E.slice(1).map((v, i) => v - E[i]).join(', ')}, mỗi lần tăng thêm ${inc}.`),
            num(`⭐ Số tiếp theo: ${seqText(F.slice(0, 5))}, ?`, F[5], `Khoảng cách: 1, 2, 4, 8 (gấp đôi mỗi lần). Khoảng cách tiếp là 16: ${F[4]} + 16 = ${F[5]}.`, { star: true }),
          ];
        },
        open: 'Con tự tạo một dãy 2 tầng: viết 6 số đầu và giải thích quy luật ở tầng 2.',
      },
      {
        id: 'tu-w3-3',
        week: 3,
        title: 'Dãy xen kẽ và dãy gấp lên',
        goal: 'Nhận ra hai dãy đan xen nhau, dãy gấp đôi, dãy "cộng hai số trước".',
        minutes: 35,
        theory:
          'Dãy **xen kẽ**: hai dãy đan vào nhau. 2, 10, 4, 20, 6, 30: các số ở vị trí lẻ là 2, 4, 6 (thêm 2); vị trí chẵn là 10, 20, 30 (thêm 10).\n' +
          'Dãy **gấp lên**: 3, 6, 12, 24 (mỗi số gấp đôi số trước).\n' +
          'Khi khoảng cách lộn xộn, hãy thử nhìn **cách một số**.',
        example: {
          problem: 'Số tiếp theo: 1, 50, 3, 45, 5, 40, ?',
          solution: 'Vị trí lẻ: 1, 3, 5 (thêm 2). Vị trí chẵn: 50, 45, 40 (bớt 5). Số thứ 7 ở vị trí lẻ: 5 + 2 = 7.',
        },
        items: (r) => {
          const a = int(r, 1, 9), p = int(r, 2, 4), b = int(r, 10, 20), q = int(r, 5, 10);
          const mix = (n: number) => Array.from({ length: n }, (_, i) => (i % 2 === 0 ? a + (i / 2) * p : b + ((i - 1) / 2) * q));
          const M = mix(9);
          const s = int(r, 1, 5), G = [0, 1, 2, 3, 4].map((i) => s * 2 ** i);
          const s2 = int(r, 1, 4), H = [0, 1, 2, 3, 4].map((i) => s2 * 2 ** i);
          const kind = int(r, 0, 2);
          const x = int(r, 2, 9), k = int(r, 3, 7);
          const ruleSeq = kind === 0 ? [0, 1, 2, 3, 4].map((i) => x + i * k) : kind === 1 ? [0, 1, 2, 3, 4].map((i) => x * 2 ** i) : [x, 40 + k, x + 2, 40 + 2 * k, x + 4];
          const rules = [`Thêm ${k} mỗi lần`, 'Gấp đôi mỗi lần', 'Hai dãy xen kẽ'];
          const f1 = int(r, 1, 3), f2 = int(r, 1, 3), Fb = [f1, f2];
          for (let i = 2; i < 8; i++) Fb.push(Fb[i - 1] + Fb[i - 2]);
          return [
            num(`Số tiếp theo: ${seqText(M.slice(0, 7))}, ?`, M[7], `Vị trí chẵn: ${[M[1], M[3], M[5]].join(', ')} (thêm ${q}). Số tiếp theo: ${M[5]} + ${q} = ${M[7]}.`),
            num(`Số thứ 9 của dãy: ${seqText(M.slice(0, 6))}, … là số nào?`, M[8], `Vị trí lẻ: ${[M[0], M[2], M[4]].join(', ')} (thêm ${p}). Số thứ 7 là ${M[6]}, số thứ 9 là ${M[8]}.`),
            num(`Số tiếp theo: ${seqText(G.slice(0, 4))}, ?`, G[4], `Mỗi số gấp đôi số trước: ${G[3]} × 2 = ${G[4]}.`),
            num(`Số còn thiếu: ${seqText([H[0], H[1], '?', H[3], H[4]])}`, H[2], `Gấp đôi mỗi lần: ${H[1]} × 2 = ${H[2]}, rồi ${H[2]} × 2 = ${H[3]}.`),
            mc(r, `Dãy ${seqText(ruleSeq)} theo quy luật nào?`, rules[kind], rules.filter((_, i) => i !== kind).concat(['Bớt 1 mỗi lần']), kind === 2 ? 'Vị trí lẻ và vị trí chẵn là hai dãy riêng.' : kind === 1 ? 'Mỗi số gấp đôi số đứng trước.' : `Mỗi số hơn số trước ${k}.`),
            num(`⭐ Mỗi số (từ số thứ 3) bằng tổng hai số đứng ngay trước nó: ${seqText(Fb.slice(0, 6))}, ? Số thứ 7 là?`, Fb[6], `${Fb[4]} + ${Fb[5]} = ${Fb[6]}.`, { star: true }),
          ];
        },
        open: 'Con tự tạo một dãy xen kẽ hai quy luật, viết 8 số đầu. Đố bố mẹ tìm số thứ 9.',
      },
      {
        id: 'tu-w3-4',
        week: 3,
        title: 'Thử thách dãy số',
        goal: 'Đếm số số hạng, tìm số thứ bao nhiêu, kiểm tra một số có thuộc dãy không.',
        minutes: 40,
        theory:
          'Đếm số số hạng của dãy cách đều: **(số cuối − số đầu) : khoảng cách + 1**.\n' +
          'Số thứ n: **số đầu + (n − 1) × khoảng cách**.\n' +
          'Một số thuộc dãy khi (số đó − số đầu) chia hết cho khoảng cách.',
        example: {
          problem: 'Dãy 3, 6, 9, …, 60 có bao nhiêu số?',
          solution: '(60 − 3) : 3 + 1 = 19 + 1 = 20 số. (Có thể kiểm tra: đây là các số 3 × 1 đến 3 × 20.)',
        },
        items: (r) => {
          const h = int(r, 1, 9), st = int(r, 2, 5), n = int(r, 10, 20), last = h + (n - 1) * st;
          const s = int(r, 2, 9), k = int(r, 2, 5), pos = int(r, 15, 25);
          const A = [int(r, 1, 5)];
          const d0 = int(r, 1, 3);
          for (let i = 1; i < 7; i++) A.push(A[i - 1] + d0 + 2 * (i - 1));
          const N = int(r, 12, 60);
          const f = int(r, 1, 6), g = int(r, 3, 5), cand = int(r, 30, 70), inSeq = cand >= f && (cand - f) % g === 0;
          return [
            num(`Dãy ${seqText([h, h + st, h + 2 * st])}, …, ${last} có bao nhiêu số?`, n, `(${last} − ${h}) : ${st} + 1 = ${n - 1} + 1 = ${n}.`),
            num(`Dãy ${seqText([s, s + k, s + 2 * k])}, … Số thứ ${pos} là số nào?`, s + (pos - 1) * k, `${s} + (${pos} − 1) × ${k} = ${s} + ${(pos - 1) * k} = ${s + (pos - 1) * k}.`),
            num(`Số tiếp theo: ${seqText(A.slice(0, 6))}, ?`, A[6], `Khoảng cách: ${A.slice(1).map((v, i) => v - A[i]).join(', ')} (tăng 2). ${A[5]} + ${A[6] - A[5]} = ${A[6]}.`),
            num(`⭐ Viết liền các số từ 1 đến ${N} (1 2 3 … ${N}) thì phải viết tất cả bao nhiêu chữ số?`, 9 + 2 * (N - 9), `Từ 1 đến 9: 9 số, mỗi số 1 chữ số → 9 chữ số. Từ 10 đến ${N}: ${N - 9} số, mỗi số 2 chữ số → ${2 * (N - 9)} chữ số. Tổng: ${9 + 2 * (N - 9)}.`, { star: true }),
            yesNo(`Số ${cand} có thuộc dãy ${seqText([f, f + g, f + 2 * g])}, … không?`, inSeq, `${cand} − ${f} = ${cand - f}; ${cand - f} ${inSeq ? 'chia hết' : 'không chia hết'} cho ${g}, nên ${cand} ${inSeq ? 'có' : 'không có'} trong dãy.`, ['Có', 'Không']),
          ];
        },
        open: 'Tự đặt một câu đố dãy số "2 tầng" thật khó cho chị Châu hoặc bố mẹ. Viết đề và đáp án.',
      },
    ],
  },
  {
    week: 4,
    title: 'Đếm hình có hệ thống',
    lessons: [
      {
        id: 'tu-w4-1',
        week: 4,
        title: 'Đếm đoạn thẳng',
        goal: 'Đếm theo thứ tự từ trái sang phải để không bỏ sót, không đếm trùng.',
        minutes: 30,
        theory:
          'Với các điểm A, B, C, D trên một đường thẳng, con đếm **theo điểm đầu**:\n' +
          '• Từ A: AB, AC, AD (3 đoạn)\n• Từ B: BC, BD (2 đoạn)\n• Từ C: CD (1 đoạn)\n' +
          'Tổng: 3 + 2 + 1 = 6 đoạn. Với n điểm: (n − 1) + (n − 2) + … + 1.',
        example: { problem: 'Có bao nhiêu đoạn thẳng?', solution: 'Từ A: 3, từ B: 2, từ C: 1. Tổng 3 + 2 + 1 = 6 đoạn thẳng.', figure: figPoints(4) },
        items: (r) => {
          const n1 = int(r, 3, 4), n2 = int(r, 5, 6), n3 = 7;
          const people = int(r, 4, 7), extra = int(r, 4, 6);
          const nm = ['Tú', 'Hà', 'Châu', 'An', 'Bình', 'Chi', 'Mai'];
          return [
            num('Có bao nhiêu đoạn thẳng trong hình?', C2(n1), `Đếm theo điểm đầu: ${Array.from({ length: n1 - 1 }, (_, i) => n1 - 1 - i).join(' + ')} = ${C2(n1)}.`, { figure: figPoints(n1) }),
            num('Có bao nhiêu đoạn thẳng trong hình?', C2(n2), `${Array.from({ length: n2 - 1 }, (_, i) => n2 - 1 - i).join(' + ')} = ${C2(n2)}.`, { figure: figPoints(n2) }),
            mc(r, 'Cách đếm nào giúp không bỏ sót đoạn thẳng?', 'Đếm hết các đoạn bắt đầu từ A, rồi từ B, rồi từ C…', ['Nhìn hình và đếm nhanh', 'Chỉ đếm các đoạn ngắn nhất', 'Đếm các điểm rồi nhân 2'], 'Đếm theo điểm đầu, mỗi đoạn chỉ được đếm đúng một lần.'),
            num(`${people} bạn ${nm.slice(0, people).join(', ')} gặp nhau, mỗi bạn bắt tay mỗi bạn khác đúng một lần. Có tất cả bao nhiêu cái bắt tay?`, C2(people), `Giống đếm đoạn thẳng: ${Array.from({ length: people - 1 }, (_, i) => people - 1 - i).join(' + ')} = ${C2(people)}.`),
            num(`Trên đường thẳng có ${extra} điểm. Vẽ thêm 1 điểm nữa trên đường thẳng đó thì có thêm bao nhiêu đoạn thẳng?`, extra, `Điểm mới nối được với cả ${extra} điểm cũ, nên có thêm ${extra} đoạn.`),
            num('⭐ Có bao nhiêu đoạn thẳng trong hình?', C2(n3), `6 + 5 + 4 + 3 + 2 + 1 = 21.`, { figure: figPoints(n3), star: true }),
          ];
        },
        open: 'Con thử tìm cách tính nhanh số đoạn thẳng khi có 10 điểm mà không cần vẽ. Giải thích cách của con.',
      },
      {
        id: 'tu-w4-2',
        week: 4,
        title: 'Đếm tam giác chung đỉnh',
        goal: 'Biến bài đếm tam giác thành bài đếm đoạn thẳng trên cạnh đáy.',
        minutes: 35,
        theory:
          'Khi các tam giác **chung một đỉnh** ở trên, mỗi tam giác ứng với **một đoạn thẳng trên cạnh đáy**.\n' +
          'Vậy số tam giác = số đoạn thẳng trên đáy.\n' +
          'Đáy có 4 điểm (2 đường kẻ thêm) → 3 + 2 + 1 = 6 tam giác.',
        example: { problem: 'Có bao nhiêu hình tam giác?', solution: 'Đáy có 4 điểm: 3 + 2 + 1 = 6 đoạn, nên có 6 tam giác.', figure: figFan(2) },
        items: (r) => {
          const k1 = int(r, 1, 2), k2 = 3, k4 = int(r, 4, 5);
          const small = int(r, 3, 6);
          const base = int(r, 4, 6);
          return [
            num('Có bao nhiêu hình tam giác?', C2(k1 + 2), `Đáy có ${k1 + 2} điểm, số đoạn trên đáy: ${C2(k1 + 2)}.`, { figure: figFan(k1) }),
            num('Có bao nhiêu hình tam giác?', C2(k2 + 2), 'Đáy có 5 điểm: 4 + 3 + 2 + 1 = 10 tam giác.', { figure: figFan(k2) }),
            num(`Một tam giác được chia bởi ${small - 1} đường kẻ từ đỉnh xuống đáy. Có bao nhiêu tam giác NHỎ (không bị chia nữa)?`, small, `${small - 1} đường kẻ chia đáy thành ${small} phần, mỗi phần là một tam giác nhỏ.`),
            mc(r, 'Vì sao đếm tam giác chung đỉnh lại giống đếm đoạn thẳng?', 'Mỗi tam giác ứng với đúng một đoạn trên cạnh đáy', ['Vì tam giác có 3 cạnh', 'Vì các đường kẻ dài bằng nhau', 'Vì đỉnh ở trên cùng'], 'Chọn hai điểm trên đáy là chọn được một tam giác (nối với đỉnh).'),
            num(`Đáy của tam giác có tất cả ${base} điểm (kể cả hai đầu), mỗi điểm đều nối với đỉnh. Có bao nhiêu tam giác?`, C2(base), `${Array.from({ length: base - 1 }, (_, i) => base - 1 - i).join(' + ')} = ${C2(base)}.`),
            num('⭐ Có bao nhiêu hình tam giác?', C2(k4 + 2), `Đáy có ${k4 + 2} điểm: ${Array.from({ length: k4 + 1 }, (_, i) => k4 + 1 - i).join(' + ')} = ${C2(k4 + 2)}.`, { figure: figFan(k4), star: true }),
          ];
        },
        open: 'Vẽ một tam giác có đúng 10 hình tam giác bên trong (tính cả hình lớn). Con kẻ mấy đường?',
      },
      {
        id: 'tu-w4-3',
        week: 4,
        title: 'Đếm hình chữ nhật và hình vuông',
        goal: 'Đếm hình chữ nhật trong băng giấy và trong lưới ô.',
        minutes: 35,
        theory:
          'Băng giấy chia bởi các đường dọc: mỗi hình chữ nhật ứng với **một đoạn trên cạnh dài** → đếm như đoạn thẳng.\n' +
          'Lưới ô: số hình chữ nhật = (số đoạn trên cạnh dọc) × (số đoạn trên cạnh ngang).\n' +
          'Đếm hình vuông: đếm theo **cỡ** 1×1, 2×2, 3×3…',
        example: { problem: 'Có bao nhiêu hình chữ nhật?', solution: 'Cạnh trên có 4 điểm: 3 + 2 + 1 = 6 hình chữ nhật.', figure: figGrid(1, 3) },
        items: (r) => {
          const c1 = int(r, 2, 3), c2 = int(r, 4, 5);
          const sq = int(r, 2, 3);
          return [
            num('Có bao nhiêu hình chữ nhật?', C2(c1 + 1), `Cạnh trên có ${c1 + 1} điểm: ${C2(c1 + 1)} hình chữ nhật.`, { figure: figGrid(1, c1) }),
            num('Có bao nhiêu hình chữ nhật?', C2(c2 + 1), `Cạnh trên có ${c2 + 1} điểm: ${Array.from({ length: c2 }, (_, i) => c2 - i).join(' + ')} = ${C2(c2 + 1)}.`, { figure: figGrid(1, c2) }),
            num('Có bao nhiêu hình chữ nhật (kể cả hình vuông)?', 9, 'Cạnh dọc có 3 đoạn, cạnh ngang có 3 đoạn: 3 × 3 = 9. (4 ô nhỏ + 2 hình đứng + 2 hình nằm + 1 hình lớn.)', { figure: figGrid(2, 2) }),
            num(`Có bao nhiêu hình VUÔNG trong lưới ${sq} × ${sq}?`, sq === 2 ? 5 : 14, sq === 2 ? 'Cỡ 1×1: 4, cỡ 2×2: 1. Tổng 5.' : 'Cỡ 1×1: 9, cỡ 2×2: 4, cỡ 3×3: 1. Tổng 14.', { figure: figGrid(sq, sq) }),
            mc(r, 'Đếm hình vuông trong lưới ô thế nào để không sót?', 'Đếm theo cỡ: 1×1, rồi 2×2, rồi 3×3…', ['Đếm các ô nhỏ', 'Đếm các đường kẻ', 'Đếm 4 góc'], 'Mỗi cỡ đếm riêng rồi cộng lại.'),
            num('⭐ Có bao nhiêu hình chữ nhật (kể cả hình vuông)?', 18, 'Cạnh dọc 3 đoạn, cạnh ngang 6 đoạn: 3 × 6 = 18.', { figure: figGrid(2, 3), star: true }),
          ];
        },
        open: 'Trong lưới 2 × 3, con đếm riêng các hình VUÔNG được bao nhiêu? Viết cách đếm theo cỡ.',
      },
      {
        id: 'tu-w4-4',
        week: 4,
        title: 'Tam giác lồng nhau',
        goal: 'Đếm theo từng "tầng" khi hình có thêm đường ngang.',
        minutes: 40,
        theory:
          'Khi tam giác có thêm **đường ngang**, các tam giác chung đỉnh xuất hiện ở **mỗi tầng**.\n' +
          'Mỗi tầng (đường ngang hoặc cạnh đáy) cho số tam giác bằng số đoạn trên đường đó.\n' +
          'Tổng = số tam giác một tầng × số tầng.',
        example: { problem: 'Có bao nhiêu hình tam giác?', solution: 'Mỗi tầng có 3 tam giác (đáy 3 điểm: 2 + 1). Có 2 tầng (đường ngang và cạnh đáy): 3 × 2 = 6.', figure: figFan(1, 1) },
        items: (r) => {
          const k = int(r, 2, 3);
          const k2 = int(r, 1, 2);
          return [
            num('Có bao nhiêu hình tam giác?', 2 * C2(k + 2), `Mỗi tầng: ${C2(k + 2)} tam giác. 2 tầng: ${2 * C2(k + 2)}.`, { figure: figFan(k, 1) }),
            num('Có bao nhiêu hình tam giác?', 3 * C2(k2 + 2), `Mỗi tầng: ${C2(k2 + 2)} tam giác. 3 tầng: ${3 * C2(k2 + 2)}.`, { figure: figFan(k2, 2) }),
            num('Hình bên có bao nhiêu hình TỨ GIÁC (hình có 4 cạnh) nằm giữa đường ngang và cạnh đáy?', C2(k + 2), `Mỗi tứ giác ứng với một đoạn trên đáy: ${C2(k + 2)}.`, { figure: figFan(k, 1) }),
            mc(r, 'Khi thêm một đường ngang nữa, số tam giác thay đổi thế nào?', 'Tăng thêm số tam giác của một tầng', ['Gấp đôi', 'Không đổi', 'Tăng thêm 1'], 'Mỗi đường ngang tạo thêm một tầng giống hệt.'),
            yesNo(`Bạn Bình đếm hình tam giác có ${k} đường từ đỉnh và 1 đường ngang được ${C2(k + 2) + 1} tam giác. Bạn Bình đếm đúng không?`, false, `Đúng phải là ${C2(k + 2)} × 2 = ${2 * C2(k + 2)} tam giác. Bạn Bình quên tầng trên.`),
            num('⭐ Có bao nhiêu hình tam giác?', 3 * C2(5), 'Mỗi tầng: 4 + 3 + 2 + 1 = 10 tam giác. 3 tầng: 30.', { figure: figFan(3, 2), star: true }),
          ];
        },
        open: 'Vẽ một hình có đúng 12 hình tam giác. Giải thích cách con đếm.',
      },
    ],
  },
  {
    week: 6,
    title: 'Đố vui Tết',
    lessons: [
      {
        id: 'tu-w6-1',
        week: 6,
        title: 'Lì xì đầu năm',
        goal: 'Cộng, trừ tiền lì xì (đơn vị nghìn đồng) và đổi tiền cho đúng.',
        minutes: 20,
        theory:
          'Tết đến, con được **lì xì**! Ta tính tiền theo **nghìn đồng** cho gọn: tờ 10 nghìn, tờ 20 nghìn, tờ 50 nghìn.\n' +
          'Đếm tiền: gom các tờ giống nhau trước, rồi cộng lại.\n' +
          'Tiêu bớt thì **trừ**, được thêm thì **cộng**.',
        example: {
          problem: 'Con được 2 tờ 20 nghìn và 1 tờ 50 nghìn. Con có tất cả bao nhiêu nghìn đồng?',
          solution: '2 tờ 20 nghìn: 20 + 20 = 40 nghìn. Thêm tờ 50 nghìn: 40 + 50 = 90 nghìn đồng.',
        },
        items: (r) => {
          const a = int(r, 1, 4), b = int(r, 1, 3);
          const X = int(r, 5, 10) * 10, Y = int(r, 12, X - 8);
          const T = int(r, 3, 7) * 10, p = int(r, 1, Math.floor((T - 10) / 20)), q = (T - 20 * p) / 10;
          const p2 = int(r, 8, 20), q2 = int(r, 3, 9);
          const t = int(r, 2, 5) * 10, y = int(r, 1, 3) * 10, x = int(r, 1, 3) * 10;
          const notes = [10, 20, 50];
          const s1 = pickOne(r, notes), s2 = pickOne(r, notes), s3 = pickOne(r, notes), real = s1 + s2 + s3;
          const claimed = r() < 0.5 ? real : real + 10;
          return [
            num(`Con được lì xì ${a} tờ 10 nghìn và ${b} tờ 20 nghìn. Con có tất cả bao nhiêu nghìn đồng?`, 10 * a + 20 * b, `${a} tờ 10 nghìn: ${rep(10, a)} = ${10 * a} nghìn. ${b} tờ 20 nghìn: ${rep(20, b)} = ${20 * b} nghìn. Tất cả: ${10 * a} + ${20 * b} = ${10 * a + 20 * b} nghìn.`, { unit: 'nghìn đồng' }),
            num(`Con có ${X} nghìn, mua một con gấu bông giá ${Y} nghìn. Con còn lại bao nhiêu nghìn?`, X - Y, `${X} − ${Y} = ${X - Y} nghìn.`, { unit: 'nghìn đồng' }),
            mc(r, `Cách nào đổi được đúng ${T} nghìn đồng?`, `${p} tờ 20 nghìn và ${q} tờ 10 nghìn`, [`${p + 1} tờ 20 nghìn và ${q} tờ 10 nghìn`, `${p} tờ 20 nghìn và ${q + 1} tờ 10 nghìn`, `${q} tờ 20 nghìn và ${p} tờ 10 nghìn`, `${p} tờ 20 nghìn và ${q + 2} tờ 10 nghìn`], `${p} tờ 20 nghìn là ${20 * p} nghìn, ${q} tờ 10 nghìn là ${10 * q} nghìn: ${20 * p} + ${10 * q} = ${T}.`),
            num(`Nhà Tú gói ${p2} cái bánh chưng, nhà bà gói nhiều hơn nhà Tú ${q2} cái. Cả hai nhà gói bao nhiêu cái bánh chưng?`, 2 * p2 + q2, `Nhà bà: ${p2} + ${q2} = ${p2 + q2} cái. Cả hai nhà: ${p2} + ${p2 + q2} = ${2 * p2 + q2} cái.`),
            num(`⭐ Tú được lì xì ${t} nghìn. Chị Hà được nhiều hơn Tú ${y} nghìn, chị Châu được nhiều hơn chị Hà ${x} nghìn. Ba chị em được tất cả bao nhiêu nghìn?`, 3 * t + 2 * y + x, `Chị Hà: ${t} + ${y} = ${t + y}. Chị Châu: ${t + y} + ${x} = ${t + y + x}. Cả ba: ${t} + ${t + y} + ${t + y + x} = ${3 * t + 2 * y + x} nghìn.`, { star: true, unit: 'nghìn đồng' }),
            yesNo(`Bạn Nam đếm: ${s1} nghìn + ${s2} nghìn + ${s3} nghìn = ${claimed} nghìn. Nam đếm đúng không?`, claimed === real, `${s1} + ${s2} + ${s3} = ${real}. ${claimed === real ? 'Nam đếm đúng.' : `Nam đếm thừa ${claimed - real} nghìn.`}`),
          ];
        },
        open: 'Nếu con có 100 nghìn tiền lì xì, con sẽ chia ra để làm gì? Viết các khoản và kiểm tra tổng có đúng 100 nghìn không.',
      },
      {
        id: 'tu-w6-2',
        week: 6,
        title: 'Mâm ngũ quả và hộp mứt',
        goal: 'Giải các câu đố nhẹ nhàng về quả, kẹo ngày Tết; đọc kỹ câu hỏi.',
        minutes: 20,
        theory:
          'Câu đố ngày Tết thường có **bẫy nhỏ**: con hãy đọc kỹ đề **hỏi gì**.\n' +
          'Hàng quả xếp lặp lại (cam, táo, chuối, cam, táo, chuối…) thì cứ **3 quả là một nhóm**.\n' +
          'Cộng nhiều số: nhớ mẹo **gom tròn chục** của tuần 2.',
        example: {
          problem: 'Hộp mứt có 17 cái kẹo dừa, 25 cái mứt gừng và 13 cái kẹo lạc. Có tất cả bao nhiêu cái?',
          solution: 'Gom 17 + 13 = 30, rồi 30 + 25 = 55 cái.',
        },
        items: (r) => {
          const [a, c] = pair(r, 1, 2), b = int(r, 5, 30);
          const n = int(r, 15, 30), k = int(r, 3, 9), m = int(r, 4, 12);
          const nq = int(r, 5, 9), kq = int(r, 2, 4);
          const fruits = ['cam', 'táo', 'chuối'], p = int(r, 7, 20), g = Math.floor((p - 1) / 3), pos = ((p - 1) % 3) + 1;
          const ch = int(r, 3, 8), d1 = int(r, 2, 4), d2 = int(r, 2, 5);
          const ripe = int(r, 20, 40), green = int(r, 5, ripe - 3);
          return [
            num(`Hộp mứt có ${a} cái kẹo dừa, ${b} cái mứt gừng và ${c} cái kẹo lạc. Có tất cả bao nhiêu cái?`, a + b + c, `Gom ${a} + ${c} = ${a + c}, rồi ${a + c} + ${b} = ${a + b + c} cái.`),
            num(`Đĩa có ${n} cái kẹo. Khách ăn hết ${k} cái, mẹ bày thêm ${m} cái. Đĩa có bao nhiêu cái kẹo?`, n - k + m, `${n} − ${k} = ${n - k}; ${n - k} + ${m} = ${n - k + m} cái.`),
            num(`Mâm có ${nq} quả quýt. Tú lấy ${kq} quả. Hỏi Tú có mấy quả quýt?`, kq, `Đề hỏi Tú có mấy quả, không hỏi mâm còn mấy quả. Tú lấy ${kq} quả nên Tú có ${kq} quả. (Mâm còn ${nq - kq} quả.)`),
            mc(r, `Bà xếp quả thành hàng: cam, táo, chuối, cam, táo, chuối, … Quả thứ ${p} là quả gì?`, `Quả ${fruits[pos - 1]}`, ['Quả cam', 'Quả táo', 'Quả chuối', 'Quả lê'], `Cứ 3 quả là một nhóm. ${g} nhóm đầu có ${3 * g} quả, quả thứ ${p} là quả thứ ${pos} của nhóm tiếp theo: quả ${fruits[pos - 1]}.`),
            num(`⭐ Mâm có chuối, táo và cam. Có ${ch} quả chuối. Táo nhiều hơn chuối ${d1} quả, cam nhiều hơn táo ${d2} quả. Mâm có tất cả bao nhiêu quả?`, 3 * ch + 2 * d1 + d2, `Táo: ${ch} + ${d1} = ${ch + d1}. Cam: ${ch + d1} + ${d2} = ${ch + d1 + d2}. Tất cả: ${ch} + ${ch + d1} + ${ch + d1 + d2} = ${3 * ch + 2 * d1 + d2} quả.`, { star: true }),
            num(`Cây quất có ${ripe} quả chín và ${green} quả xanh. Số quả xanh ít hơn số quả chín bao nhiêu quả?`, ripe - green, `${ripe} − ${green} = ${ripe - green} quả.`),
          ];
        },
        open: 'Con tự nghĩ một câu đố "có bẫy" về mâm ngũ quả để đố cả nhà. Viết câu đố và đáp án.',
      },
      {
        id: 'tu-w6-3',
        week: 6,
        title: 'Lịch và đồng hồ ngày Tết',
        goal: 'Đếm ngày trong tuần, đếm giờ đến giao thừa, đếm số ngày nghỉ.',
        minutes: 20,
        theory:
          'Một tuần có **7 ngày**: thứ Hai, thứ Ba, …, thứ Bảy, Chủ nhật. Sau đúng 7 ngày thì **lặp lại thứ cũ**.\n' +
          'Nghỉ **từ ngày 3 đến ngày 7** (tính cả hai ngày) là 7 − 3 + 1 = 5 ngày (giống đếm số số hạng ở tuần 3).\n' +
          'Giao thừa là lúc **12 giờ đêm** cuối năm.',
        example: {
          problem: 'Mùng 1 Tết là thứ Ba. Mùng 4 là thứ mấy?',
          solution: 'Đếm tiếp: mùng 2 thứ Tư, mùng 3 thứ Năm, mùng 4 thứ Sáu.',
        },
        items: (r) => {
          const h = int(r, 7, 11);
          const w = int(r, 0, 6), d = int(r, 3, 12), base = d >= 8 ? 8 : 1;
          const x = int(r, 1, 10), y = int(r, x + 3, x + 10);
          const k = int(r, 1, 6);
          const a = int(r, 1, 4), b = int(r, a + 3, a + 6);
          const d2 = pickOne(r, [8, 9, 10, 15, 22]), ok = (d2 - 1) % 7 === 0;
          return [
            num(`Bây giờ là ${h} giờ tối. Đến giao thừa (12 giờ đêm) còn mấy giờ nữa?`, 12 - h, `Từ ${h} giờ đến 12 giờ: 12 − ${h} = ${12 - h} giờ.`),
            mc(r, `Mùng 1 Tết là ${DAYS[w]}. Mùng ${d} là thứ mấy?`, DAYS[(w + d - 1) % 7], [DAYS[(w + d) % 7], DAYS[(w + d + 5) % 7], DAYS[(w + d + 1) % 7]], (d >= 8 ? `Sau đúng 7 ngày thì lặp lại thứ cũ: mùng 8 cũng là ${DAYS[w]}. ` : '') + `Từ mùng ${base} đếm thêm ${d - base} ngày: mùng ${d} là ${DAYS[(w + d - 1) % 7]}.`),
            num(`Bạn An được nghỉ từ ngày ${x} đến hết ngày ${y} (tính cả hai ngày). An được nghỉ mấy ngày?`, y - x + 1, `${y} − ${x} + 1 = ${y - x + 1} ngày (phải cộng 1 vì tính cả ngày ${x}).`),
            num(`2 tuần và ${k} ngày là bao nhiêu ngày?`, 14 + k, `2 tuần: 7 + 7 = 14 ngày. 14 + ${k} = ${14 + k} ngày.`),
            num(`⭐ Đồng hồ đánh chuông: 1 giờ đánh 1 tiếng, 2 giờ đánh 2 tiếng, … Từ ${a} giờ đến ${b} giờ (tính cả hai lần đó), đồng hồ đánh tất cả bao nhiêu tiếng?`, sumTo(b) - sumTo(a - 1), `${range(a, b).join(' + ')} = ${sumTo(b) - sumTo(a - 1)} tiếng.`, { star: true }),
            yesNo(`Mùng 1 Tết là ${DAYS[w]}. Bạn Bình nói: "Mùng ${d2} cũng là ${DAYS[w]}". Bình nói đúng không?`, ok, `Từ mùng 1 đến mùng ${d2} là ${d2 - 1} ngày. ` + (ok ? `${d2 - 1} ngày là đúng ${(d2 - 1) / 7} tuần nên vẫn là ${DAYS[w]}.` : `${d2 - 1} ngày không phải số tuần trọn vẹn, mùng ${d2} là ${DAYS[(w + d2 - 1) % 7]}.`)),
          ];
        },
        open: 'Con xem lịch năm nay: mùng 1 Tết là thứ mấy? Từ đó tính xem mùng 10 là thứ mấy, rồi giải thích cách con tính nhanh.',
      },
      {
        id: 'tu-w6-4',
        week: 6,
        title: 'Câu đố mẹo đầu xuân',
        goal: 'Giải các câu đố mẹo: cọc và khoảng, cắt dây, tuổi, xếp hàng.',
        minutes: 20,
        theory:
          '**Cọc và khoảng**: 5 cái cọc thẳng hàng thì có 4 khoảng ở giữa.\n' +
          '**Cắt dây**: cắt 1 lần được 2 đoạn, cắt 2 lần được 3 đoạn → số lần cắt = số đoạn − 1.\n' +
          '**Tuổi**: hai người cùng thêm 1 tuổi mỗi năm, nên **hơn kém nhau bao nhiêu tuổi thì mãi như vậy**.',
        example: {
          problem: 'Một hàng có 6 chậu hoa đào. Giữa hai chậu liền nhau đặt 1 chậu cúc. Có mấy chậu cúc?',
          solution: '6 chậu đào có 5 khoảng ở giữa, nên có 5 chậu cúc.',
        },
        items: (r) => {
          const n = int(r, 5, 12), m = int(r, 3, 9);
          const a = int(r, 6, 8), g = int(r, 1, 4), b = a + g;
          const hens = int(r, 2, 5);
          const k = int(r, 4, 7);
          const L = int(r, 3, 9), R = int(r, 3, 9);
          return [
            num(`Hàng rào có ${n} cái cọc thẳng hàng. Giữa hai cọc liền nhau treo 1 chiếc đèn lồng. Có bao nhiêu chiếc đèn lồng?`, n - 1, `${n} cọc có ${n - 1} khoảng ở giữa, mỗi khoảng 1 đèn: ${n - 1} chiếc.`),
            num(`Cắt một sợi ruy băng thành ${m} đoạn thì phải cắt mấy lần?`, m - 1, `Số lần cắt = số đoạn − 1 = ${m} − 1 = ${m - 1} lần.`),
            num(`Năm nay bạn Nam ${a} tuổi, anh trai của Nam ${b} tuổi. Khi Nam ${b} tuổi thì anh trai bao nhiêu tuổi?`, b + g, `Anh luôn hơn Nam ${b} − ${a} = ${g} tuổi. Khi Nam ${b} tuổi, anh ${b} + ${g} = ${b + g} tuổi.`),
            mc(r, `Một con gà đẻ 1 quả trứng mất 1 ngày. Hỏi ${hens} con gà đẻ ${hens} quả trứng mất mấy ngày?`, '1 ngày', [`${hens} ngày`, `${hens * hens} ngày`, `${hens + hens} ngày`], `Các con gà đẻ cùng lúc, mỗi con 1 quả trong 1 ngày, nên ${hens} con đẻ ${hens} quả cũng chỉ mất 1 ngày.`),
            num(`⭐ Tú xếp bánh chưng thành tháp: tầng trên cùng 1 cái, mỗi tầng bên dưới nhiều hơn tầng trên 1 cái. Tháp có ${k} tầng thì cần bao nhiêu cái bánh?`, sumTo(k), `${range(1, k).join(' + ')} = ${sumTo(k)} cái.`, { star: true }),
            num(`Chợ hoa có một hàng chậu quất. Chậu của bà đứng thứ ${L} tính từ trái sang và thứ ${R} tính từ phải sang. Hàng có bao nhiêu chậu?`, L + R - 1, `${L} + ${R} = ${L + R}, nhưng chậu của bà được đếm hai lần nên bớt 1: ${L + R - 1} chậu.`),
          ];
        },
        open: 'Con tự nghĩ một câu đố mẹo (giống câu cọc và đèn lồng, hoặc câu con gà) để đố bố mẹ. Viết đề và giải thích đáp án.',
      },
    ],
  },
  {
    week: 7,
    title: 'Bài toán 3 bước, sơ đồ đoạn thẳng',
    lessons: [
      {
        id: 'tu-w7-1',
        week: 7,
        title: 'Sơ đồ đoạn thẳng: nhiều hơn, ít hơn',
        goal: 'Vẽ sơ đồ đoạn thẳng cho bài nhiều hơn, ít hơn và đọc đúng "ai hơn ai".',
        minutes: 30,
        theory:
          'Bài toán **nhiều hơn / ít hơn** dễ hiểu hơn khi con vẽ **sơ đồ đoạn thẳng**: mỗi bạn một đoạn, ai nhiều hơn thì đoạn dài hơn.\n' +
          'Phần dài hơn chính là **phần hơn**.\n' +
          '"Nhiều hơn" → cộng thêm phần hơn; "ít hơn" → bớt đi phần hơn. Nhưng hãy đọc kỹ: **ai** nhiều hơn **ai**!',
        example: {
          problem: 'Tú có 25 viên bi, Hà nhiều hơn Tú 8 viên. Cả hai bạn có bao nhiêu viên bi?',
          solution: 'Đoạn của Hà = đoạn của Tú + 8. Hà có 25 + 8 = 33 viên. Cả hai: 25 + 33 = 58 viên.',
          figure: figTape([
            { label: 'Tú', parts: [25], texts: ['25'] },
            { label: 'Hà', parts: [25, 8], texts: ['25', '8'], right: '?' },
          ]),
        },
        items: (r) => {
          const [n1, n2] = who(r, 2);
          const a = int(r, 15, 40), d = int(r, 3, 12);
          const b = int(r, 30, 40), e = int(r, 2, 8);
          const c = int(r, 25, 50), f = int(r, 3, 12);
          const c2 = int(r, 15, 40), f2 = int(r, 3, 12);
          const x = int(r, 10, 30), g = int(r, 2, 10), S = 2 * x + g;
          const h = int(r, 20, 50), k = int(r, 4, 15);
          return [
            num(`${n1} có ${a} viên bi, ${n2} nhiều hơn ${n1} ${d} viên. ${n2} có bao nhiêu viên bi?`, a + d, `Đoạn của ${n2} dài hơn đoạn của ${n1} ${d} viên: ${a} + ${d} = ${a + d} viên.`),
            num(`Lớp 2A có ${b} bạn, lớp 2B ít hơn lớp 2A ${e} bạn. Cả hai lớp có bao nhiêu bạn?`, 2 * b - e, `Lớp 2B: ${b} − ${e} = ${b - e} bạn. Cả hai lớp: ${b} + ${b - e} = ${2 * b - e} bạn.`, {
              figure: figTape([
                { label: '2A', parts: [b], texts: [String(b)] },
                { label: '2B', parts: [b - e], texts: ['?'], right: `ít hơn ${e}` },
              ]),
            }),
            num(`${n2} có ${c} quyển truyện, ${n2} nhiều hơn ${n1} ${f} quyển. ${n1} có bao nhiêu quyển?`, c - f, `${n2} nhiều hơn nghĩa là ${n1} ÍT hơn ${f} quyển: ${c} − ${f} = ${c - f} quyển.`),
            mc(r, `${n1} có ${c2} cái kẹo, ${n1} ít hơn ${n2} ${f2} cái. Phép tính nào tìm số kẹo của ${n2}?`, `${c2} + ${f2}`, [`${c2} − ${f2}`, `${c2} + ${c2}`, `${f2} + ${f2}`], `${n1} ít hơn nghĩa là ${n2} NHIỀU hơn ${f2} cái: ${c2} + ${f2} = ${c2 + f2}.`),
            num(`⭐ Hai thùng có tất cả ${S} lít nước. Thùng thứ nhất nhiều hơn thùng thứ hai ${g} lít. Thùng thứ hai có bao nhiêu lít?`, x, `Bớt phần hơn ${g} lít thì hai thùng bằng nhau: ${S} − ${g} = ${2 * x}. Mỗi thùng một nửa: ${x} + ${x} = ${2 * x}. Thùng thứ hai có ${x} lít.`, {
              star: true,
              figure: figTape([
                { label: 'Thùng 1', parts: [x, g], texts: ['', String(g)] },
                { label: 'Thùng 2', parts: [x], texts: ['?'], right: `tổng ${S}` },
              ]),
            }),
            num(`Tổ Một trồng được ${h} cây, nhiều hơn tổ Hai ${k} cây. Cả hai tổ trồng được bao nhiêu cây?`, 2 * h - k, `Tổ Hai: ${h} − ${k} = ${h - k} cây. Cả hai tổ: ${h} + ${h - k} = ${2 * h - k} cây.`),
          ];
        },
        open: 'Con vẽ sơ đồ đoạn thẳng cho câu: "Mẹ hơn con 28 tuổi". Nếu con 7 tuổi thì mẹ bao nhiêu tuổi? Giải thích bằng hình vẽ của con.',
      },
      {
        id: 'tu-w7-2',
        week: 7,
        title: 'Bài toán hai bước',
        goal: 'Tìm cái chưa biết ở giữa (bước 1) rồi mới trả lời câu hỏi (bước 2).',
        minutes: 30,
        theory:
          'Bài toán **hai bước** cần hai phép tính. Con làm 3 việc:\n' +
          '• Đọc kỹ: đề cho gì, hỏi gì?\n' +
          '• Tìm **cái chưa biết ở giữa** (bước 1).\n' +
          '• Dùng kết quả bước 1 để trả lời câu hỏi (bước 2).',
        example: {
          problem: 'Trên xe buýt có 35 người. Đến bến, 12 người xuống và 8 người lên. Trên xe có bao nhiêu người?',
          solution: 'Bước 1: 35 − 12 = 23 người. Bước 2: 23 + 8 = 31 người.',
        },
        items: (r) => {
          const a = int(r, 25, 45), b = int(r, 5, 15), c = int(r, 3, 12);
          const e = int(r, 20, 30), u = int(r, 4, 10), g = int(r, 5, 10);
          const m = int(r, 6, 10) * 10, p = int(r, 10, 25), q = int(r, 10, m - p - 5);
          const t1 = int(r, 20, 40), dd = int(r, 3, 9);
          const x = int(r, 10, 40), a6 = int(r, 5, 30), b6 = int(r, 3, Math.min(30, x + a6)), c6 = x + a6 - b6;
          return [
            num(`Trên xe buýt có ${a} người. Đến bến, ${b} người xuống và ${c} người lên. Trên xe có bao nhiêu người?`, a - b + c, `Bước 1: ${a} − ${b} = ${a - b}. Bước 2: ${a - b} + ${c} = ${a - b + c} người.`),
            num(`Mẹ mua ${e} quả trứng, làm bánh hết ${u} quả, bà cho thêm ${g} quả. Mẹ có bao nhiêu quả trứng?`, e - u + g, `Bước 1: ${e} − ${u} = ${e - u}. Bước 2: ${e - u} + ${g} = ${e - u + g} quả.`),
            num(`Tú có ${m} nghìn, mua bút hết ${p} nghìn và vở hết ${q} nghìn. Tú còn bao nhiêu nghìn?`, m - p - q, `Cách 1: ${m} − ${p} = ${m - p}, ${m - p} − ${q} = ${m - p - q}. Cách 2: tiêu hết ${p} + ${q} = ${p + q}, còn ${m} − ${p + q} = ${m - p - q} nghìn.`),
            mc(r, `Cây thứ nhất có ${t1} quả, cây thứ hai ít hơn cây thứ nhất ${dd} quả. Cả hai cây có bao nhiêu quả? Bước 1 con tính gì?`, `Số quả cây thứ hai: ${t1} − ${dd}`, [`Số quả cây thứ hai: ${t1} + ${dd}`, `Số quả cả hai cây: ${t1} + ${dd}`, `Số quả cả hai cây: ${t1} − ${dd}`], `Chưa biết cây thứ hai có bao nhiêu quả, nên bước 1 tìm cây thứ hai: ${t1} − ${dd} = ${t1 - dd}.`),
            num(`Cây thứ nhất có ${t1} quả, cây thứ hai ít hơn cây thứ nhất ${dd} quả. Cả hai cây có bao nhiêu quả?`, 2 * t1 - dd, `Bước 1: cây thứ hai ${t1} − ${dd} = ${t1 - dd}. Bước 2: ${t1} + ${t1 - dd} = ${2 * t1 - dd} quả.`),
            num(`⭐ Tú nghĩ một số. Tú cộng số đó với ${a6} rồi trừ đi ${b6} thì được ${c6}. Tú đã nghĩ số nào?`, x, `Làm ngược lại: trước khi trừ ${b6} là ${c6} + ${b6} = ${c6 + b6}; trước khi cộng ${a6} là ${c6 + b6} − ${a6} = ${x}. Thử lại: ${x} + ${a6} − ${b6} = ${c6}.`, { star: true }),
          ];
        },
        open: 'Ở bài tiền của Tú, con thấy cách 1 hay cách 2 nhanh hơn? Con tự đặt một bài toán hai bước về đi chợ Tết và giải nó.',
      },
      {
        id: 'tu-w7-3',
        week: 7,
        title: 'Bài toán ba bước',
        goal: 'Giải bài toán ba bước bằng sơ đồ, rồi thử lại đáp án.',
        minutes: 35,
        theory:
          'Bài toán **ba bước** giống leo cầu thang 3 bậc: mỗi bậc tìm thêm một điều chưa biết.\n' +
          'Vẽ sơ đồ: mỗi bạn (mỗi thùng) một đoạn, ghi số đã biết và dấu **?** vào chỗ cần tìm.\n' +
          'Giải xong, con **thử lại** bằng cách đọc đề cùng đáp án của mình.',
        example: {
          problem: 'An có 20 viên bi, Bình nhiều hơn An 5 viên, Chi ít hơn Bình 3 viên. Cả ba bạn có bao nhiêu viên?',
          solution: 'Bước 1: Bình có 20 + 5 = 25 viên. Bước 2: Chi có 25 − 3 = 22 viên. Bước 3: cả ba có 20 + 25 + 22 = 67 viên.',
          figure: figTape([
            { label: 'An', parts: [20], texts: ['20'] },
            { label: 'Bình', parts: [20, 5], texts: ['', '5'] },
            { label: 'Chi', parts: [22], texts: [''], right: 'ít hơn Bình 3' },
          ]),
        },
        items: (r) => {
          const [n0, n1, n2] = who(r, 3);
          const a = int(r, 12, 25), d1 = int(r, 3, 9), d2 = int(r, 2, 8), B = a + d1, C = B - d2;
          const b = int(r, 10, 20), c = int(r, 2, 8), K = int(r, 2 * b + c + 5, 2 * b + c + 40);
          const a3 = int(r, 30, 60), d3 = int(r, 5, 15), e3 = int(r, 3, 20);
          const a4 = int(r, 12, 25), e4 = int(r, 3, 9), f4 = int(r, 2, 8), B4 = a4 + e4, C4 = B4 - f4, real4 = a4 + B4 + C4;
          const claim = r() < 0.5 ? real4 : a4 + 2 * B4;
          const a5 = int(r, 10, 25), d5 = int(r, 2, 9), t5 = int(r, 5, 30), S5 = 2 * a5 + d5 + t5;
          const m6 = int(r, 20, 50), b6 = int(r, 10, 30), c6 = int(r, 15, m6 + b6 - 5);
          return [
            num(`${n0} có ${a} viên bi, ${n1} nhiều hơn ${n0} ${d1} viên, ${n2} ít hơn ${n1} ${d2} viên. Cả ba bạn có bao nhiêu viên bi?`, a + B + C, `Bước 1: ${n1} có ${a} + ${d1} = ${B}. Bước 2: ${n2} có ${B} − ${d2} = ${C}. Bước 3: ${a} + ${B} + ${C} = ${a + B + C} viên.`),
            num(`Kho có ${K} bao gạo. Ngày thứ nhất chở đi ${b} bao, ngày thứ hai chở đi nhiều hơn ngày thứ nhất ${c} bao. Kho còn bao nhiêu bao gạo?`, K - 2 * b - c, `Bước 1: ngày thứ hai chở ${b} + ${c} = ${b + c} bao. Bước 2: hai ngày chở ${b} + ${b + c} = ${2 * b + c} bao. Bước 3: còn ${K} − ${2 * b + c} = ${K - 2 * b - c} bao.`),
            num(`Thùng thứ nhất có ${a3} lít dầu. Thùng thứ hai ít hơn thùng thứ nhất ${d3} lít. Thùng thứ ba nhiều hơn thùng thứ hai ${e3} lít. Thùng thứ ba có bao nhiêu lít?`, a3 - d3 + e3, `Thùng thứ hai: ${a3} − ${d3} = ${a3 - d3}. Thùng thứ ba: ${a3 - d3} + ${e3} = ${a3 - d3 + e3} lít.`),
            yesNo(`${n0} có ${a4} quả táo, ${n1} nhiều hơn ${n0} ${e4} quả, ${n2} ít hơn ${n1} ${f4} quả. Bạn Nam tính cả ba có ${claim} quả. Nam tính đúng không?`, claim === real4, `${n1}: ${a4} + ${e4} = ${B4}. ${n2}: ${B4} − ${f4} = ${C4}. Cả ba: ${a4} + ${B4} + ${C4} = ${real4}. ${claim === real4 ? 'Nam đúng.' : `Nam sai: Nam quên rằng ${n2} ít hơn ${n1} ${f4} quả.`}`),
            num(`⭐ Ba số có tổng là ${S5}. Số thứ nhất là ${a5}, số thứ hai hơn số thứ nhất ${d5}. Số thứ ba là bao nhiêu?`, t5, `Số thứ hai: ${a5} + ${d5} = ${a5 + d5}. Hai số đầu: ${a5} + ${a5 + d5} = ${2 * a5 + d5}. Số thứ ba: ${S5} − ${2 * a5 + d5} = ${t5}.`, { star: true }),
            num(`Tú có ${m6} nghìn. Bố cho thêm ${b6} nghìn. Tú mua sách hết ${c6} nghìn. Tú còn bao nhiêu nghìn?`, m6 + b6 - c6, `${m6} + ${b6} = ${m6 + b6}; ${m6 + b6} − ${c6} = ${m6 + b6 - c6} nghìn.`),
          ];
        },
        open: 'Con tự đặt một bài toán ba bước về ba chị em (Tú, chị Hà, chị Châu) và vẽ sơ đồ đoạn thẳng cho bài đó.',
      },
      {
        id: 'tu-w7-4',
        week: 7,
        title: 'Thử thách sơ đồ: tổng và hiệu',
        goal: 'Dùng sơ đồ tìm hai số khi biết tổng và hiệu; hiểu vì sao hiệu không đổi.',
        minutes: 40,
        theory:
          'Biết **tổng** và **hiệu** của hai số, con vẽ hai đoạn: đoạn lớn dài hơn đoạn bé đúng bằng hiệu.\n' +
          '• **Số bé** = (tổng − hiệu) : 2\n' +
          '• **Số lớn** = số bé + hiệu\n' +
          'Mẹo: thêm (hoặc bớt) **cùng một số** vào cả hai số thì hiệu **không đổi**.',
        example: {
          problem: 'Hai bạn có tất cả 30 cái kẹo, An nhiều hơn Bình 6 cái. Mỗi bạn có mấy cái?',
          solution: 'Bớt phần hơn: 30 − 6 = 24. Hai đoạn bằng nhau, mỗi đoạn 12 (12 + 12 = 24). Bình có 12 cái, An có 12 + 6 = 18 cái.',
          figure: figTape([
            { label: 'An', parts: [12, 6], texts: ['', '6'] },
            { label: 'Bình', parts: [12], texts: [''], right: 'tổng 30' },
          ]),
        },
        items: (r) => {
          const x = int(r, 8, 30), g = int(r, 2, 12), S = 2 * x + g;
          const B = int(r, 10, 30), k = int(r, 2, 8), A = B + 2 * k;
          const t = int(r, 5, 30);
          const d4 = int(r, 5, 30), k4 = int(r, 2, 15);
          const d5 = int(r, 5, 30), k5 = int(r, 2, 15);
          const x6 = int(r, 10, 30), g6 = int(r, 2, 10);
          return [
            num(`Hai số có tổng là ${S}, số lớn hơn số bé ${g}. Tìm số lớn.`, x + g, `Số bé: (${S} − ${g}) : 2 = ${2 * x} : 2 = ${x}. Số lớn: ${x} + ${g} = ${x + g}.`, {
              figure: figTape([
                { label: 'Số lớn', parts: [x, g], texts: ['', String(g)], right: '?' },
                { label: 'Số bé', parts: [x], texts: [''], right: `tổng ${S}` },
              ]),
            }),
            num(`⭐ An và Bình có tất cả ${A + B} viên bi. Nếu An cho Bình ${k} viên thì hai bạn có số bi bằng nhau. Lúc đầu An có bao nhiêu viên?`, A, `An bớt ${k} và Bình thêm ${k} thì bằng nhau, nên lúc đầu An hơn Bình ${k} + ${k} = ${2 * k} viên. Bình: (${A + B} − ${2 * k}) : 2 = ${B}. An: ${B} + ${2 * k} = ${A} viên.`, { star: true }),
            num(`⭐ Số kẹo của Hà gấp đôi số kẹo của Tú. Cả hai có ${3 * t} cái. Tú có bao nhiêu cái?`, t, `Tú 1 phần, Hà 2 phần bằng nhau, tất cả 3 phần. Mỗi phần là ${t} vì ${t} + ${t} + ${t} = ${3 * t}. Tú có ${t} cái.`, {
              star: true,
              figure: figTape([
                { label: 'Tú', parts: [t], texts: ['?'] },
                { label: 'Hà', parts: [t, t], texts: ['', ''], right: `tổng ${3 * t}` },
              ]),
            }),
            num(`Hiệu hai số là ${d4}. Nếu thêm ${k4} vào số lớn (số bé giữ nguyên) thì hiệu mới là bao nhiêu?`, d4 + k4, `Số lớn dài thêm ${k4}, phần hơn cũng dài thêm ${k4}: ${d4} + ${k4} = ${d4 + k4}.`),
            num(`Hiệu hai số là ${d5}. Nếu thêm ${k5} vào CẢ HAI số thì hiệu mới là bao nhiêu?`, d5, `Hai đoạn cùng dài thêm ${k5}, phần hơn giữ nguyên: hiệu vẫn là ${d5}.`),
            open(`Con vẽ sơ đồ đoạn thẳng cho bài: "Hai thùng có tất cả ${2 * x6 + g6} lít, thùng một nhiều hơn thùng hai ${g6} lít." rồi tìm số lít mỗi thùng.`, `Thùng hai: (${2 * x6 + g6} − ${g6}) : 2 = ${x6} lít. Thùng một: ${x6} + ${g6} = ${x6 + g6} lít. Thử lại: ${x6} + ${x6 + g6} = ${2 * x6 + g6}.`),
          ];
        },
        open: 'Bài tổng – hiệu còn có cách thứ hai: thêm phần hơn vào số bé để hai đoạn bằng số lớn. Con thử giải lại ví dụ bằng cách này và so sánh.',
      },
    ],
  },
  {
    week: 8,
    title: 'Nhân chia bảng 2, 5; chia đều',
    lessons: [
      {
        id: 'tu-w8-1',
        week: 8,
        title: 'Phép nhân: cộng nhiều số giống nhau',
        goal: 'Viết tổng các số giống nhau thành phép nhân và tính.',
        minutes: 30,
        theory:
          'Khi cộng **nhiều số giống nhau**, con viết gọn bằng **phép nhân**.\n' +
          '5 + 5 + 5 = 5 × 3 (số 5 được lấy 3 lần).\n' +
          '2 × 4 đọc là "hai nhân bốn": số 2 được lấy 4 lần, 2 + 2 + 2 + 2 = 8.',
        example: {
          problem: 'Mỗi đĩa có 5 cái bánh. 4 đĩa có bao nhiêu cái bánh?',
          solution: 'Số 5 được lấy 4 lần: 5 + 5 + 5 + 5 = 20, viết là 5 × 4 = 20 cái bánh.',
        },
        items: (r) => {
          const f = pickOne(r, [2, 5]), k = int(r, 3, 9);
          const k2 = int(r, 2, 10), k3 = int(r, 2, 10);
          const f4 = pickOne(r, [2, 5]), k4 = int(r, 3, 7);
          const c5 = int(r, 3, 6);
          const k6 = int(r, 2, 9);
          return [
            num(`Viết thành phép nhân rồi tính: ${rep(f, k)} = ?`, f * k, `Số ${f} được lấy ${k} lần: ${f} × ${k} = ${f * k}.`),
            num(`Mỗi đôi đũa có 2 chiếc. ${k2} đôi đũa có bao nhiêu chiếc?`, 2 * k2, `Số 2 được lấy ${k2} lần: 2 × ${k2} = ${2 * k2} chiếc.`),
            num(`Mỗi bàn tay có 5 ngón. ${k3} bàn tay có bao nhiêu ngón?`, 5 * k3, `Số 5 được lấy ${k3} lần: 5 × ${k3} = ${5 * k3} ngón.`),
            mc(r, `Phép nhân nào bằng ${rep(f4, k4)}?`, `${f4} × ${k4}`, [`${f4} × ${f4}`, `${f4} + ${k4}`, `${k4} × ${k4}`, `${f4} × ${k4 + 1}`], `Có ${k4} số ${f4}, nên viết là ${f4} × ${k4} = ${f4 * k4}.`),
            num(`Hình có 2 hàng, mỗi hàng ${c5} ô vuông. Có tất cả bao nhiêu ô vuông nhỏ?`, 2 * c5, `Số ${c5} được lấy 2 lần: ${c5} × 2 = ${c5} + ${c5} = ${2 * c5} ô.`, { figure: figGrid(2, c5) }),
            num(`⭐ Điền số: 5 × ${k6} + 5 = 5 × ?`, k6 + 1, `5 × ${k6} là ${k6} lần số 5, thêm một lần 5 nữa là ${k6 + 1} lần: 5 × ${k6 + 1} = ${5 * (k6 + 1)}.`, { star: true }),
          ];
        },
        open: 'Con tìm trong nhà 3 thứ có thể đếm bằng phép nhân (ví dụ: chân ghế, ngón tay). Viết phép nhân cho mỗi thứ.',
      },
      {
        id: 'tu-w8-2',
        week: 8,
        title: 'Bảng nhân 2 và bảng nhân 5',
        goal: 'Thuộc bảng nhân 2, bảng nhân 5 bằng cách đếm thêm và dùng mẹo.',
        minutes: 30,
        theory:
          '**Bảng nhân 2**: đếm thêm 2: 2, 4, 6, 8, 10, 12, 14, 16, 18, 20.\n' +
          '**Bảng nhân 5**: đếm thêm 5: 5, 10, 15, 20, 25, 30, 35, 40, 45, 50.\n' +
          'Mẹo: kết quả bảng 5 luôn tận cùng là **0 hoặc 5**. Đổi chỗ hai thừa số thì tích không đổi: 2 × 5 = 5 × 2.',
        example: {
          problem: 'Tính 5 × 7.',
          solution: 'Đếm thêm 5 bảy lần: 5, 10, 15, 20, 25, 30, 35. Vậy 5 × 7 = 35. (Hoặc: 5 × 6 = 30, thêm 5 là 35.)',
        },
        items: (r) => {
          const a = int(r, 2, 10), b = int(r, 2, 10), c = int(r, 2, 10);
          const x = int(r, 2, 10), y = int(r, 1, 4);
          const n = int(r, 6, 12);
          const p = int(r, 2, 9), q = int(r, 2, 9);
          return [
            num(`2 × ${a} = ?`, 2 * a, `Đếm thêm 2: ${range(1, a).map((i) => 2 * i).join(', ')}. Vậy 2 × ${a} = ${2 * a}.`),
            num(`5 × ${b} = ?`, 5 * b, `Đếm thêm 5: ${range(1, b).map((i) => 5 * i).join(', ')}. Vậy 5 × ${b} = ${5 * b}.`),
            num(`Tìm số còn thiếu: 5 × ? = ${5 * c}`, c, `Đếm thêm 5 đến ${5 * c}: ${range(1, c).map((i) => 5 * i).join(', ')} là ${c} lần. Vậy 5 × ${c} = ${5 * c}.`),
            cmp(`Điền dấu: 2 × ${x} … 5 × ${y}`, 2 * x, 5 * y, `2 × ${x} = ${2 * x}, 5 × ${y} = ${5 * y}.`),
            num(`Dãy 5, 10, 15, 20, … Số thứ ${n} là số nào?`, 5 * n, `Số thứ ${n} là 5 × ${n} = ${5 * n} (hoặc theo tuần 3: 5 + ${n - 1} lần 5 = ${5 * n}).`),
            num(`⭐ Có ${p} đôi đũa và ${q} bàn tay. Số chiếc đũa cộng với số ngón tay là bao nhiêu?`, 2 * p + 5 * q, `Đũa: 2 × ${p} = ${2 * p}. Ngón tay: 5 × ${q} = ${5 * q}. Tổng: ${2 * p} + ${5 * q} = ${2 * p + 5 * q}.`, { star: true }),
          ];
        },
        open: 'Vì sao kết quả bảng nhân 5 chỉ tận cùng là 0 hoặc 5? Con giải thích bằng cách đếm thêm 5.',
      },
      {
        id: 'tu-w8-3',
        week: 8,
        title: 'Chia đều',
        goal: 'Chia thành phần bằng nhau; hiểu phép chia là ngược của phép nhân.',
        minutes: 35,
        theory:
          '**Chia đều** là chia thành các phần **bằng nhau**. 10 cái kẹo chia đều cho 2 bạn: mỗi bạn 5 cái, viết 10 : 2 = 5.\n' +
          'Phép chia là **ngược** của phép nhân: vì 5 × 2 = 10 nên 10 : 2 = 5 và 10 : 5 = 2.\n' +
          'Có hai kiểu: chia cho **mấy bạn** (mỗi bạn mấy cái?) và chia **mỗi nhóm mấy cái** (được mấy nhóm?).',
        example: {
          problem: 'Có 15 bông hoa cắm đều vào 5 lọ. Mỗi lọ mấy bông?',
          solution: 'Vì 5 × 3 = 15 nên 15 : 5 = 3. Mỗi lọ có 3 bông.',
        },
        items: (r) => {
          const q1 = int(r, 2, 10), q2 = int(r, 2, 10), q3 = int(r, 2, 10), q4 = int(r, 3, 10), q5 = int(r, 2, 10);
          const m = int(r, 1, 5), N = 10 * m;
          return [
            num(`Có ${2 * q1} cái kẹo chia đều cho 2 bạn. Mỗi bạn được mấy cái?`, q1, `Vì 2 × ${q1} = ${2 * q1} nên ${2 * q1} : 2 = ${q1} cái.`),
            num(`Có ${5 * q2} bông hoa cắm đều vào 5 lọ. Mỗi lọ mấy bông?`, q2, `Vì 5 × ${q2} = ${5 * q2} nên ${5 * q2} : 5 = ${q2} bông.`),
            num(`Có ${5 * q3} cái bánh, xếp mỗi đĩa 5 cái. Xếp được mấy đĩa?`, q3, `Đếm thêm 5 đến ${5 * q3} được ${q3} lần, nên ${5 * q3} : 5 = ${q3} đĩa.`),
            num(`${2 * q4} chiếc giày là bao nhiêu đôi?`, q4, `Mỗi đôi 2 chiếc: ${2 * q4} : 2 = ${q4} đôi (vì 2 × ${q4} = ${2 * q4}).`),
            mc(r, 'Phép chia nào đúng?', `${5 * q5} : 5 = ${q5}`, [`${5 * q5} : 5 = ${q5 + 1}`, `${5 * q5} : 5 = ${q5 - 1}`, `${5 * q5} : 2 = ${q5}`], `Vì 5 × ${q5} = ${5 * q5} nên ${5 * q5} : 5 = ${q5}.`),
            num(`⭐ Có ${N} viên bi. Chia đều cho 2 bạn thì mỗi bạn được nhiều hơn so với chia đều cho 5 bạn là bao nhiêu viên?`, 3 * m, `Chia cho 2 bạn: ${N} : 2 = ${5 * m}. Chia cho 5 bạn: ${N} : 5 = ${2 * m}. Hơn nhau: ${5 * m} − ${2 * m} = ${3 * m} viên.`, { star: true }),
          ];
        },
        open: 'Con tự đặt hai bài toán chia với cùng số 20: một bài "chia cho mấy bạn", một bài "mỗi nhóm mấy cái". Hai bài khác nhau thế nào?',
      },
      {
        id: 'tu-w8-4',
        week: 8,
        title: 'Nhân, chia trong bài toán có lời',
        goal: 'Chọn đúng phép nhân hay phép chia, kết hợp với cộng trừ (hai bước).',
        minutes: 40,
        theory:
          'Trước khi tính, con tự hỏi: **gộp các nhóm bằng nhau** (→ nhân) hay **chia thành phần bằng nhau** (→ chia)?\n' +
          '• "Mỗi hộp 5 cái, 4 hộp" → 5 × 4.\n' +
          '• "20 cái chia đều vào 5 hộp" → 20 : 5.\n' +
          'Bài nhiều bước: tìm từng phần rồi cộng, trừ như tuần 7.',
        example: {
          problem: 'Mỗi hộp có 5 cái bút. Mẹ mua 4 hộp, cho bạn 3 cái. Mẹ còn bao nhiêu cái bút?',
          solution: 'Bước 1: 5 × 4 = 20 cái. Bước 2: 20 − 3 = 17 cái.',
        },
        items: (r) => {
          const a = int(r, 2, 9), b = int(r, 1, 5 * a - 1);
          const q = int(r, 3, 10);
          const a3 = int(r, 2, 9), b3 = int(r, 2, 9);
          const q4 = int(r, 2, 10), N4 = 5 * q4;
          const q5 = int(r, 2, 10), N5 = 5 * q5;
          const a6 = int(r, 3, 9), e6 = int(r, 1, 4);
          return [
            num(`Mỗi hộp có 5 cái bút. Có ${a} hộp, cho bạn ${b} cái. Còn lại bao nhiêu cái bút?`, 5 * a - b, `Bước 1: 5 × ${a} = ${5 * a} cái. Bước 2: ${5 * a} − ${b} = ${5 * a - b} cái.`),
            num(`Lớp có ${2 * q} bạn xếp thành từng đôi. Có bao nhiêu đôi?`, q, `Mỗi đôi 2 bạn: ${2 * q} : 2 = ${q} đôi.`),
            num(`Tú có ${a3} túi, mỗi túi 5 viên bi. Hà có ${b3} túi, mỗi túi 2 viên bi. Cả hai bạn có bao nhiêu viên bi?`, 5 * a3 + 2 * b3, `Tú: 5 × ${a3} = ${5 * a3}. Hà: 2 × ${b3} = ${2 * b3}. Cả hai: ${5 * a3} + ${2 * b3} = ${5 * a3 + 2 * b3} viên.`),
            num(`Có ${N4} quả cam chia đều vào 5 đĩa. Tú mang 1 đĩa sang biếu bà. Còn lại bao nhiêu quả?`, N4 - q4, `Mỗi đĩa: ${N4} : 5 = ${q4} quả. Còn lại: ${N4} − ${q4} = ${N4 - q4} quả.`),
            mc(r, 'Bài toán nào giải bằng phép chia?', `Có ${N5} cái kẹo chia đều cho 5 bạn. Mỗi bạn mấy cái?`, [`Mỗi bạn có 5 cái kẹo. ${q5} bạn có mấy cái?`, `Có ${N5} cái kẹo, ăn 5 cái. Còn mấy cái?`, `Có ${N5} cái kẹo, mua thêm 5 cái. Có mấy cái?`], `"Chia đều cho 5 bạn" là chia thành 5 phần bằng nhau: ${N5} : 5 = ${q5}.`),
            num(`⭐ Bố xếp ghế thành hàng, mỗi hàng 5 ghế. Bố xếp được ${a6} hàng và còn thừa ${e6} ghế. Có tất cả bao nhiêu ghế?`, 5 * a6 + e6, `${a6} hàng: 5 × ${a6} = ${5 * a6} ghế. Thêm ${e6} ghế thừa: ${5 * a6} + ${e6} = ${5 * a6 + e6} ghế.`, { star: true }),
          ];
        },
        open: 'Con tự đặt một bài toán có cả phép nhân và phép trừ về ngày Tết, rồi giải nó theo hai bước.',
      },
    ],
  },
  {
    week: 9,
    title: 'Logic: cân thăng bằng, điền ô',
    lessons: [
      {
        id: 'tu-w9-1',
        week: 9,
        title: 'Cân thăng bằng',
        goal: 'Hiểu cân thăng bằng nghĩa là hai bên bằng nhau; tìm vật chưa biết.',
        minutes: 30,
        theory:
          'Cân **thăng bằng** khi hai bên **nặng bằng nhau**.\n' +
          'Nếu bỏ ra (hoặc thêm vào) **cùng một thứ ở cả hai bên** thì cân vẫn thăng bằng.\n' +
          'Bên nào nặng hơn thì đĩa bên đó **chúc xuống**.',
        example: {
          problem: 'Bên trái: quả dưa và quả cân 2 kg. Bên phải: quả cân 5 kg. Cân thăng bằng. Quả dưa nặng mấy ki-lô-gam?',
          solution: 'Quả dưa + 2 = 5, nên quả dưa nặng 5 − 2 = 3 kg.',
          figure: figScale(['quả dưa', '2 kg'], ['5 kg']),
        },
        items: (r) => {
          const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 1, a + b - 1);
          const m = pickOne(r, [2, 5]), k = int(r, 2, 5);
          const w = int(r, 5, 20), c3 = int(r, 2, w - 1);
          const a4 = int(r, 2, 6), b4 = int(r, 1, 5), act = int(r, 0, 2), x4 = int(r, 1, 3);
          const acts = [`Lấy bớt quả cân ${b4} kg ở bên trái`, `Thêm quả cân ${x4} kg vào bên trái`, `Thêm quả cân ${x4} kg vào CẢ HAI bên`];
          const res = ['Bên phải chúc xuống', 'Bên trái chúc xuống', 'Vẫn thăng bằng'];
          const m5 = int(r, 2, 4), j = int(r, 1, 3);
          const k6 = pickOne(r, [2, 5]), q6 = int(r, 2, 9);
          return [
            num(`Cân thăng bằng: bên trái có quả cân ${a} kg và ${b} kg; bên phải có quả cân ${c} kg và một túi gạo. Túi gạo nặng mấy ki-lô-gam?`, a + b - c, `Bên trái: ${a} + ${b} = ${a + b} kg. Túi gạo + ${c} = ${a + b}, nên túi gạo = ${a + b} − ${c} = ${a + b - c} kg.`, { figure: figScale([`${a} kg`, `${b} kg`], [`${c} kg`, 'túi gạo']) }),
            num(`1 quả dưa nặng bằng ${m} quả táo. ${k} quả dưa nặng bằng mấy quả táo?`, m * k, `Mỗi quả dưa đổi thành ${m} quả táo: ${rep(m, k)} = ${m} × ${k} = ${m * k} quả táo.`),
            num(`Cân thăng bằng: bên trái có hộp bánh và quả cân ${c3} kg, bên phải có quả cân ${w} kg. Hộp bánh nặng mấy ki-lô-gam?`, w - c3, `Hộp bánh + ${c3} = ${w}, nên hộp bánh = ${w} − ${c3} = ${w - c3} kg.`, { figure: figScale(['hộp bánh', `${c3} kg`], [`${w} kg`]) }),
            mc(r, `Cân đang thăng bằng: bên trái có quả cân ${a4} kg và ${b4} kg, bên phải có quả cân ${a4 + b4} kg. ${acts[act]} thì cân thế nào?`, res[act], res, act === 0 ? `Bên trái nhẹ đi ${b4} kg, bên phải nặng hơn nên chúc xuống.` : act === 1 ? `Bên trái nặng thêm ${x4} kg nên chúc xuống.` : `Hai bên cùng thêm ${x4} kg nên vẫn bằng nhau.`, { fixed: res }),
            num(`⭐ 1 quả dưa nặng bằng ${m5} quả táo. Bên trái đặt 1 quả dưa và ${j} quả táo. Bên phải phải đặt mấy quả táo để cân thăng bằng?`, m5 + j, `Thay quả dưa bằng ${m5} quả táo: bên trái như có ${m5} + ${j} = ${m5 + j} quả táo. Bên phải cần ${m5 + j} quả táo.`, { star: true, figure: figScale(['quả dưa', rep('táo', j, ' ')], ['? quả táo']) }),
            num(`Cân thăng bằng: bên trái có ${k6} túi đường giống nhau, bên phải có quả cân ${k6 * q6} kg. Mỗi túi nặng mấy ki-lô-gam?`, q6, `${k6} túi nặng ${k6 * q6} kg, mỗi túi: ${k6 * q6} : ${k6} = ${q6} kg (vì ${k6} × ${q6} = ${k6 * q6}).`),
          ];
        },
        open: 'Con dùng một chiếc móc áo và hai túi nilon làm cân. Thử cân hai đồ vật trong nhà và kể lại: bên nào chúc xuống, vì sao?',
      },
      {
        id: 'tu-w9-2',
        week: 9,
        title: 'Thay thế trên cân',
        goal: 'Thay một vật bằng những vật nặng bằng nó; cộng các lần cân.',
        minutes: 35,
        theory:
          'Khi biết **một vật nặng bằng mấy vật khác**, con có thể **thay thế** trên cân.\n' +
          'Ví dụ: 1 con vịt = 2 con gà, 1 con gà = 2 con chim. Thay mỗi con gà bằng 2 con chim: 1 con vịt = 2 + 2 = 4 con chim.\n' +
          '**Cộng cả các lần cân** lại cũng là một cách hay!',
        example: {
          problem: 'Quả bưởi nặng bằng quả dưa và quả cam cộng lại. Quả dưa 2 kg, quả cam 1 kg. Hai quả bưởi nặng bao nhiêu?',
          solution: 'Một quả bưởi: 2 + 1 = 3 kg. Hai quả bưởi: 3 + 3 = 6 kg.',
        },
        items: (r) => {
          const m = int(r, 2, 3), n = pickOne(r, [2, 5]);
          const a = int(r, 2, 9), b = int(r, 1, 5);
          const x = int(r, 2, 20), d = int(r, 1, 6);
          const w = int(r, 1, 9), c = int(r, 1, 9);
          const [X, Y, Z] = shuffle(r, ['cam', 'táo', 'lê', 'đào']).slice(0, 3), heavy = r() < 0.5;
          const A = int(r, 2, 12), B = int(r, 2, 12), C = int(r, 2, 12), sum = A + B + C;
          return [
            num(`1 con vịt nặng bằng ${m} con gà, 1 con gà nặng bằng ${n} con chim. 1 con vịt nặng bằng mấy con chim?`, m * n, `Thay mỗi con gà bằng ${n} con chim: ${rep(n, m)} = ${m * n} con chim.`),
            num(`Quả bưởi nặng bằng quả dưa và quả cam cộng lại. Quả dưa ${a} kg, quả cam ${b} kg. Hai quả bưởi nặng bao nhiêu ki-lô-gam?`, 2 * (a + b), `Một quả bưởi: ${a} + ${b} = ${a + b} kg. Hai quả: ${a + b} + ${a + b} = ${2 * (a + b)} kg.`),
            num(`Hộp đỏ và hộp xanh nặng tất cả ${2 * x + d} kg. Hộp đỏ nặng hơn hộp xanh ${d} kg. Hộp đỏ nặng mấy ki-lô-gam?`, x + d, `Hộp xanh: (${2 * x + d} − ${d}) : 2 = ${x} kg. Hộp đỏ: ${x} + ${d} = ${x + d} kg.`),
            num(`Cân thăng bằng: bên trái có 2 hộp bánh giống nhau và quả cân ${c} kg, bên phải có quả cân ${2 * w + c} kg. Mỗi hộp bánh nặng mấy ki-lô-gam?`, w, `Bỏ ${c} kg ở cả hai bên: 2 hộp = ${2 * w + c} − ${c} = ${2 * w} kg. Mỗi hộp ${w} kg (vì ${w} + ${w} = ${2 * w}).`, { figure: figScale(['hộp bánh', 'hộp bánh', `${c} kg`], [`${2 * w + c} kg`]) }),
            mc(r, `Quả ${X} nặng hơn quả ${Y}, quả ${Y} nặng hơn quả ${Z}. Quả nào ${heavy ? 'nặng nhất' : 'nhẹ nhất'}?`, `Quả ${heavy ? X : Z}`, [`Quả ${X}`, `Quả ${Y}`, `Quả ${Z}`, 'Không biết được'], `Xếp từ nặng đến nhẹ: ${X}, ${Y}, ${Z}. Quả ${heavy ? `${X} nặng nhất` : `${Z} nhẹ nhất`}.`),
            num(`⭐ Ba hộp quà A, B, C. Hộp A và hộp B nặng ${A + B} kg; hộp B và hộp C nặng ${B + C} kg; hộp A và hộp C nặng ${A + C} kg. Cả ba hộp nặng bao nhiêu ki-lô-gam?`, sum, `Cộng ba lần cân: ${A + B} + ${B + C} + ${A + C} = ${2 * sum}. Mỗi hộp được cân 2 lần, nên đó là 2 lần cả ba hộp. Cả ba hộp: ${sum} kg (vì ${sum} + ${sum} = ${2 * sum}).`, { star: true }),
          ];
        },
        open: 'Ở câu ⭐, con thử tìm thêm cân nặng của từng hộp A, B, C. Giải thích cách con làm.',
      },
      {
        id: 'tu-w9-3',
        week: 9,
        title: 'Điền số vào ô trống',
        goal: 'Dùng phép tính ngược để tìm số trong ô; nhận ra hàng ô lặp lại.',
        minutes: 35,
        theory:
          'Ô trống là **số chưa biết**. Con dùng phép tính ngược:\n' +
          '• □ + 7 = 15 → □ = 15 − 7\n' +
          '• □ − 6 = 9 → □ = 9 + 6\n' +
          '• 20 − □ = 8 → □ = 20 − 8\n' +
          'Điền xong, con **thử lại** bằng cách thay số vào ô.',
        example: {
          problem: 'Điền số: 45 + □ = 30 + 27',
          solution: '30 + 27 = 57. 45 + □ = 57, nên □ = 57 − 45 = 12. Thử lại: 45 + 12 = 57.',
        },
        items: (r) => {
          const x = int(r, 3, 45);
          const a = int(r, 15, 45), bx = int(r, 3, 40), b = int(r, 10, a + bx - 5), c = a + bx - b;
          const a3 = int(r, 10, 50), b3 = int(r, 5, 40);
          const a4 = int(r, 3, 20), b4 = int(r, 3, 20), S4 = int(r, a4 + b4 + 3, a4 + b4 + 30), z4 = S4 - a4 - b4;
          const vals = [a4, b4, z4], k = int(r, 7, 12), ans = vals[(k - 1) % 3];
          const box6 = int(r, 5, 40), a6 = int(r, 10, 40), b6 = int(r, 1, a6 + box6 - 1), c6 = a6 + box6 - b6;
          return [
            num(`Điền số: □ + □ = ${2 * x} (hai ô là cùng một số)`, x, `Số đó cộng với chính nó được ${2 * x}: ${x} + ${x} = ${2 * x}. Vậy □ = ${x}.`),
            num(`Điền số: ${a} + □ = ${b} + ${c}`, bx, `${b} + ${c} = ${a + bx}. □ = ${a + bx} − ${a} = ${bx}. Thử lại: ${a} + ${bx} = ${a + bx}.`),
            num(`Điền số: □ − ${a3} = ${b3}`, a3 + b3, `□ = ${b3} + ${a3} = ${a3 + b3}. Thử lại: ${a3 + b3} − ${a3} = ${b3}.`),
            num(`Hàng ô: ${a4}, ${b4}, □, … Tổng 3 ô liền nhau nào cũng bằng ${S4}. Ô thứ 3 là số nào?`, z4, `${a4} + ${b4} = ${a4 + b4}; ô thứ 3 = ${S4} − ${a4 + b4} = ${z4}.`),
            num(`⭐ Hàng ô: ${a4}, ${b4}, ${z4}, … Tổng 3 ô liền nhau nào cũng bằng ${S4}. Ô thứ ${k} là số nào?`, ans, `Ô 1 + ô 2 + ô 3 = ${S4} và ô 2 + ô 3 + ô 4 = ${S4}, nên ô 4 = ô 1. Cứ 3 ô lại lặp lại: ${a4}, ${b4}, ${z4}, ${a4}, ${b4}, ${z4}, … Ô thứ ${k} là ${ans}.`, { star: true }),
            num(`Điền số: ${a6} + □ − ${b6} = ${c6}`, box6, `Làm ngược: ${c6} + ${b6} = ${a6 + box6}; □ = ${a6 + box6} − ${a6} = ${box6}.`),
          ];
        },
        open: 'Con tự tạo một hàng ô "tổng 3 ô liền nhau luôn bằng 20" có 9 ô, rồi đố bố mẹ tìm ô thứ 9.',
      },
      {
        id: 'tu-w9-4',
        week: 9,
        title: 'Hình thay số và tháp số',
        goal: 'Tìm số ứng với mỗi hình; giải tháp số xuôi và ngược.',
        minutes: 40,
        theory:
          'Mỗi **hình** (★, ●, ▲, ■) thay cho **một số**; cùng hình thì cùng số.\n' +
          'Tìm hình **dễ nhất trước** (dòng chỉ có một loại hình), rồi thay vào dòng tiếp theo.\n' +
          '**Tháp số**: mỗi ô bằng **tổng hai ô ngay bên dưới**.',
        example: {
          problem: '★ + ★ = 16, ★ + ● = 13. Tìm ●.',
          solution: '★ + ★ = 16 nên ★ = 8 (vì 8 + 8 = 16). 8 + ● = 13 nên ● = 13 − 8 = 5.',
        },
        items: (r) => {
          const s = int(r, 3, 20), c = int(r, 2, 30);
          const t = int(r, 2, 10), q = int(r, 2, 30);
          const x = int(r, 3, 25), d = int(r, 1, 15);
          const d4 = int(r, 2, 9), bigger = r() < 0.5;
          const a5 = int(r, 1, 15), b5 = int(r, 1, 15), c5 = int(r, 1, 15);
          const a6 = int(r, 1, 15), b6 = int(r, 1, 15), c6 = int(r, 1, 15), top6 = a6 + 2 * b6 + c6;
          return [
            num(`★ + ★ = ${2 * s}; ★ + ● = ${s + c}. ● = ?`, c, `★ = ${s} (vì ${s} + ${s} = ${2 * s}). ● = ${s + c} − ${s} = ${c}.`),
            num(`▲ + ▲ + ▲ + ▲ + ▲ = ${5 * t}; ▲ + ■ = ${t + q}. ■ = ?`, q, `5 lần ▲ là ${5 * t}, nên ▲ = ${5 * t} : 5 = ${t}. ■ = ${t + q} − ${t} = ${q}.`),
            num(`■ + ● = ${2 * x + d}; ■ − ● = ${d}. ■ = ?`, x + d, `Tổng ${2 * x + d}, hiệu ${d}: ● = (${2 * x + d} − ${d}) : 2 = ${x}, ■ = ${x} + ${d} = ${x + d}.`),
            yesNo(`Nếu ● + ${d4} = ■ thì ■ ${bigger ? 'lớn' : 'nhỏ'} hơn ● đúng ${d4}. Đúng hay sai?`, bigger, `● thêm ${d4} mới bằng ■, nên ■ lớn hơn ● đúng ${d4}.`),
            num(`Tháp số: mỗi ô bằng tổng hai ô ngay dưới. Hàng dưới cùng là ${a5}, ${b5}, ${c5}. Ô trên cùng là số nào?`, a5 + 2 * b5 + c5, `Hàng giữa: ${a5} + ${b5} = ${a5 + b5}, ${b5} + ${c5} = ${b5 + c5}. Ô trên cùng: ${a5 + b5} + ${b5 + c5} = ${a5 + 2 * b5 + c5}.`, { figure: figPyramid([['?'], ['', ''], [a5, b5, c5]]) }),
            num(`⭐ Tháp số: hàng dưới cùng là ${a6}, □, ${c6}; ô trên cùng là ${top6}. Ô trống ở giữa hàng dưới là số nào?`, b6, `Ô trên cùng = (${a6} + □) + (□ + ${c6}), ô giữa được cộng hai lần. □ + □ = ${top6} − ${a6} − ${c6} = ${2 * b6}, nên □ = ${b6}.`, { star: true, figure: figPyramid([[top6], ['', ''], [a6, '?', c6]]) }),
          ];
        },
        open: 'Con tự làm một tháp số 3 tầng, che đi 2 ô, rồi đố chị Hà điền. Viết đáp án ra mặt sau.',
      },
    ],
  },
  {
    week: 10,
    title: 'Tổ hợp: liệt kê mọi cách',
    lessons: [
      {
        id: 'tu-w10-1',
        week: 10,
        title: 'Áo và quần: ghép cặp',
        goal: 'Đếm số cách chọn một áo và một quần bằng cách liệt kê có thứ tự, rồi bằng phép nhân.',
        minutes: 30,
        theory:
          'Chọn **một áo và một quần**: với **mỗi** cái áo, con ghép được với **tất cả** các quần.\n' +
          '3 áo, 2 quần → mỗi áo 2 cách → 2 + 2 + 2 = 2 × 3 = 6 cách.\n' +
          'Liệt kê theo thứ tự (áo thứ nhất với từng quần, rồi áo thứ hai…) để **không sót, không trùng**.',
        example: {
          problem: 'Tú có 2 áo (đỏ, xanh) và 3 quần (đen, trắng, nâu). Có mấy cách chọn 1 áo và 1 quần?',
          solution: 'Áo đỏ: đen, trắng, nâu (3 cách). Áo xanh: đen, trắng, nâu (3 cách). Tất cả 3 + 3 = 6 cách.',
        },
        items: (r) => {
          const a = int(r, 2, 4), b = int(r, 2, 3);
          const a2 = int(r, 2, 4), b2 = int(r, 2, 4);
          const [s1, s2] = shuffle(r, ['đỏ', 'xanh', 'vàng', 'hồng']).slice(0, 2), [p1, p2] = shuffle(r, ['đen', 'trắng', 'nâu']).slice(0, 2);
          const all = [`(áo ${s1}, quần ${p1})`, `(áo ${s1}, quần ${p2})`, `(áo ${s2}, quần ${p1})`, `(áo ${s2}, quần ${p2})`];
          const miss = int(r, 0, 3), listed = all.filter((_, i) => i !== miss);
          const a4 = int(r, 2, 4), b4 = int(r, 2, 5);
          const a5 = int(r, 2, 3), b5 = int(r, 2, 3), c5 = int(r, 2, 3);
          const a6 = pickOne(r, [2, 5]), b6 = int(r, 2, 5);
          return [
            num(`Con có ${a} cái áo và ${b} cái quần. Có bao nhiêu cách chọn 1 áo và 1 quần?`, a * b, `Mỗi áo ghép được với ${b} quần: ${rep(b, a)} = ${a * b} cách.`),
            num(`Từ nhà đến chợ hoa có ${a2} con đường, từ chợ hoa đến nhà bà có ${b2} con đường. Có bao nhiêu cách đi từ nhà, qua chợ hoa, đến nhà bà?`, a2 * b2, `Mỗi đường đến chợ hoa đi tiếp được ${b2} đường: ${rep(b2, a2)} = ${a2 * b2} cách.`),
            mc(r, `Tú có áo ${s1}, áo ${s2} và quần ${p1}, quần ${p2}. Tú liệt kê: ${listed.join('; ')}. Tú còn thiếu cách nào?`, all[miss], listed, `Liệt kê theo áo: áo ${s1} đi với quần ${p1}, quần ${p2}; áo ${s2} đi với quần ${p1}, quần ${p2}. Cách còn thiếu là ${all[miss]}.`),
            num(`Có ${a4} áo và ${b4} quần. Mua thêm 1 áo nữa thì có thêm bao nhiêu cách chọn 1 áo và 1 quần?`, b4, `Áo mới ghép được với cả ${b4} quần, nên có thêm ${b4} cách (từ ${a4 * b4} lên ${(a4 + 1) * b4}).`),
            num(`⭐ Có ${a5} áo, ${b5} quần và ${c5} đôi giày. Có bao nhiêu cách chọn đủ 1 áo, 1 quần và 1 đôi giày?`, a5 * b5 * c5, `Áo và quần: ${a5} × ${b5} = ${a5 * b5} cách. Mỗi cách đó đi với ${c5} đôi giày: ${rep(a5 * b5, c5)} = ${a5 * b5 * c5} cách.`, { star: true }),
            num(`Hà có ${a6} cái áo. Số cách chọn 1 áo và 1 quần là ${a6 * b6}. Hà có mấy cái quần?`, b6, `Mỗi áo ghép với tất cả quần, nên ${a6} × số quần = ${a6 * b6}. Số quần = ${a6 * b6} : ${a6} = ${b6}.`),
          ];
        },
        open: 'Con kể ra hai cách đếm số cách chọn áo và quần: liệt kê từng cặp, và dùng phép nhân. Vì sao hai cách cho cùng kết quả?',
      },
      {
        id: 'tu-w10-2',
        week: 10,
        title: 'Lập số từ các chữ số',
        goal: 'Liệt kê đủ các số lập được, chú ý chữ số 0 và chữ số không lặp lại.',
        minutes: 35,
        theory:
          'Lập số có hai chữ số: chọn chữ số **hàng chục** trước, rồi chữ số **hàng đơn vị**.\n' +
          'Liệt kê theo hàng chục tăng dần để không sót.\n' +
          'Chú ý: chữ số **0 không đứng đầu**; đề nói "chữ số khác nhau" thì không được lặp lại.',
        example: {
          problem: 'Từ ba chữ số 1, 4, 7 lập được bao nhiêu số có hai chữ số khác nhau?',
          solution: 'Hàng chục 1: 14, 17. Hàng chục 4: 41, 47. Hàng chục 7: 71, 74. Tất cả 6 số.',
        },
        items: (r) => {
          const D = shuffle(r, range(1, 9)).slice(0, 4);
          const [x, y, z] = D.slice(0, 3).sort((m, n) => m - n);
          const [p, q] = D.slice(0, 2).sort((m, n) => m - n);
          const L1 = twoDigitNums([x, y, z], false), L2 = twoDigitNums([x, y, z], true), L3 = twoDigitNums([p, q, 0], false), L6 = twoDigitNums(D, false);
          return [
            num(`Từ ba chữ số ${x}, ${y}, ${z} lập được bao nhiêu số có hai chữ số KHÁC NHAU?`, L1.count, `${L1.text}. Tất cả ${L1.count} số.`),
            num(`Từ ba chữ số ${x}, ${y}, ${z} lập được bao nhiêu số có hai chữ số (được dùng một chữ số hai lần)?`, L2.count, `${L2.text}. Tất cả ${L2.count} số.`),
            num(`Từ ba chữ số ${p}, ${q}, 0 lập được bao nhiêu số có hai chữ số khác nhau?`, L3.count, `Chữ số 0 không đứng ở hàng chục. ${L3.text}. Tất cả ${L3.count} số.`),
            num(`Số lớn nhất có ba chữ số khác nhau lập từ ${x}, ${y}, ${z} là số nào?`, z * 100 + y * 10 + x, `Chữ số lớn nhất ${z} ở hàng trăm, tiếp theo ${y} ở hàng chục, ${x} ở hàng đơn vị: ${z * 100 + y * 10 + x}.`),
            num(`Số bé nhất có ba chữ số khác nhau lập từ ${p}, ${q}, 0 là số nào?`, p * 100 + q, `0 không đứng đầu, nên hàng trăm là chữ số bé nhất khác 0: ${p}. Hàng chục là 0, hàng đơn vị là ${q}: ${p * 100 + q}.`),
            num(`⭐ Từ bốn chữ số ${[...D].sort((m, n) => m - n).join(', ')} lập được bao nhiêu số có hai chữ số khác nhau?`, L6.count, `${L6.text}. Mỗi hàng chục có 3 số, 4 hàng chục: ${L6.count} số.`, { star: true }),
          ];
        },
        open: 'Từ ba chữ số 2, 5, 8 lập mọi số có ba chữ số khác nhau. Con liệt kê theo thứ tự để chắc chắn không sót và cho biết có bao nhiêu số.',
      },
      {
        id: 'tu-w10-3',
        week: 10,
        title: 'Chọn hai: không kể thứ tự',
        goal: 'Phân biệt "chọn hai" (không kể thứ tự) với "gửi cho nhau" (có thứ tự).',
        minutes: 35,
        theory:
          'Chọn **2 bạn trực nhật**: chọn An và Bình cũng là chọn Bình và An → **chỉ tính một lần**.\n' +
          'Đếm giống đếm đoạn thẳng (tuần 4): bạn đầu ghép với các bạn sau, bạn thứ hai ghép với các bạn sau nữa…\n' +
          'Nếu **thứ tự quan trọng** (An gửi thiệp cho Bình khác Bình gửi thiệp cho An) thì số cách **gấp đôi**.',
        example: {
          problem: 'Chọn 2 bạn trong 4 bạn An, Bình, Chi, Dũng. Có mấy cách?',
          solution: 'An–Bình, An–Chi, An–Dũng; Bình–Chi, Bình–Dũng; Chi–Dũng. 3 + 2 + 1 = 6 cách.',
        },
        items: (r) => {
          const n = int(r, 3, 6), ppl = who(r, n);
          const n2 = int(r, 4, 7), n3 = int(r, 4, 7), n5 = int(r, 3, 5);
          const [u, v] = who(r, 2);
          const notes = shuffle(r, [1, 2, 5, 10, 20, 50, 100]).slice(0, 4).sort((m, k) => m - k);
          const pairs: string[] = [], sums: number[] = [];
          for (let i = 0; i < 4; i++)
            for (let j = i + 1; j < 4; j++) {
              pairs.push(`${notes[i]} + ${notes[j]} = ${notes[i] + notes[j]}`);
              if (!sums.includes(notes[i] + notes[j])) sums.push(notes[i] + notes[j]);
            }
          const down = (k: number) => range(1, k - 1).reverse().join(' + ');
          return [
            num(`Cô giáo chọn 2 bạn trực nhật trong ${n} bạn: ${ppl.join(', ')}. Có mấy cách chọn?`, C2(n), `${ppl[0]} ghép với ${n - 1} bạn sau, bạn thứ hai ghép với ${n - 2} bạn sau…: ${down(n)} = ${C2(n)} cách.`),
            num(`Có ${n2} loại quả khác nhau. Chọn 2 loại để làm sinh tố. Có mấy cách chọn?`, C2(n2), `Giống đếm đoạn thẳng: ${down(n2)} = ${C2(n2)} cách.`),
            num(`${n3} đội bóng thi đấu, mỗi đội gặp mỗi đội khác đúng 1 trận. Có tất cả bao nhiêu trận?`, C2(n3), `Mỗi trận là một cặp đội: ${down(n3)} = ${C2(n3)} trận.`),
            mc(r, `Chọn 2 bạn trực nhật: chọn "${u} và ${v}" với chọn "${v} và ${u}" là…`, 'Một cách', ['Hai cách khác nhau'], `Cùng là hai bạn ${u}, ${v} trực nhật, nên chỉ là một cách.`, { fixed: ['Một cách', 'Hai cách khác nhau'] }),
            num(`${n5} bạn, mỗi bạn gửi một tấm thiệp chúc Tết cho mỗi bạn khác. Có tất cả bao nhiêu tấm thiệp?`, n5 * (n5 - 1), `Mỗi bạn gửi ${n5 - 1} tấm: ${rep(n5 - 1, n5)} = ${n5 * (n5 - 1)} tấm. Gấp đôi số cặp bạn (${C2(n5)}) vì hai bạn gửi cho nhau là 2 tấm.`),
            num(`⭐ Tú có 4 tờ tiền: ${notes.join(' nghìn, ')} nghìn (mỗi loại 1 tờ). Tú lấy ra 2 tờ. Có thể được bao nhiêu số tiền KHÁC NHAU?`, sums.length, `Có 3 + 2 + 1 = 6 cách lấy 2 tờ: ${pairs.join('; ')}. Các số tiền khác nhau: ${[...sums].sort((m, k) => m - k).join(', ')} → ${sums.length} số tiền.`, { star: true }),
          ];
        },
        open: 'Cả nhà con có bao nhiêu người? Nếu mỗi người bắt tay mỗi người khác một lần chúc Tết thì có bao nhiêu cái bắt tay? Con liệt kê ra để kiểm tra.',
      },
      {
        id: 'tu-w10-4',
        week: 10,
        title: 'Liệt kê có hệ thống',
        goal: 'Dùng thứ tự tăng dần để liệt kê đủ: tách số, đổi tiền, xếp hàng.',
        minutes: 40,
        theory:
          'Bài "có bao nhiêu cách" cần một **thứ tự liệt kê** rõ ràng: cho một số **tăng dần** 0, 1, 2… rồi tìm phần còn lại.\n' +
          'Ví dụ đổi 10 nghìn bằng tờ 5 nghìn và tờ 2 nghìn: 0 tờ 5 → 5 tờ 2; 1 tờ 5 → còn 5 nghìn, không đổi được bằng tờ 2; 2 tờ 5 → 0 tờ 2. Vậy có 2 cách.\n' +
          'Viết thành **bảng** giúp con không sót.',
        example: {
          problem: 'Tách 7 thành tổng hai số khác 0 (2 + 5 và 5 + 2 tính là một). Có mấy cách?',
          solution: '1 + 6, 2 + 5, 3 + 4. Có 3 cách (số thứ nhất tăng dần 1, 2, 3 và không lớn hơn số thứ hai).',
        },
        items: (r) => {
          const N = int(r, 6, 15), half = Math.floor(N / 2);
          const N2 = int(r, 10, 20), W2 = ways25(N2);
          const s = int(r, 2, 9);
          const [a, b, c] = who(r, 3);
          const orders = [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]].map((o) => o.join('–'));
          const N6 = int(r, 6, 10), W6 = ways125(N6);
          return [
            num(`Tách ${N} thành tổng hai số khác 0 (${1} + ${N - 1} và ${N - 1} + ${1} tính là một). Có mấy cách?`, half, `${range(1, half).map((i) => `${i} + ${N - i}`).join(', ')}. Có ${half} cách.`),
            num(`Có bao nhiêu cách đổi ${N2} nghìn bằng tờ 5 nghìn và tờ 2 nghìn (có thể chỉ dùng một loại)?`, W2.length, `Cho số tờ 5 nghìn tăng dần 0, 1, 2, …: ${W2.join('; ')}. Có ${W2.length} cách.`),
            num(`Có bao nhiêu số có hai chữ số mà tổng hai chữ số bằng ${s}?`, s, `Cho hàng chục tăng dần từ 1: ${range(1, s).map((t) => t * 10 + (s - t)).join(', ')}. Có ${s} số.`),
            mc(r, 'Muốn liệt kê mọi cách tách một số thành tổng hai số mà không sót, con nên làm gì?', 'Cho số thứ nhất tăng dần 1, 2, 3, … rồi tìm số thứ hai', ['Nghĩ ra cách nào viết cách đó', 'Chỉ viết các cách có số 5', 'Viết thật nhiều cách rồi đếm'], 'Đi theo thứ tự tăng dần thì không bỏ sót và không viết trùng.'),
            num(`Xếp ${a}, ${b}, ${c} đứng thành một hàng ngang để chụp ảnh Tết. Có bao nhiêu cách xếp?`, 6, `Chọn người đứng đầu (3 cách), mỗi cách còn 2 cách xếp hai bạn sau: ${orders.join('; ')}. Có 6 cách.`),
            num(`⭐ Có bao nhiêu cách đổi ${N6} nghìn bằng tờ 1 nghìn, tờ 2 nghìn và tờ 5 nghìn?`, W6.total, `${W6.rows.join('. ')}. Tất cả: ${W6.total} cách.`, { star: true }),
          ];
        },
        open: 'Con tự đặt một bài "có bao nhiêu cách" về tiền lì xì, rồi kẻ bảng để liệt kê đủ các cách.',
      },
    ],
  },
  {
    week: 11,
    title: 'Olympic: chẵn lẻ, que diêm',
    lessons: [
      {
        id: 'tu-w11-1',
        week: 11,
        title: 'Số chẵn, số lẻ',
        goal: 'Nhận biết số chẵn, số lẻ; biết tổng hai số chẵn lẻ ra sao mà không cần tính.',
        minutes: 30,
        theory:
          '**Số chẵn** có chữ số tận cùng 0, 2, 4, 6, 8 (chia đều cho 2 được). **Số lẻ** tận cùng 1, 3, 5, 7, 9.\n' +
          'Quy tắc: chẵn + chẵn = **chẵn**; lẻ + lẻ = **chẵn**; chẵn + lẻ = **lẻ**.\n' +
          'Mẹo: tổng nhiều số là số lẻ khi **số lượng số lẻ** trong đó là số lẻ.',
        example: {
          problem: '13 + 25 + 40 là số chẵn hay số lẻ?',
          solution: 'Có hai số lẻ (13 và 25): lẻ + lẻ = chẵn, cộng thêm 40 (chẵn) vẫn là chẵn. Thử lại: 13 + 25 + 40 = 78, chẵn.',
        },
        items: (r) => {
          const n = int(r, 10, 99);
          const a = int(r, 1, 20), b = int(r, a + 8, a + 30), fe = a % 2 === 0 ? a : a + 1, le = b % 2 === 0 ? b : b - 1, cnt = (le - fe) / 2 + 1;
          const t = int(r, 0, 2), xEven = t < 2, yEven = t === 0;
          const x = 2 * int(r, 3, 30) + (xEven ? 0 : 1), y = 2 * int(r, 3, 30) + (yEven ? 0 : 1);
          const pname = (e: boolean) => (e ? 'Số chẵn' : 'Số lẻ');
          const n4 = int(r, 20, 99), odd4 = (n4 - 1) % 2 === 1 ? n4 - 1 : n4 - 2;
          const three = [int(r, 10, 60), int(r, 10, 60), int(r, 10, 60)], odds = three.filter((v) => v % 2 === 1), s3 = three[0] + three[1] + three[2];
          const n6 = int(r, 5, 12), S6 = sumTo(n6), o6 = Math.ceil(n6 / 2);
          return [
            yesNo(`Số ${n} là số chẵn hay số lẻ?`, n % 2 === 0, `Chữ số tận cùng là ${n % 10}, nên ${n} là số ${n % 2 === 0 ? 'chẵn' : 'lẻ'}.`, ['Chẵn', 'Lẻ']),
            num(`Từ ${a} đến ${b} có bao nhiêu số chẵn?`, cnt, `Số chẵn đầu tiên là ${fe}, cuối cùng là ${le}, cách nhau 2. Có (${le} − ${fe}) : 2 + 1 = ${cnt} số (công thức tuần 3).`),
            mc(r, `${pname(xEven)} + ${pname(yEven).toLowerCase()} = ?`, pname(xEven === yEven), ['Số chẵn', 'Số lẻ'], `${xEven === yEven ? 'Hai số cùng chẵn hoặc cùng lẻ' : 'Một số chẵn, một số lẻ'} thì tổng là ${pname(xEven === yEven).toLowerCase()}. Ví dụ: ${x} + ${y} = ${x + y}.`, { fixed: ['Số chẵn', 'Số lẻ'] }),
            num(`Số lẻ lớn nhất bé hơn ${n4} là số nào?`, odd4, `Đếm lùi từ ${n4}: ${n4 - 1}${odd4 === n4 - 1 ? ' là số lẻ' : ` là số chẵn, ${n4 - 2} là số lẻ`}. Đáp số ${odd4}.`),
            yesNo(`Tổng ${three.join(' + ')} là số chẵn hay số lẻ? (Không cần tính hết!)`, s3 % 2 === 0, `${odds.length === 0 ? 'Không có số lẻ nào' : `Có ${odds.length} số lẻ (${odds.join(', ')})`}, ${odds.length % 2 === 0 ? 'số lượng số lẻ là số chẵn' : 'số lượng số lẻ là số lẻ'}, nên tổng là số ${s3 % 2 === 0 ? 'chẵn' : 'lẻ'}. Thử lại: ${s3}.`, ['Chẵn', 'Lẻ']),
            { ...yesNo(`⭐ Tổng 1 + 2 + 3 + … + ${n6} là số chẵn hay số lẻ?`, S6 % 2 === 0, `Từ 1 đến ${n6} có ${o6} số lẻ. ${o6} là số ${o6 % 2 === 0 ? 'chẵn' : 'lẻ'} nên tổng là số ${S6 % 2 === 0 ? 'chẵn' : 'lẻ'}. Thử lại: tổng bằng ${S6}.`, ['Chẵn', 'Lẻ']), star: true },
          ];
        },
        open: 'Vì sao lẻ + lẻ lại ra số chẵn? Con giải thích bằng cách xếp các viên bi thành từng đôi.',
      },
      {
        id: 'tu-w11-2',
        week: 11,
        title: 'Đố vui chẵn lẻ',
        goal: 'Dùng chẵn lẻ để giải câu đố mà không cần tính hết.',
        minutes: 35,
        theory:
          'Chẵn lẻ giúp giải nhiều câu đố **không cần tính hết**:\n' +
          '• Bấm công tắc **2 lần** thì đèn trở lại như cũ → chỉ cần xem số lần bấm là chẵn hay lẻ.\n' +
          '• Ghép đôi: số đồ vật là số lẻ thì luôn **thừa 1**.\n' +
          '• Đổi một dấu + thành dấu − thì kết quả bớt đi **hai lần** số đó (một số chẵn) → kết quả **không đổi chẵn lẻ**.',
        example: {
          problem: 'Đèn đang tắt. Tú bấm công tắc 9 lần. Đèn bật hay tắt?',
          solution: 'Cứ 2 lần bấm đèn lại như cũ. 9 = 8 + 1: sau 8 lần đèn vẫn tắt, lần thứ 9 đèn bật.',
        },
        items: (r) => {
          const n = int(r, 11, 39);
          const N = int(r, 10, 40);
          const startOn = r() < 0.5, p = int(r, 5, 20), endOn = p % 2 === 1 ? !startOn : startOn;
          const g = int(r, 4, 12);
          const m = int(r, 4, 10), S = sumTo(m), can = S % 2 === 0;
          const oddTarget = r() < 0.5, T = oddTarget ? 9 + 2 * int(r, 0, 6) : 10 + 2 * int(r, 0, 5);
          const BALLS = [1, 3, 5, 7, 9];
          let ex = '';
          for (let i = 0; i < 5 && !ex; i++)
            for (let j = i + 1; j < 5 && !ex; j++)
              for (let k = j + 1; k < 5 && !ex; k++) if (BALLS[i] + BALLS[j] + BALLS[k] === T) ex = `${BALLS[i]} + ${BALLS[j]} + ${BALLS[k]} = ${T}`;
          return [
            num(`Có ${n} chiếc tất. Ghép thành từng đôi thì thừa mấy chiếc?`, n % 2, `${n} là số ${n % 2 === 0 ? 'chẵn, ghép vừa hết, thừa 0 chiếc' : `lẻ, ghép được ${(n - 1) / 2} đôi và thừa 1 chiếc`}.`),
            yesNo(`Có ${N} cái kẹo. Có chia đều cho 2 bạn mà không thừa cái nào được không?`, N % 2 === 0, `${N} là số ${N % 2 === 0 ? `chẵn: mỗi bạn ${N / 2} cái` : 'lẻ nên luôn thừa 1 cái'}.`, ['Được', 'Không được']),
            mc(r, `Đèn đang ${startOn ? 'bật' : 'tắt'}. Tú bấm công tắc ${p} lần. Bây giờ đèn bật hay tắt?`, endOn ? 'Bật' : 'Tắt', ['Bật', 'Tắt'], `${p} là số ${p % 2 === 0 ? 'chẵn: cứ 2 lần bấm đèn lại như cũ, nên đèn vẫn' : 'lẻ: sau một số chẵn lần đèn như cũ, lần cuối đổi trạng thái, nên đèn'} ${endOn ? 'bật' : 'tắt'}.`, { fixed: ['Bật', 'Tắt'] }),
            num(`Các bạn xếp hàng xen kẽ: trai, gái, trai, gái, … Hàng bắt đầu và kết thúc bằng bạn trai. Có ${g} bạn gái. Có bao nhiêu bạn trai?`, g + 1, `Mỗi bạn gái đứng sau một bạn trai, cuối hàng còn thêm 1 bạn trai: ${g} + 1 = ${g + 1} bạn trai.`),
            { ...yesNo(`⭐ Viết dãy ${range(1, m).join(' ')} rồi điền dấu + hoặc − vào giữa các số. Kết quả có thể bằng 0 không?`, can, can ? `Tổng 1 + 2 + … + ${m} = ${S} là số chẵn, và có thể được 0, ví dụ: ${zeroSigns(m)} = 0.` : `Tổng 1 + 2 + … + ${m} = ${S} là số lẻ. Đổi dấu + thành − chỉ bớt đi một số chẵn, nên kết quả luôn là số lẻ, không thể bằng 0.`, ['Có thể', 'Không thể']), star: true },
            yesNo(`Túi có 5 viên bi ghi số 1, 3, 5, 7, 9. Lấy ra 3 viên khác nhau. Tổng 3 số trên bi có thể bằng ${T} không?`, oddTarget, oddTarget ? `Có thể, ví dụ: ${ex}.` : `Ba số lẻ cộng lại: lẻ + lẻ = chẵn, chẵn + lẻ = lẻ, nên tổng luôn là số lẻ. ${T} là số chẵn nên không thể.`, ['Có thể', 'Không thể']),
          ];
        },
        open: 'Con tự nghĩ một câu đố "bấm công tắc" hoặc "ghép đôi" để đố bố mẹ, và giải thích đáp án bằng chẵn lẻ.',
      },
      {
        id: 'tu-w11-3',
        week: 11,
        title: 'Que diêm: xếp hình',
        goal: 'Đếm que diêm khi các hình dùng chung cạnh; tìm quy luật cho hình thứ k.',
        minutes: 30,
        theory:
          'Xếp **ô vuông thành hàng**: ô đầu cần 4 que, mỗi ô sau chỉ cần **thêm 3 que** (dùng chung 1 que với ô trước).\n' +
          'Xếp **tam giác thành hàng** (úp, ngửa xen kẽ): tam giác đầu 3 que, mỗi tam giác sau thêm 2 que.\n' +
          'Đếm **phần dùng chung** là chìa khóa!',
        example: {
          problem: 'Xếp 4 ô vuông thành một hàng cần bao nhiêu que diêm?',
          solution: 'Ô đầu 4 que, 3 ô sau mỗi ô thêm 3 que: 4 + 3 + 3 + 3 = 13 que.',
          figure: figSquares(4),
        },
        items: (r) => {
          const k = int(r, 2, 4), k2 = int(r, 2, 4), k3 = int(r, 5, 10), k4 = int(r, 4, 12), k5 = int(r, 2, 4), k6 = int(r, 3, 8);
          return [
            num('Hình bên dùng bao nhiêu que diêm?', 3 * k + 1, `Ô đầu 4 que, ${k - 1} ô sau mỗi ô thêm 3 que: 4 + ${rep(3, k - 1)} = ${3 * k + 1} que.`, { figure: figSquares(k) }),
            num('Hình bên dùng bao nhiêu que diêm?', 2 * k2 + 1, `Tam giác đầu 3 que, ${k2 - 1} tam giác sau mỗi tam giác thêm 2 que: 3 + ${rep(2, k2 - 1)} = ${2 * k2 + 1} que.`, { figure: figTriangles(k2) }),
            num(`Xếp ${k3} ô vuông thành một hàng cần bao nhiêu que diêm?`, 3 * k3 + 1, `1 que đầu tiên, rồi mỗi ô thêm 3 que: ${k3} lần 3 que là ${3 * k3}, cộng 1: ${3 * k3 + 1} que.`),
            num(`Có ${3 * k4 + 1} que diêm, xếp các ô vuông thành một hàng (dùng hết que). Được bao nhiêu ô?`, k4, `Bỏ ra 1 que đầu tiên, còn ${3 * k4} que, mỗi ô thêm 3 que: ${3 * k4} là ${k4} lần 3, nên được ${k4} ô.`),
            num(`⭐ Xếp 2 hàng, mỗi hàng ${k5} ô vuông (như hình) cần bao nhiêu que diêm?`, 5 * k5 + 2, `Que nằm ngang: 3 hàng que, mỗi hàng ${k5} que: ${3 * k5}. Que đứng: ${k5 + 1} cột, mỗi cột 2 que: ${2 * (k5 + 1)}. Tổng: ${3 * k5} + ${2 * (k5 + 1)} = ${5 * k5 + 2} que.`, { star: true, figure: figGrid(2, k5) }),
            num(`Xếp ${k6} tam giác RỜI nhau (mỗi tam giác 3 que) thì tốn hơn xếp ${k6} tam giác LIỀN thành một hàng bao nhiêu que?`, k6 - 1, `Rời nhau: ${k6} lần 3 que = ${3 * k6} que. Liền nhau: 3 + ${k6 - 1} lần 2 que = ${2 * k6 + 1} que. Tốn hơn: ${3 * k6} − ${2 * k6 + 1} = ${k6 - 1} que.`),
          ];
        },
        open: 'Con lấy que tăm xếp thử 5 ô vuông thành hàng và đếm que. Sau đó tìm cách tính nhanh số que cho 20 ô mà không cần xếp.',
      },
      {
        id: 'tu-w11-4',
        week: 11,
        title: 'Que diêm: chữ số và phép tính',
        goal: 'Đếm que của chữ số kiểu đồng hồ điện tử; thêm, bớt que để được số mới.',
        minutes: 40,
        theory:
          'Chữ số kiểu **đồng hồ điện tử** được ghép bằng que: số 1 cần 2 que, số 7 cần 3 que, số 4 cần 4 que; số 2, 3, 5 cần 5 que; số 0, 6, 9 cần 6 que; số 8 cần 7 que.\n' +
          'Dấu + cần 2 que, dấu = cần 2 que.\n' +
          'Muốn lập **số lớn nhất**, con ưu tiên chữ số lớn ở **hàng chục**.',
        example: {
          problem: 'Viết số 47 bằng que diêm cần bao nhiêu que?',
          solution: 'Số 4 cần 4 que, số 7 cần 3 que: 4 + 3 = 7 que.',
          figure: figDigits('47'),
        },
        items: (r) => {
          const n = int(r, 10, 99);
          const ADD1: Record<number, number> = { 0: 8, 1: 7, 3: 9, 6: 8, 9: 8 };
          const d = pickOne(r, [0, 1, 3, 6, 9]), t = ADD1[d];
          const a = int(r, 1, 9), b = int(r, 1, 9), c = a + b, eqSt = sticks(a) + sticks(b) + sticks(c) + 4;
          const outer = r() < 0.5;
          const N = int(r, 6, 13), best = bestWithSticks(N), bt = Math.floor(best / 10), bu = best % 10;
          const most = r() < 0.5;
          return [
            num(`Viết số ${n} kiểu đồng hồ điện tử (như hình) cần bao nhiêu que diêm?`, sticks(n), `${capFirst(sticksText(n))}: tổng ${sticks(n)} que.`, { figure: figDigits(String(n)) }),
            mc(r, `Thêm đúng 1 que vào số ${d} (kiểu đồng hồ điện tử) để được một chữ số khác. Đó là số mấy?`, String(t), shuffle(r, ['2', '4', '5', '6', '7', '8', '9', '0'].filter((v) => v !== String(t) && v !== String(d))).slice(0, 3), `Số ${d} có ${SEG[String(d)].length} que, số ${t} có ${SEG[String(t)].length} que. Thêm 1 que vào chỗ còn thiếu của số ${d} là được số ${t}.`, { figure: figDigits(String(d)) }),
            num(`Viết phép tính ${a} + ${b} = ${c} bằng que diêm (dấu + cần 2 que, dấu = cần 2 que). Cần tất cả bao nhiêu que?`, eqSt, `${capFirst(sticksText(a))}; ${sticksText(b)}; ${sticksText(c)}. Hai dấu: 4 que. Tổng: ${sticks(a)} + ${sticks(b)} + ${sticks(c)} + 4 = ${eqSt} que.`, { figure: figDigits(`${a}+${b}=${c}`) }),
            num(`Hình que diêm 2 × 2 ô có 5 hình vuông (4 ô nhỏ và 1 hình lớn). Lấy đi 1 que ${outer ? 'ở viền ngoài' : 'ở bên trong (que ở giữa hình)'}. Còn lại bao nhiêu hình vuông?`, 3, outer ? 'Que ở viền ngoài là cạnh của 1 ô nhỏ và của hình vuông lớn, nên mất 2 hình: 5 − 2 = 3.' : 'Que bên trong là cạnh chung của 2 ô nhỏ (không thuộc hình lớn), nên mất 2 hình: 5 − 2 = 3.', { figure: figGrid(2, 2) }),
            num(`⭐ Dùng đúng ${N} que diêm, viết số có hai chữ số LỚN NHẤT (kiểu đồng hồ điện tử). Đó là số nào?`, best, `Số ${best}: số ${bt} cần ${SEG[String(bt)].length} que, số ${bu} cần ${SEG[String(bu)].length} que, tổng ${N} que. ` + (bt === 9 ? `Hàng chục 9 là lớn nhất; với ${N - 6} que còn lại, chữ số lớn nhất ghép được là ${bu}.` : `Hàng chục ${bt + 1} đến 9 đều không ghép được với số que còn lại, nên hàng chục lớn nhất là ${bt}; rồi chọn hàng đơn vị lớn nhất là ${bu}.`), { star: true }),
            mc(r, `Số có hai chữ số nào cần ${most ? 'NHIỀU' : 'ÍT'} que diêm nhất?`, most ? '88' : '11', most ? ['99', '98', '80'] : ['10', '17', '12'], most ? 'Số 8 tốn nhiều que nhất (7 que), nên 88 cần 7 + 7 = 14 que; 99 chỉ cần 6 + 6 = 12 que.' : 'Số 1 tốn ít que nhất (2 que), nên 11 cần 2 + 2 = 4 que; 17 cần 2 + 3 = 5 que.'),
          ];
        },
        open: 'Con dùng que tăm xếp một phép tính SAI mà chỉ cần di chuyển đúng 1 que là thành phép tính đúng. Đố bố mẹ tìm que cần di chuyển, rồi giải thích đáp án.',
      },
    ],
  },
  {
    week: 12,
    title: 'Đánh giá lại',
    lessons: [
      {
        id: 'tu-w12-1',
        week: 12,
        title: 'Ôn: tính nhẩm và dãy số',
        goal: 'Ôn tuần 2 và 3: gom tròn chục, bù số, dãy cách đều và dãy 2 tầng.',
        minutes: 35,
        theory:
          'Tuần này con **ôn lại** những gì đã học, không cần vội.\n' +
          '• Tính nhẩm: gom tròn chục, mượn bù (tuần 2).\n' +
          '• Dãy số: tìm khoảng cách, nhìn tầng 2, tìm số thứ n (tuần 3).\n' +
          'Làm xong mỗi câu, con thử nói to **cách mình nghĩ**.',
        example: {
          problem: 'Tính nhanh 38 + 46 + 12 và tìm số tiếp theo của dãy 2, 3, 5, 8, 12, ?',
          solution: '38 + 12 = 50, 50 + 46 = 96. Dãy: khoảng cách 1, 2, 3, 4 → khoảng cách tiếp là 5: 12 + 5 = 17.',
        },
        items: (r) => {
          const a = endsWith(r, 9, 1, 6), b = int(r, 12, 99 - a);
          const g = int(r, 52, 99), h = endsWith(r, 8, 1, Math.floor(g / 10) - 1);
          const b4 = int(r, 1, 9), e4 = int(r, 2, 5), pos = int(r, 10, 20);
          const A = twoTier(int(r, 1, 10), int(r, 1, 3), int(r, 1, 2), 6);
          const h6 = int(r, 1, 9), st = int(r, 2, 5), n = int(r, 10, 25), last = h6 + (n - 1) * st;
          return [
            fourPairs(r),
            num(`Tính nhanh: ${a} + ${b} = ?`, a + b, `Mượn 1 của ${b}: ${a} + ${b} = ${a + 1} + ${b - 1} = ${a + b}.`),
            num(`Tính nhanh: ${g} − ${h} = ?`, g - h, `${g} − ${h + 2} = ${g - h - 2}, trừ thừa 2 nên cộng lại 2: ${g - h}.`),
            num(`Dãy ${seqText([b4, b4 + e4, b4 + 2 * e4])}, … Số thứ ${pos} là số nào?`, b4 + (pos - 1) * e4, `${b4} + (${pos} − 1) × ${e4} = ${b4} + ${(pos - 1) * e4} = ${b4 + (pos - 1) * e4}.`),
            num(`Số tiếp theo: ${seqText(A.slice(0, 5))}, ?`, A[5], `Khoảng cách: ${gaps(A.slice(0, 5)).join(', ')}. Khoảng cách tiếp là ${A[5] - A[4]}: ${A[4]} + ${A[5] - A[4]} = ${A[5]}.`),
            num(`⭐ Dãy ${seqText([h6, h6 + st, h6 + 2 * st])}, …, ${last} có bao nhiêu số?`, n, `(${last} − ${h6}) : ${st} + 1 = ${n - 1} + 1 = ${n} số.`, { star: true }),
          ];
        },
        open: 'Con chọn một câu trong bài hôm nay và giải lại bằng một cách khác. Cách nào nhanh hơn?',
      },
      {
        id: 'tu-w12-2',
        week: 12,
        title: 'Ôn: đếm hình và đếm cách',
        goal: 'Ôn tuần 4 và 10: đếm đoạn thẳng, tam giác, ghép cặp, lập số.',
        minutes: 35,
        theory:
          'Đếm hình và đếm cách đều cần **một thứ tự**:\n' +
          '• Đoạn thẳng, bắt tay, chọn hai: (n − 1) + (n − 2) + … + 1.\n' +
          '• Tam giác chung đỉnh = số đoạn trên đáy; có đường ngang thì nhân với số tầng.\n' +
          '• Ghép áo với quần: mỗi áo đi với tất cả quần → phép nhân.',
        example: {
          problem: 'Có 5 bạn, mỗi bạn bắt tay mỗi bạn khác một lần. Có mấy cái bắt tay?',
          solution: '4 + 3 + 2 + 1 = 10 cái bắt tay (giống đếm đoạn thẳng với 5 điểm).',
        },
        items: (r) => {
          const n = int(r, 4, 6), k = int(r, 2, 4);
          const a = int(r, 2, 4), b = int(r, 2, 4);
          const zero = r() < 0.5, ds = shuffle(r, range(1, 9)).slice(0, zero ? 2 : 3), L = twoDigitNums(zero ? [...ds, 0] : ds, false);
          const m = int(r, 5, 8), k6 = int(r, 1, 3);
          const down = (v: number) => range(1, v - 1).reverse().join(' + ');
          return [
            num('Có bao nhiêu đoạn thẳng trong hình?', C2(n), `Đếm theo điểm đầu: ${down(n)} = ${C2(n)}.`, { figure: figPoints(n) }),
            num('Có bao nhiêu hình tam giác?', C2(k + 2), `Đáy có ${k + 2} điểm: ${down(k + 2)} = ${C2(k + 2)} tam giác.`, { figure: figFan(k) }),
            num(`Có ${a} cái áo và ${b} cái quần. Có bao nhiêu cách chọn 1 áo và 1 quần?`, a * b, `Mỗi áo đi với ${b} quần: ${rep(b, a)} = ${a * b} cách.`),
            num(`Từ các chữ số ${[...(zero ? [...ds, 0] : ds)].sort((x, y) => x - y).join(', ')} lập được bao nhiêu số có hai chữ số khác nhau?`, L.count, `${zero ? 'Chữ số 0 không đứng ở hàng chục. ' : ''}${L.text}. Tất cả ${L.count} số.`),
            num(`${m} đội bóng, mỗi đội gặp mỗi đội khác đúng 1 trận. Có bao nhiêu trận?`, C2(m), `${down(m)} = ${C2(m)} trận.`),
            num('⭐ Có bao nhiêu hình tam giác?', 2 * C2(k6 + 2), `Mỗi tầng: ${C2(k6 + 2)} tam giác. 2 tầng: ${C2(k6 + 2)} + ${C2(k6 + 2)} = ${2 * C2(k6 + 2)}.`, { star: true, figure: figFan(k6, 1) }),
          ];
        },
        open: 'Bài đếm đoạn thẳng và bài bắt tay giống nhau ở chỗ nào? Con nghĩ thêm một bài khác cũng giải giống như vậy.',
      },
      {
        id: 'tu-w12-3',
        week: 12,
        title: 'Ôn: bài toán có lời, nhân và chia',
        goal: 'Ôn tuần 7 và 8: bài toán nhiều bước, tổng – hiệu, bảng nhân 2 và 5, chia đều.',
        minutes: 35,
        theory:
          'Trước khi giải, con **gạch chân** điều đề cho và điều đề hỏi.\n' +
          '• Bài nhiều bước: tìm cái chưa biết ở giữa trước.\n' +
          '• Tổng – hiệu: số bé = (tổng − hiệu) : 2.\n' +
          '• Gộp các nhóm bằng nhau → nhân; chia thành phần bằng nhau → chia.',
        example: {
          problem: 'Có 4 hộp, mỗi hộp 5 cái bánh. Mẹ chia đều số bánh cho 2 anh em. Mỗi người mấy cái?',
          solution: 'Bước 1: 5 × 4 = 20 cái. Bước 2: 20 : 2 = 10 cái.',
        },
        items: (r) => {
          const [n0, n1, n2] = who(r, 3);
          const a = int(r, 12, 25), d1 = int(r, 3, 9), d2 = int(r, 2, 8), B = a + d1, C = B - d2;
          const x = int(r, 8, 30), g = int(r, 2, 12);
          const p = int(r, 2, 9), q = int(r, 2, 9);
          const f = pickOne(r, [2, 5]), qq = int(r, 2, 10);
          const k5 = int(r, 2, 9), b5 = int(r, 1, 5 * k5 - 1);
          const Bb = int(r, 10, 30), kk = int(r, 2, 8), Aa = Bb + 2 * kk;
          return [
            num(`${n0} có ${a} quả táo, ${n1} nhiều hơn ${n0} ${d1} quả, ${n2} ít hơn ${n1} ${d2} quả. Cả ba bạn có bao nhiêu quả?`, a + B + C, `${n1}: ${a} + ${d1} = ${B}. ${n2}: ${B} − ${d2} = ${C}. Cả ba: ${a} + ${B} + ${C} = ${a + B + C} quả.`),
            num(`Hai số có tổng là ${2 * x + g}, số lớn hơn số bé ${g}. Tìm số bé.`, x, `(${2 * x + g} − ${g}) : 2 = ${2 * x} : 2 = ${x}.`),
            num(`Tính: 2 × ${p} + 5 × ${q} = ?`, 2 * p + 5 * q, `2 × ${p} = ${2 * p}; 5 × ${q} = ${5 * q}; ${2 * p} + ${5 * q} = ${2 * p + 5 * q}.`),
            num(`Có ${f * qq} cái bánh chia đều cho ${f} bạn. Mỗi bạn được mấy cái?`, qq, `Vì ${f} × ${qq} = ${f * qq} nên ${f * qq} : ${f} = ${qq} cái.`),
            num(`Mỗi túi có 5 quả quýt. Có ${k5} túi, bà biếu hàng xóm ${b5} quả. Còn lại bao nhiêu quả?`, 5 * k5 - b5, `5 × ${k5} = ${5 * k5} quả; ${5 * k5} − ${b5} = ${5 * k5 - b5} quả.`),
            num(`⭐ ${n0} và ${n1} có tất cả ${Aa + Bb} viên bi. Nếu ${n0} cho ${n1} ${kk} viên thì hai bạn có số bi bằng nhau. Lúc đầu ${n0} có bao nhiêu viên?`, Aa, `Lúc đầu ${n0} hơn ${n1} ${kk} + ${kk} = ${2 * kk} viên. ${n1}: (${Aa + Bb} − ${2 * kk}) : 2 = ${Bb}. ${n0}: ${Bb} + ${2 * kk} = ${Aa} viên.`, { star: true }),
          ];
        },
        open: 'Con tự đặt một bài toán vừa có phép nhân vừa có tổng – hiệu, vẽ sơ đồ và giải. Nhờ bố mẹ kiểm tra.',
      },
      {
        id: 'tu-w12-4',
        week: 12,
        title: 'Ôn: logic, chẵn lẻ, que diêm',
        goal: 'Ôn tuần 9 và 11: cân thăng bằng, hình thay số, tháp số, chẵn lẻ, que diêm.',
        minutes: 40,
        theory:
          'Bài logic cần **suy luận từng bước**, không đoán mò:\n' +
          '• Cân thăng bằng: thay vật này bằng vật nặng bằng nó; bỏ cùng một thứ ở hai bên.\n' +
          '• Chẵn lẻ: đếm số lượng số lẻ.\n' +
          '• Que diêm: đếm phần **dùng chung**.',
        example: {
          problem: '1 quả dưa nặng bằng 3 quả táo. 2 quả dưa và 1 quả táo nặng bằng mấy quả táo?',
          solution: '2 quả dưa = 3 + 3 = 6 quả táo. Thêm 1 quả táo: 7 quả táo.',
        },
        items: (r) => {
          const m = int(r, 2, 4), j = int(r, 1, 3);
          const s = int(r, 3, 20), c = int(r, 2, 30);
          const a5 = int(r, 1, 15), b5 = int(r, 1, 15), c5 = int(r, 1, 15);
          const three = [int(r, 10, 60), int(r, 10, 60), int(r, 10, 60)], odds = three.filter((v) => v % 2 === 1), s3 = three[0] + three[1] + three[2];
          const k = int(r, 4, 10);
          const N = int(r, 6, 13), best = bestWithSticks(N), bt = Math.floor(best / 10), bu = best % 10;
          return [
            num(`1 quả dưa nặng bằng ${m} quả táo. Bên trái đặt 1 quả dưa và ${j} quả táo. Bên phải cần mấy quả táo để cân thăng bằng?`, m + j, `Thay quả dưa bằng ${m} quả táo: ${m} + ${j} = ${m + j} quả táo.`),
            num(`★ + ★ = ${2 * s}; ★ + ● = ${s + c}. ● = ?`, c, `★ = ${s} (vì ${s} + ${s} = ${2 * s}). ● = ${s + c} − ${s} = ${c}.`),
            num(`Tháp số: mỗi ô bằng tổng hai ô ngay dưới. Hàng dưới cùng là ${a5}, ${b5}, ${c5}. Ô trên cùng là số nào?`, a5 + 2 * b5 + c5, `Hàng giữa: ${a5 + b5} và ${b5 + c5}. Ô trên cùng: ${a5 + b5} + ${b5 + c5} = ${a5 + 2 * b5 + c5}.`, { figure: figPyramid([['?'], ['', ''], [a5, b5, c5]]) }),
            yesNo(`Tổng ${three.join(' + ')} là số chẵn hay số lẻ?`, s3 % 2 === 0, `${odds.length === 0 ? 'Không có số lẻ nào' : `Có ${odds.length} số lẻ (${odds.join(', ')})`}, nên tổng là số ${s3 % 2 === 0 ? 'chẵn' : 'lẻ'}. Thử lại: ${s3}.`, ['Chẵn', 'Lẻ']),
            num(`Xếp ${k} ô vuông thành một hàng cần bao nhiêu que diêm?`, 3 * k + 1, `Ô đầu 4 que, ${k - 1} ô sau mỗi ô thêm 3 que: 4 + ${3 * (k - 1)} = ${3 * k + 1} que.`),
            num(`⭐ Dùng đúng ${N} que diêm, viết số có hai chữ số LỚN NHẤT (kiểu đồng hồ điện tử). Đó là số nào?`, best, `Số ${best}: số ${bt} cần ${SEG[String(bt)].length} que, số ${bu} cần ${SEG[String(bu)].length} que, tổng ${N} que. Thử hàng chục từ 9 xuống, ${bt} là hàng chục lớn nhất ghép được; rồi chọn hàng đơn vị lớn nhất là ${bu}.`, { star: true }),
          ];
        },
        open: 'Sau 12 tuần, con thích dạng toán nào nhất và thấy dạng nào khó nhất? Con tự đặt một bài thật hay về dạng con thích để đố cả nhà.',
      },
    ],
  },
];
