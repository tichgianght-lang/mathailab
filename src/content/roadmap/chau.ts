/*
 * Minh Châu (lớp 4): 3–4 buổi/tuần, bài ngắn, tối đa 5 bài chất lượng; mỗi bài có giải thích và thêm 1 cách.
 * Tuần 2 củng cố nền · Tuần 3 tổng – hiệu, giả thiết tạm · Tuần 4 phân số bằng hình · (Tuần 5 nghỉ Tết)
 * Tuần 6 ngân sách lì xì (tuần nhẹ) · Tuần 7 cộng trừ phân số cùng mẫu, tìm lỗi · Tuần 8 góc, chu vi hình ghép
 * Tuần 9 sơ đồ cây · Tuần 10 bài mở: thiết kế góc học tập theo diện tích · Tuần 11 nhân chia phân số cơ bản
 * Tuần 12 đánh giá lại nền (ôn tổng hợp tuần 2–11).
 */
import { figBar, figBars, int, mc, num, open, shuffle, cmp, yesNo, NAMES, type Rng, type RmWeek } from './core';
import { fmt } from '../practice';

const frac = (a: number, b: number) => `${a}/${b}`;

/** Số có đúng một chữ số d (để hỏi giá trị chữ số) */
function numberWithDigit(r: Rng, d: number, pos: number, len: number) {
  const digits: number[] = [];
  for (let i = 0; i < len; i++) {
    let x = int(r, 0, 9);
    while (x === d || (i === 0 && x === 0)) x = int(r, 0, 9);
    digits.push(x);
  }
  digits[len - 1 - pos] = d;
  return Number(digits.join(''));
}
const PLACE = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu'];

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** Tiền: số nghìn → "50 000 đồng" */
const vnd = (k: number) => `${fmt(k * 1000)} đồng`;

/* ---------- Hình vẽ riêng cho các tuần 6–12 ---------- */
const LINE = 'stroke="#1d2b53" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const svgOf = (w: number, h: number, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial" font-size="15">${body}</svg>`;
const f1 = (x: number) => x.toFixed(1);

/** Góc có số đo deg độ, đỉnh O, một cạnh nằm ngang */
function figAngle(deg: number) {
  const ox = 120, oy = 118, L = 100, rad = (deg * Math.PI) / 180, half = rad / 2;
  const x = ox + L * Math.cos(rad), y = oy - L * Math.sin(rad);
  let b = `<line x1="${ox}" y1="${oy}" x2="${ox + L}" y2="${oy}" ${LINE} fill="none"/><line x1="${ox}" y1="${oy}" x2="${f1(x)}" y2="${f1(y)}" ${LINE} fill="none"/>`;
  b +=
    deg === 90
      ? `<polyline points="${ox + 16},${oy} ${ox + 16},${oy - 16} ${ox},${oy - 16}" stroke="#e8590c" stroke-width="2" fill="none"/>`
      : `<path d="M ${ox + 26} ${oy} A 26 26 0 0 0 ${f1(ox + 26 * Math.cos(rad))} ${f1(oy - 26 * Math.sin(rad))}" stroke="#e8590c" stroke-width="2" fill="none"/>`;
  b += `<circle cx="${ox}" cy="${oy}" r="4" fill="#1d2b53"/><text x="${ox - 5}" y="${oy + 18}">O</text>`;
  b += `<text x="${f1(ox + 48 * Math.cos(half))}" y="${f1(oy - 48 * Math.sin(half) + 5)}" fill="#e8590c" text-anchor="middle">${deg}°</text>`;
  return svgOf(240, 140, b);
}

/** Mặt đồng hồ lúc h giờ đúng */
function figClock(h: number) {
  const c = 70;
  let b = `<circle cx="${c}" cy="${c}" r="60" ${LINE} fill="#ffffff"/>`;
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6;
    b += `<line x1="${f1(c + 52 * Math.sin(t))}" y1="${f1(c - 52 * Math.cos(t))}" x2="${f1(c + 58 * Math.sin(t))}" y2="${f1(c - 58 * Math.cos(t))}" stroke="#1d2b53" stroke-width="2"/>`;
  }
  for (const [n, t] of [[12, 0], [3, 90], [6, 180], [9, 270]]) {
    const a = (t * Math.PI) / 180;
    b += `<text x="${f1(c + 42 * Math.sin(a))}" y="${f1(c - 42 * Math.cos(a) + 5)}" text-anchor="middle" font-size="13">${n}</text>`;
  }
  const ha = (h * Math.PI) / 6;
  b += `<line x1="${c}" y1="${c}" x2="${c}" y2="${c - 48}" stroke="#1d2b53" stroke-width="3" stroke-linecap="round"/>`;
  b += `<line x1="${c}" y1="${c}" x2="${f1(c + 30 * Math.sin(ha))}" y2="${f1(c - 30 * Math.cos(ha))}" stroke="#e8590c" stroke-width="5" stroke-linecap="round"/>`;
  b += `<circle cx="${c}" cy="${c}" r="4" fill="#1d2b53"/>`;
  return svgOf(140, 140, b);
}

/**
 * Hình chữ L: hình chữ nhật W × H bị khuyết góc trên bên phải cw × ch.
 * lab: nhãn [cạnh trên, cạnh khuyết đứng, cạnh khuyết ngang, cạnh phải, cạnh đáy, cạnh trái]; null = không ghi.
 */
function figL(W: number, H: number, cw: number, ch: number, lab: Array<string | null>) {
  const s = Math.min(200 / W, 130 / H), X = 60, Y = 26;
  const px = (v: number) => X + v * s, py = (v: number) => Y + v * s;
  const pts = [[0, 0], [W - cw, 0], [W - cw, ch], [W, ch], [W, H], [0, H]].map(([a, b]) => `${f1(px(a))},${f1(py(b))}`).join(' ');
  let b = `<polygon points="${pts}" ${LINE} fill="#eef0ff"/>`;
  const t = (x: number, y: number, s2: string | null, anchor = 'middle') => (s2 ? `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}">${s2}</text>` : '');
  b += t(px((W - cw) / 2), Y - 8, lab[0]);
  b += t(px(W - cw) - 6, py(ch / 2) + 5, lab[1], 'end');
  b += t(px(W - cw / 2), py(ch) - 8, lab[2]);
  b += t(px(W) + 6, py((ch + H) / 2) + 5, lab[3], 'start');
  b += t(px(W / 2), py(H) + 20, lab[4]);
  b += t(X - 6, py(H / 2) + 5, lab[5], 'end');
  return svgOf(Math.ceil(px(W) + 64), Math.ceil(py(H) + 30), b);
}

/** Hình chữ nhật W × H bị khoét ở giữa cạnh trên một khe rộng cw, sâu d */
function figU(W: number, H: number, cw: number, d: number) {
  const s = Math.min(200 / W, 130 / H), X = 60, Y = 16, x1 = (W - cw) / 2;
  const px = (v: number) => X + v * s, py = (v: number) => Y + v * s;
  const pts = [[0, 0], [x1, 0], [x1, d], [x1 + cw, d], [x1 + cw, 0], [W, 0], [W, H], [0, H]].map(([a, b]) => `${f1(px(a))},${f1(py(b))}`).join(' ');
  let b = `<polygon points="${pts}" ${LINE} fill="#eef0ff"/>`;
  b += `<text x="${f1(px(W / 2))}" y="${f1(py(d) - 6)}" text-anchor="middle" font-size="13">${cw} cm</text>`;
  b += `<text x="${f1(px(x1 + cw) + 5)}" y="${f1(py(d / 2) + 5)}" font-size="13">${d} cm</text>`;
  b += `<text x="${f1(px(W / 2))}" y="${f1(py(H) + 20)}" text-anchor="middle">${W} cm</text>`;
  b += `<text x="${X - 6}" y="${f1(py(H / 2) + 5)}" text-anchor="end">${H} cm</text>`;
  return svgOf(Math.ceil(px(W) + 20), Math.ceil(py(H) + 30), b);
}

/** n hình vuông bằng nhau xếp thành một hàng */
function figSquaresRow(n: number) {
  const s = 34;
  let b = '';
  for (let i = 0; i < n; i++) b += `<rect x="${10 + i * s}" y="10" width="${s}" height="${s}" ${LINE} fill="#eef0ff"/>`;
  return svgOf(n * s + 20, s + 20, b);
}

/** Sơ đồ cây 2 tầng: a nhánh, mỗi nhánh tách b nhánh; la, lb: nhãn (tùy chọn) */
function figTree(a: number, b: number, la?: string[], lb?: string[][]) {
  const gap = 24, n = a * b, h = n * gap + 16, x0 = 18, x1 = 110, x2 = 210, y0 = h / 2;
  let s = '';
  for (let i = 0; i < a; i++) {
    const yi = 8 + gap * (i * b + (b - 1) / 2) + gap / 2;
    s += `<line x1="${x0}" y1="${f1(y0)}" x2="${x1}" y2="${f1(yi)}" stroke="#1d2b53" stroke-width="2"/>`;
    for (let j = 0; j < b; j++) {
      const yj = 8 + gap * (i * b + j) + gap / 2;
      s += `<line x1="${x1}" y1="${f1(yi)}" x2="${x2}" y2="${f1(yj)}" stroke="#1d2b53" stroke-width="2"/>`;
      s += `<circle cx="${x2}" cy="${f1(yj)}" r="5" fill="#7c6cf2"/>`;
      const t = lb?.[i]?.[j];
      if (t) s += `<text x="${x2 + 10}" y="${f1(yj + 5)}" font-size="13">${t}</text>`;
    }
    s += `<circle cx="${x1}" cy="${f1(yi)}" r="5" fill="#1d2b53"/>`;
    const t = la?.[i];
    if (t) s += `<text x="${x1 - 4}" y="${f1(yi - 9)}" font-size="13" text-anchor="end">${t}</text>`;
  }
  s += `<circle cx="${x0}" cy="${f1(y0)}" r="6" fill="#1d2b53"/>`;
  return svgOf(x2 + 70, h, s);
}

/** Hình vuông 1 m × 1 m chia R hàng, C cột; tô sr hàng × sc cột ở góc trên bên trái */
function figShade(R: number, C: number, sr: number, sc: number) {
  const S = 180, X = 30, Y = 10, cw = S / C, rh = S / R;
  let b = '';
  for (let i = 0; i < R; i++)
    for (let j = 0; j < C; j++)
      b += `<rect x="${f1(X + j * cw)}" y="${f1(Y + i * rh)}" width="${f1(cw)}" height="${f1(rh)}" stroke="#1d2b53" stroke-width="1.5" fill="${i < sr && j < sc ? '#7c6cf2' : '#ffffff'}"/>`;
  b += `<rect x="${X}" y="${Y}" width="${S}" height="${S}" ${LINE} fill="none"/>`;
  b += `<text x="${X + S / 2}" y="${Y + S + 20}" text-anchor="middle">1 m</text><text x="${X - 6}" y="${Y + S / 2 + 5}" text-anchor="end">1 m</text>`;
  return svgOf(S + 50, S + 32, b);
}

export const CHAU_WEEKS: RmWeek[] = [
  {
    week: 2,
    title: 'Củng cố nền lớp 4',
    lessons: [
      {
        id: 'chau-w2-1',
        week: 2,
        title: 'Số lớn: giá trị chữ số, làm tròn, so sánh',
        goal: 'Đọc đúng hàng của từng chữ số trong số có 6–7 chữ số; làm tròn; so sánh.',
        minutes: 25,
        theory:
          'Các hàng từ phải sang trái: đơn vị, chục, trăm | nghìn, chục nghìn, trăm nghìn | triệu…\n' +
          '**Giá trị** của chữ số = chữ số × giá trị hàng. Trong 3 **5**72 140, chữ số 5 ở hàng trăm nghìn, giá trị 500 000.\n' +
          '**Làm tròn** đến hàng trăm nghìn: nhìn chữ số hàng chục nghìn; từ 5 trở lên thì làm tròn lên.',
        example: {
          problem: 'Làm tròn 4 362 815 đến hàng trăm nghìn.',
          solution: 'Hàng trăm nghìn là 3, chữ số sau nó (hàng chục nghìn) là 6 ≥ 5 → làm tròn lên: 4 400 000.',
        },
        items: (r) => {
          const d = int(r, 2, 9), pos = int(r, 3, 5), N = numberWithDigit(r, d, pos, 7);
          const R = int(r, 1_000_000, 9_899_999), rounded = Math.round(R / 100_000) * 100_000;
          const M = int(r, 100_000, 999_998);
          const base = int(r, 200, 899) * 1000;
          const list: number[] = [];
          while (list.length < 4) {
            const v = base + int(r, 0, 99) * 1000 + int(r, 0, 999);
            if (!list.includes(v)) list.push(v);
          }
          const max = Math.max(...list);
          const a = int(r, 1, 9), b = int(r, 0, 9), c = int(r, 1, 9), e = int(r, 1, 99);
          return [
            num(`Trong số ${fmt(N)}, chữ số ${d} có giá trị là bao nhiêu?`, d * 10 ** pos, `Chữ số ${d} ở hàng ${PLACE[pos]}, giá trị ${fmt(d * 10 ** pos)}.`),
            mc(r, `Làm tròn ${fmt(R)} đến hàng trăm nghìn.`, fmt(rounded), [fmt(rounded + 100_000), fmt(rounded - 100_000), fmt(Math.floor(R / 10_000) * 10_000)], `Chữ số hàng chục nghìn là ${Math.floor(R / 10_000) % 10}, ${Math.floor(R / 10_000) % 10 >= 5 ? 'từ 5 trở lên nên làm tròn lên' : 'bé hơn 5 nên giữ nguyên hàng trăm nghìn'}: ${fmt(rounded)}.`),
            num(`Số liền sau của ${fmt(M)} cộng với số liền trước của ${fmt(M)} bằng bao nhiêu?`, 2 * M, `(${fmt(M)} + 1) + (${fmt(M)} − 1) = ${fmt(M)} × 2 = ${fmt(2 * M)}. Cách khác: +1 và −1 bù trừ nhau.`),
            mc(r, `Số nào lớn nhất?`, fmt(max), list.filter((x) => x !== max).map(fmt), `So sánh từ hàng cao nhất: ${fmt(max)} lớn nhất.`),
            num(`Viết số gồm ${a} triệu, ${b} trăm nghìn, ${c} nghìn và ${e} đơn vị.`, a * 1_000_000 + b * 100_000 + c * 1000 + e, `${fmt(a * 1_000_000)} + ${fmt(b * 100_000)} + ${fmt(c * 1000)} + ${e} = ${fmt(a * 1_000_000 + b * 100_000 + c * 1000 + e)}. Chú ý viết đủ chữ số 0 ở các hàng còn trống.`),
          ];
        },
        open: 'Chọn một câu con thấy dễ nhầm nhất, giải thích cho bố mẹ chỗ dễ nhầm và cách con kiểm tra lại.',
      },
      {
        id: 'chau-w2-2',
        week: 2,
        title: 'Nhân, chia và tính nhanh',
        goal: 'Dùng tính chất giao hoán, kết hợp, nhân một số với một tổng để tính nhanh; chia đúng.',
        minutes: 30,
        theory:
          '• Giao hoán, kết hợp: 25 × 7 × 4 = (25 × 4) × 7 = 100 × 7 = 700.\n' +
          '• Nhân một số với một tổng: a × b + a × c = a × (b + c).\n' +
          '• Cặp hay gặp: 25 × 4 = 100, 125 × 8 = 1 000, 5 × 2 = 10, 50 × 2 = 100.',
        example: {
          problem: 'Tính nhanh: 37 × 64 + 37 × 36',
          solution: '37 × (64 + 36) = 37 × 100 = 3 700. Cách 2 để kiểm tra: 37 × 64 = 2 368, 37 × 36 = 1 332, cộng lại 3 700.',
        },
        items: (r) => {
          const a = int(r, 12, 98), b = int(r, 12, 88), c = 100 - b;
          const x = int(r, 13, 99), k = r() < 0.5 ? 4 : 8, m = k === 4 ? 25 : 125;
          const q = int(r, 210, 1999), dv = int(r, 3, 9);
          const p = int(r, 123, 789), t = int(r, 12, 89);
          const box = int(r, 12, 48), pen = int(r, 6, 12), th = int(r, 5, 25);
          return [
            num(`Tính nhanh: ${a} × ${b} + ${a} × ${c} = ?`, a * 100, `${a} × (${b} + ${c}) = ${a} × 100 = ${fmt(a * 100)}.`),
            num(`Tính nhanh: ${m} × ${x} × ${k} = ?`, m * k * x, `(${m} × ${k}) × ${x} = ${fmt(m * k)} × ${x} = ${fmt(m * k * x)}.`),
            num(`Tính: ${fmt(q * dv)} : ${dv} = ?`, q, `${fmt(q * dv)} : ${dv} = ${fmt(q)}. Thử lại: ${fmt(q)} × ${dv} = ${fmt(q * dv)}.`),
            num(`Tính: ${p} × ${t} = ?`, p * t, `${p} × ${t} = ${p} × ${Math.floor(t / 10) * 10} + ${p} × ${t % 10} = ${fmt(p * Math.floor(t / 10) * 10)} + ${fmt(p * (t % 10))} = ${fmt(p * t)}.`),
            num(`Mỗi thùng có ${box} hộp, mỗi hộp có ${pen} bút. ${th} thùng có bao nhiêu bút?`, box * pen * th, `Cách 1: ${box} × ${pen} = ${box * pen} bút/thùng; × ${th} = ${fmt(box * pen * th)}. Cách 2: ${box} × ${th} = ${box * th} hộp; × ${pen} = ${fmt(box * pen * th)}.`),
          ];
        },
        open: 'Bài cuối có thể giải bằng 2 cách (tính bút mỗi thùng trước, hoặc tính số hộp trước). Con viết cả 2 cách.',
      },
      {
        id: 'chau-w2-3',
        week: 2,
        title: 'Đổi đơn vị và trung bình cộng',
        goal: 'Đổi tấn, tạ, yến, kg; giờ, phút, giây; thế kỷ. Tìm số trung bình cộng.',
        minutes: 30,
        theory:
          '1 tấn = 10 tạ = 100 yến = 1 000 kg; 1 tạ = 100 kg; 1 yến = 10 kg.\n' +
          '1 giờ = 60 phút; 1 phút = 60 giây; 1 thế kỷ = 100 năm. Năm 1 đến năm 100 là thế kỷ I, năm 2001–2100 là thế kỷ XXI.\n' +
          '**Trung bình cộng** = tổng các số : số các số.',
        example: {
          problem: 'Ba bạn cân nặng 28 kg, 31 kg, 34 kg. Trung bình mỗi bạn nặng bao nhiêu?',
          solution: '(28 + 31 + 34) : 3 = 93 : 3 = 31 kg. Cách nhanh: 28 và 34 cách đều 31, nên trung bình là 31.',
        },
        items: (r) => {
          const t = int(r, 2, 9), kg = int(r, 5, 95);
          const h = int(r, 1, 4), mi = int(r, 5, 55);
          const Y = int(r, 1001, 2026);
          const avg = int(r, 20, 60), d1 = int(r, 1, 12), d2 = int(r, 1, 12);
          const vals = [avg - d1, avg + d2, avg + d1 - d2];
          const sx = int(r, 30, 80), n4 = 4, total = sx * n4;
          const parts = [sx - 7, sx + 3, sx - 2];
          parts.push(total - parts.reduce((a, b) => a + b, 0));
          return [
            num(`${t} tấn ${kg} kg = ? kg`, t * 1000 + kg, `${t} tấn = ${fmt(t * 1000)} kg; ${fmt(t * 1000)} + ${kg} = ${fmt(t * 1000 + kg)} kg.`),
            num(`${h} giờ ${mi} phút = ? phút`, h * 60 + mi, `${h} × 60 = ${h * 60}; ${h * 60} + ${mi} = ${h * 60 + mi} phút.`),
            num(`Năm ${Y} thuộc thế kỷ thứ mấy? (Viết bằng số)`, Math.ceil(Y / 100), `Thế kỷ ${Math.ceil(Y / 100)} gồm các năm từ ${(Math.ceil(Y / 100) - 1) * 100 + 1} đến ${Math.ceil(Y / 100) * 100}.`),
            num(`Tìm số trung bình cộng của ${vals.join(', ')}.`, avg, `Tổng: ${vals.reduce((a, b) => a + b, 0)}; chia 3 được ${avg}.`),
            num(`Bốn bạn gấp được ${parts.join(', ')} con hạc. Trung bình mỗi bạn gấp được bao nhiêu con?`, sx, `(${parts.join(' + ')}) : 4 = ${total} : 4 = ${sx}.`),
          ];
        },
        open: 'Bài trung bình cộng có cách tính nhanh không cần cộng hết? Con thử tìm và giải thích.',
      },
    ],
  },
  {
    week: 3,
    title: 'Tổng – hiệu và giả thiết tạm',
    lessons: [
      {
        id: 'chau-w3-1',
        week: 3,
        title: 'Tìm hai số khi biết tổng và hiệu',
        goal: 'Vẽ sơ đồ đoạn thẳng, dùng công thức số lớn – số bé, và thử lại.',
        minutes: 30,
        theory:
          'Vẽ hai đoạn thẳng: đoạn số lớn dài hơn đoạn số bé một phần bằng **hiệu**.\n' +
          '**Số bé = (Tổng − Hiệu) : 2**; **Số lớn = (Tổng + Hiệu) : 2**.\n' +
          'Luôn **thử lại**: số lớn + số bé = tổng và số lớn − số bé = hiệu.',
        example: {
          problem: 'Tổng hai số là 86, hiệu là 14. Tìm hai số.',
          solution: 'Số bé = (86 − 14) : 2 = 36; số lớn = 36 + 14 = 50. Thử lại: 50 + 36 = 86, 50 − 36 = 14.',
        },
        items: (r) => {
          const small = int(r, 120, 480), diff = int(r, 20, 150);
          const kid = int(r, 8, 12), gap = int(r, 24, 32);
          const w = int(r, 8, 25), dl = int(r, 3, 15), P = 2 * (2 * w + dl);
          const b4 = int(r, 30, 80), d4 = int(r, 6, 24);
          const sm = int(r, 40, 150), D = int(r, 8, 60), S = 2 * sm + D;
          return [
            num(`Tổng hai số là ${2 * small + diff}, hiệu là ${diff}. Tìm số lớn.`, small + diff, `Số lớn = (${2 * small + diff} + ${diff}) : 2 = ${small + diff}. Số bé = ${small}.`),
            num(`Mẹ hơn con ${gap} tuổi. Tổng tuổi hai mẹ con là ${2 * kid + gap}. Con bao nhiêu tuổi?`, kid, `Tuổi con = (${2 * kid + gap} − ${gap}) : 2 = ${kid}. Mẹ: ${kid + gap} tuổi.`),
            num(`Hình chữ nhật có chu vi ${P} cm, chiều dài hơn chiều rộng ${dl} cm. Tính chiều dài.`, w + dl, `Nửa chu vi (tổng dài + rộng) = ${P / 2}. Chiều dài = (${P / 2} + ${dl}) : 2 = ${w + dl} cm.`, { unit: 'cm' }),
            num(`Hai lớp trồng được ${2 * b4 + d4} cây, lớp 4A trồng nhiều hơn lớp 4B ${d4} cây. Lớp 4B trồng bao nhiêu cây?`, b4, `4B = (${2 * b4 + d4} − ${d4}) : 2 = ${b4} cây.`),
            mc(r, `Tổng là ${S}, hiệu là ${D}. Cách nào tính đúng số lớn?`, `(${S} + ${D}) : 2`, [`(${S} − ${D}) : 2`, `${S} + ${D} : 2`, `(${S} + ${D}) × 2`], `Số lớn = (tổng + hiệu) : 2 = ${sm + D}. Chú ý ngoặc: phải cộng trước rồi mới chia. (${S} − ${D}) : 2 = ${sm} là số bé.`),
          ];
        },
        open: 'Giải bài số 2 bằng cách khác: tìm tuổi mẹ trước rồi suy ra tuổi con. Hai cách có cùng đáp án không?',
      },
      {
        id: 'chau-w3-2',
        week: 3,
        title: 'Tổng – hiệu ẩn',
        goal: 'Tìm tổng hoặc hiệu bị "giấu" trong đề (trung bình, chuyển đồ vật, số liên tiếp).',
        minutes: 30,
        theory:
          '• **Tổng ẩn**: trung bình cộng của hai số là 45 → tổng là 90.\n' +
          '• **Hiệu ẩn**: "chuyển 5 quyển từ ngăn A sang ngăn B thì bằng nhau" → A hơn B **10** quyển (gấp đôi số chuyển).\n' +
          '• Hai số chẵn (lẻ) liên tiếp hơn kém nhau **2**.',
        example: {
          problem: 'Hai ngăn có 64 quyển. Chuyển 6 quyển từ ngăn trên xuống ngăn dưới thì hai ngăn bằng nhau. Ngăn trên có bao nhiêu quyển?',
          solution: 'Hiệu = 6 × 2 = 12. Ngăn trên = (64 + 12) : 2 = 38. Kiểm tra: 38 − 6 = 32, 26 + 6 = 32.',
        },
        items: (r) => {
          const M = int(r, 30, 90), D1 = 2 * int(r, 3, 20);
          const k = int(r, 3, 12), lo = int(r, 15, 60);
          const odd = 2 * int(r, 20, 150) + 1;
          const D4 = int(r, 6, 30), b5 = int(r, 20, 90);
          const D5 = int(r, 10, 40), ad = int(r, 3, 12), sub = int(r, 2, 10);
          return [
            num(`Trung bình cộng của hai số là ${M}, hiệu của chúng là ${D1}. Tìm số bé.`, M - D1 / 2, `Tổng = ${M} × 2 = ${2 * M}. Số bé = (${2 * M} − ${D1}) : 2 = ${M - D1 / 2}.`),
            num(`Hai ngăn có ${2 * lo + 2 * k} quyển. Chuyển ${k} quyển từ ngăn trên xuống ngăn dưới thì hai ngăn bằng nhau. Ngăn trên có bao nhiêu quyển?`, lo + 2 * k, `Hiệu = ${k} × 2 = ${2 * k}. Ngăn trên = (${2 * lo + 2 * k} + ${2 * k}) : 2 = ${lo + 2 * k}.`),
            num(`Tổng hai số lẻ liên tiếp là ${2 * odd + 2}. Tìm số lớn.`, odd + 2, `Hai số lẻ liên tiếp hơn kém nhau 2. Số lớn = (${2 * odd + 2} + 2) : 2 = ${odd + 2}.`),
            num(`Tổng hai số là ${2 * b5 + D4}. Nếu thêm ${D4} vào số bé thì được số lớn. Tìm số bé.`, b5, `"Thêm ${D4} vào số bé thì bằng số lớn" nghĩa là hiệu = ${D4}. Số bé = (${2 * b5 + D4} − ${D4}) : 2 = ${b5}.`),
            num(`Hiệu hai số là ${D5}. Nếu thêm ${ad} vào số lớn và bớt ${sub} ở số bé thì hiệu mới là bao nhiêu?`, D5 + ad + sub, `Số lớn tăng ${ad} → hiệu tăng ${ad}; số bé giảm ${sub} → hiệu tăng thêm ${sub}. Hiệu mới: ${D5} + ${ad} + ${sub} = ${D5 + ad + sub}.`),
          ];
        },
        open: 'Bài chuyển sách: vì sao hiệu lại GẤP ĐÔI số quyển chuyển? Con vẽ sơ đồ để giải thích.',
      },
      {
        id: 'chau-w3-3',
        week: 3,
        title: 'Giả thiết tạm (gà và chó)',
        goal: 'Giả sử tất cả là một loại, tìm phần chênh lệch, rồi suy ra số con mỗi loại.',
        minutes: 35,
        theory:
          'Bài gà – chó: biết tổng số con và tổng số chân.\n' +
          '1. **Giả sử tất cả là gà** → số chân = số con × 2.\n' +
          '2. Số chân thật nhiều hơn bao nhiêu → mỗi con chó có thêm 2 chân → **số chó = phần thừa : 2**.\n' +
          '3. Số gà = tổng số con − số chó. **Thử lại** số chân.',
        example: {
          problem: 'Vừa gà vừa chó có 20 con, 56 chân. Có bao nhiêu con chó?',
          solution: 'Giả sử cả 20 con là gà: 40 chân. Thừa 56 − 40 = 16 chân, mỗi chó thêm 2 chân: 16 : 2 = 8 chó. Gà: 12. Thử lại: 12 × 2 + 8 × 4 = 56.',
        },
        items: (r) => {
          const g = int(r, 6, 25), c = int(r, 4, 20);
          const g2 = int(r, 6, 25), c2 = int(r, 4, 20);
          const x2 = int(r, 5, 20), x3 = int(r, 3, 15);
          const t2 = int(r, 3, 12), t5 = int(r, 2, 10);
          const right = int(r, 6, 10), wrong = 10 - right;
          return [
            num(`Vừa gà vừa chó có ${g + c} con, ${2 * g + 4 * c} chân. Có bao nhiêu con chó?`, c, `Giả sử toàn gà: ${2 * (g + c)} chân. Thừa ${2 * g + 4 * c} − ${2 * (g + c)} = ${2 * c} chân; ${2 * c} : 2 = ${c} con chó.`),
            num(`Vừa gà vừa chó có ${g2 + c2} con, ${2 * g2 + 4 * c2} chân. Có bao nhiêu con gà?`, g2, `Giả sử toàn chó: ${4 * (g2 + c2)} chân. Thiếu ${4 * (g2 + c2)} − ${2 * g2 + 4 * c2} = ${2 * g2} chân; ${2 * g2} : 2 = ${g2} con gà.`),
            num(`Bãi xe có ${x2 + x3} xe đạp và xe ba bánh, đếm được ${2 * x2 + 3 * x3} bánh xe. Có bao nhiêu xe ba bánh?`, x3, `Giả sử toàn xe đạp: ${2 * (x2 + x3)} bánh. Thừa ${x3} bánh, mỗi xe ba bánh thêm 1 bánh: ${x3} xe ba bánh.`),
            num(`Con có ${t2 + t5} tờ tiền loại 2 nghìn và 5 nghìn, tổng ${2 * t2 + 5 * t5} nghìn đồng. Có bao nhiêu tờ 5 nghìn?`, t5, `Giả sử toàn tờ 2 nghìn: ${2 * (t2 + t5)} nghìn. Thừa ${3 * t5} nghìn, mỗi tờ 5 nghìn hơn 3 nghìn: ${3 * t5} : 3 = ${t5} tờ.`),
            num(`Bài kiểm tra 10 câu: đúng được 5 điểm, sai bị trừ 2 điểm, câu nào cũng làm. Bạn An được ${5 * right - 2 * wrong} điểm. An làm đúng mấy câu?`, right, `Giả sử đúng cả 10: 50 điểm. Thiếu ${50 - (5 * right - 2 * wrong)} điểm; mỗi câu sai mất 5 + 2 = 7 điểm: ${50 - (5 * right - 2 * wrong)} : 7 = ${wrong} câu sai, đúng ${right} câu.`),
          ];
        },
        open: 'Giải bài gà – chó đầu tiên bằng cách khác: "cho mỗi con co 2 chân lên" hoặc thử – sai bằng bảng. Viết cách của con.',
      },
    ],
  },
  {
    week: 4,
    title: 'Phân số bằng hình',
    lessons: [
      {
        id: 'chau-w4-1',
        week: 4,
        title: 'Phân số là gì?',
        goal: 'Đọc phân số từ hình, hiểu tử số và mẫu số, tìm phân số của một số.',
        minutes: 25,
        theory:
          'Chia một hình thành **b phần bằng nhau**, tô **a phần** → phần tô màu là **a/b** (đọc: a phần b).\n' +
          '**Mẫu số** b: chia thành mấy phần. **Tử số** a: lấy mấy phần.\n' +
          'Tìm a/b của một số: **chia cho b rồi nhân với a**. 3/4 của 20 = 20 : 4 × 3 = 15.',
        example: { problem: 'Phân số chỉ phần tô màu?', solution: 'Băng giấy chia 8 phần bằng nhau, tô 3 phần: 3/8.', figure: figBar(8, 3) },
        items: (r) => {
          const n1 = int(r, 3, 10), k1 = int(r, 1, n1 - 1);
          const n2 = int(r, 4, 9), k2 = int(r, 1, n2 - 1);
          const b3 = int(r, 3, 8), a3 = int(r, 1, b3 - 1), Q3 = b3 * int(r, 3, 12);
          const b4 = int(r, 6, 12), a4 = int(r, 1, b4 - 1);
          const b5 = pickFrom(r, [3, 4, 5]), a5 = int(r, 1, b5 - 1), Q5 = b5 * int(r, 6, 9);
          return [
            mc(r, 'Phân số chỉ phần tô màu là?', frac(k1, n1), [frac(n1, k1), frac(k1, n1 - k1), frac(n1 - k1, n1)], `Chia ${n1} phần bằng nhau, tô ${k1} phần: ${frac(k1, n1)}.`, { figure: figBar(n1, k1) }),
            mc(r, 'Phân số chỉ phần KHÔNG tô màu là?', frac(n2 - k2, n2), [frac(k2, n2), frac(n2 - k2, k2), frac(n2, n2 - k2)], `Không tô ${n2 - k2} phần trên ${n2} phần: ${frac(n2 - k2, n2)}.`, { figure: figBar(n2, k2) }),
            num(`Tìm ${frac(a3, b3)} của ${Q3}.`, (Q3 / b3) * a3, `${Q3} : ${b3} = ${Q3 / b3}; ${Q3 / b3} × ${a3} = ${(Q3 / b3) * a3}.`),
            mc(r, `Một cái bánh chia ${b4} phần bằng nhau, Châu ăn ${a4} phần. Phân số chỉ phần bánh CÒN LẠI là?`, frac(b4 - a4, b4), [frac(a4, b4), frac(b4 - a4, a4), frac(b4, b4 - a4)], `Còn ${b4 - a4} phần trên ${b4} phần: ${frac(b4 - a4, b4)}.`),
            num(`Lớp có ${Q5} bạn, ${frac(a5, b5)} số bạn là nữ. Lớp có bao nhiêu bạn NAM?`, Q5 - (Q5 / b5) * a5, `Nữ: ${Q5} : ${b5} × ${a5} = ${(Q5 / b5) * a5}. Nam: ${Q5} − ${(Q5 / b5) * a5} = ${Q5 - (Q5 / b5) * a5}. Cách khác: nam là ${frac(b5 - a5, b5)} số bạn = ${Q5 - (Q5 / b5) * a5}.`),
          ];
        },
        open: 'Bài cuối có 2 cách (tìm số nữ trước, hoặc tìm phân số chỉ số nam trước). Con viết cách thứ hai.',
      },
      {
        id: 'chau-w4-2',
        week: 4,
        title: 'So sánh phân số bằng hình',
        goal: 'So sánh phân số cùng mẫu, cùng tử, so sánh với 1.',
        minutes: 30,
        theory:
          '• **Cùng mẫu số**: tử số lớn hơn thì phân số lớn hơn (lấy nhiều phần hơn). 5/8 > 3/8.\n' +
          '• **Cùng tử số**: mẫu số lớn hơn thì phân số **bé hơn** (chia nhiều phần thì mỗi phần nhỏ đi). 2/5 < 2/3.\n' +
          '• Tử bé hơn mẫu → phân số bé hơn 1; tử bằng mẫu → bằng 1; tử lớn hơn mẫu → lớn hơn 1.',
        example: { problem: 'So sánh 2/3 và 2/6.', solution: 'Cùng tử số 2. Chia 6 phần thì mỗi phần nhỏ hơn chia 3 phần, nên 2/3 > 2/6.', figure: figBars([3, 2, '2/3'], [6, 2, '2/6']) },
        items: (r) => {
          const b = int(r, 5, 12), a1 = int(r, 1, b - 1);
          let a2 = int(r, 1, b - 1);
          if (a2 === a1) a2 = a1 === 1 ? 2 : a1 - 1;
          const t = int(r, 1, 4), m1 = int(r, t + 1, 9);
          let m2 = int(r, t + 1, 12);
          if (m2 === m1) m2 = m1 + 1;
          const p = int(r, 2, 15), q = int(r, 2, 15);
          const B = int(r, 6, 11), list = shuffle(r, [1, 2, 3, 4, 5].map((x) => Math.min(B - 1, x + int(r, 0, 3)))).filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 4);
          const best = Math.max(...list);
          const n1 = pickFrom(r, [2, 3, 4]), n2 = n1 * 2;
          const k1 = int(r, 1, n1 - 1), k2 = int(r, 1, n2 - 1);
          return [
            cmp(`So sánh: ${frac(a1, b)} ? ${frac(a2, b)}`, a1, a2, `Cùng mẫu ${b}: so sánh tử ${a1} và ${a2}.`),
            cmp(`So sánh: ${frac(t, m1)} ? ${frac(t, m2)}`, m2, m1, `Cùng tử ${t}: mẫu lớn hơn thì phân số bé hơn. ${m1 < m2 ? `${frac(t, m1)} > ${frac(t, m2)}` : `${frac(t, m1)} < ${frac(t, m2)}`}.`),
            cmp(`So sánh: ${frac(p, q)} ? 1`, p, q, p === q ? 'Tử bằng mẫu nên bằng 1.' : p < q ? 'Tử bé hơn mẫu nên bé hơn 1.' : 'Tử lớn hơn mẫu nên lớn hơn 1.'),
            mc(r, `Phân số nào lớn nhất: ${list.map((x) => frac(x, B)).join('; ')}?`, frac(best, B), list.filter((x) => x !== best).map((x) => frac(x, B)), `Cùng mẫu ${B}, tử ${best} lớn nhất.`),
            cmp(`Nhìn hình, so sánh: ${frac(k1, n1)} ? ${frac(k2, n2)}`, 2 * k1, k2, `${frac(k1, n1)} = ${frac(2 * k1, n2)} (mỗi phần của băng trên bằng 2 phần của băng dưới). So sánh ${2 * k1} và ${k2} phần.`, { figure: figBars([n1, k1, 'A'], [n2, k2, 'B']) }),
          ];
        },
        open: 'Giải thích cho Tú và Hà vì sao 1/3 cái bánh lại TO hơn 1/4 cái bánh, dù 4 lớn hơn 3. Con có thể vẽ hình.',
      },
      {
        id: 'chau-w4-3',
        week: 4,
        title: 'Phân số bằng nhau',
        goal: 'Nhân hoặc chia cả tử và mẫu cho cùng một số; rút gọn phân số.',
        minutes: 30,
        theory:
          'Nhân (hoặc chia) **cả tử số và mẫu số** với cùng một số (khác 0) thì được phân số **bằng** phân số đã cho.\n' +
          '1/2 = 2/4 = 4/8 (hình: chia nhỏ thêm, phần tô vẫn như cũ).\n' +
          '**Rút gọn**: chia cả tử và mẫu cho cùng một số đến khi không chia được nữa → phân số tối giản.',
        example: { problem: 'Rút gọn 12/18.', solution: '12 và 18 cùng chia hết cho 6: 12/18 = 2/3. (Hoặc chia dần: 12/18 = 6/9 = 2/3.)' },
        items: (r) => {
          const pairs: Array<[number, number]> = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6]];
          const [a, b] = pairs[int(r, 0, pairs.length - 1)], m = int(r, 2, 6);
          const [c, d] = pairs[int(r, 0, pairs.length - 1)], m2 = int(r, 2, 6);
          const [e, f] = pairs[int(r, 0, pairs.length - 1)], m3 = int(r, 2, 6);
          const half = int(r, 3, 9);
          const n6 = pickFrom(r, [6, 8, 10]);
          return [
            num(`Điền số: ${frac(a, b)} = ?/${b * m}`, a * m, `${b} × ${m} = ${b * m}, nên tử cũng nhân ${m}: ${a} × ${m} = ${a * m}.`),
            num(`Điền số: ${frac(c, d)} = ${c * m2}/?`, d * m2, `${c} × ${m2} = ${c * m2}, nên mẫu cũng nhân ${m2}: ${d} × ${m2} = ${d * m2}.`),
            mc(r, `Rút gọn ${frac(e * m3, f * m3)} thành phân số tối giản.`, frac(e, f), [m3 % 2 === 0 ? frac((e * m3) / 2, (f * m3) / 2) : frac(e * m3, f), frac(f, e), frac(e + 1, f + 1), frac(e, f * m3)], `Chia cả tử và mẫu cho ${m3}: ${frac(e, f)}.`),
            mc(r, 'Phân số nào BẰNG 1/2?', frac(half, 2 * half), [frac(half, 2 * half + 1), frac(half + 1, 2 * half), frac(2 * half, half)], `${half} × 2 = ${2 * half}, nên ${frac(half, 2 * half)} = 1/2.`),
            num(`Hình A là băng giấy chia 2 phần, tô 1 phần. Hình B là băng giấy cùng cỡ chia ${n6} phần. Phải tô mấy phần ở hình B để phần tô bằng hình A?`, n6 / 2, `1/2 = ${n6 / 2}/${n6}: tô ${n6 / 2} phần.`, { figure: figBars([2, 1, 'A'], [n6, 0, 'B']) }),
          ];
        },
        open: 'Tìm 3 phân số bằng 2/3 và giải thích cách con tìm. Có thể vẽ hình để chứng minh không?',
      },
    ],
  },
  {
    week: 6,
    title: 'Ngân sách lì xì (tuần nhẹ)',
    lessons: [
      {
        id: 'chau-w6-1',
        week: 6,
        title: 'Đếm tiền lì xì',
        goal: 'Cộng nhanh các tờ tiền, đổi tờ lớn ra tờ nhỏ, đếm lại theo cách khác để chắc chắn.',
        minutes: 15,
        theory:
          'Các tờ tiền hay gặp khi lì xì: 10 000, 20 000, 50 000, 100 000, 200 000, 500 000 đồng.\n' +
          '**Mẹo cộng nhanh**: gom các tờ cùng loại trước (3 tờ 20 000 = 60 000), rồi gom thành tròn trăm nghìn.\n' +
          '**Đổi tờ**: 100 000 đồng = 2 tờ 50 000 = 5 tờ 20 000 = 10 tờ 10 000.\n' +
          'Đếm xong luôn **đếm lại bằng cách khác** để chắc chắn không sót tờ nào.',
        example: {
          problem: 'Châu được lì xì 2 tờ 50 000, 3 tờ 20 000 và 1 tờ 100 000 đồng. Châu có tất cả bao nhiêu tiền?',
          solution:
            '2 × 50 000 = 100 000; 3 × 20 000 = 60 000; 100 000 + 60 000 + 100 000 = 260 000 đồng.\n' +
            'Đếm lại cách khác: hai tờ 50 nghìn ghép thành 100 nghìn, thêm tờ 100 nghìn là 200 nghìn, thêm 60 nghìn là 260 nghìn.',
        },
        items: (r) => {
          const n50 = int(r, 1, 4), n20 = int(r, 1, 5), n10 = int(r, 1, 6), tot = 50 * n50 + 20 * n20 + 10 * n10;
          const k = int(r, 1, 5);
          const X = 10 * int(r, 15, 40), Y = 10 * int(r, 3, X / 10 - 5);
          const m20 = int(r, 1, 5), m50 = int(r, 1, 4), real = 20 * m20 + 50 * m50;
          const shown = real + [0, 0, 10, -10, 30][int(r, 0, 4)];
          const T = 100 * int(r, 1, 5);
          const kinds: Array<[number, string]> = [[50, '50 000'], [20, '20 000'], [10, '10 000']];
          const ci = int(r, 0, 2), [val, lab] = kinds[ci], [o1, l1] = kinds[(ci + 1) % 3], [o2, l2] = kinds[(ci + 2) % 3];
          return [
            num(
              `Châu được ${n50} tờ 50 000 đồng, ${n20} tờ 20 000 đồng và ${n10} tờ 10 000 đồng. Châu có tất cả bao nhiêu nghìn đồng?`,
              tot,
              `${n50} × 50 = ${50 * n50} nghìn; ${n20} × 20 = ${20 * n20} nghìn; ${n10} × 10 = ${10 * n10} nghìn. Tổng: ${50 * n50} + ${20 * n20} + ${10 * n10} = ${tot} nghìn đồng.`,
              { unit: 'nghìn đồng' },
            ),
            num(`Đổi ${k} tờ 100 000 đồng ra tờ 20 000 đồng thì được bao nhiêu tờ?`, 5 * k, `1 tờ 100 000 = 5 tờ 20 000 (vì 5 × 20 000 = 100 000). ${k} tờ đổi được ${k} × 5 = ${5 * k} tờ.`, { unit: 'tờ' }),
            num(
              `Châu có ${vnd(X)}, nhiều hơn em Hà ${vnd(Y)}. Cả hai chị em có bao nhiêu nghìn đồng?`,
              2 * X - Y,
              `Hà có ${X} − ${Y} = ${X - Y} nghìn. Cả hai: ${X} + ${X - Y} = ${2 * X - Y} nghìn đồng. Chú ý: đề hỏi CẢ HAI, không chỉ số tiền của Hà.`,
              { unit: 'nghìn đồng' },
            ),
            yesNo(
              `Bạn Mai đếm ${m20} tờ 20 000 đồng và ${m50} tờ 50 000 đồng, được ${vnd(shown)}. Mai đếm đúng không?`,
              shown === real,
              `${m20} × 20 = ${20 * m20} nghìn; ${m50} × 50 = ${50 * m50} nghìn; tổng ${real} nghìn = ${vnd(real)}. ` +
                (shown === real ? 'Mai đếm đúng.' : `Mai đếm ${shown > real ? 'thừa' : 'thiếu'} ${vnd(Math.abs(shown - real))}.`),
            ),
            mc(
              r,
              `Đổi ${vnd(T)} ra tiền lẻ. Cách nào đổi ĐÚNG?`,
              `${T / val} tờ ${lab}`,
              [`${T / val} tờ ${l1}`, `${T / val + 1} tờ ${lab}`, `${T / o2 - 1} tờ ${l2}`, `${T / o1 + 1} tờ ${l1}`],
              `${T} nghìn : ${val} nghìn = ${T / val} tờ. Các cách khác cộng lại không đúng ${T} nghìn đồng.`,
            ),
          ];
        },
        open: 'Con đếm lại số tiền ở câu 1 theo một cách khác (ví dụ gom thành từng 100 000 trước). Hai cách có ra cùng kết quả không?',
      },
      {
        id: 'chau-w6-2',
        week: 6,
        title: 'Chia lì xì thành 3 phần',
        goal: 'Chia tiền theo phân số: để dành, mua đồ cần thiết, chia sẻ; kiểm tra các phần cộng lại đủ.',
        minutes: 20,
        theory:
          'Một cách chia lì xì hay: **1/2 để dành**, **1/4 mua đồ học tập**, **1/4 chia sẻ** (tặng em, góp từ thiện…).\n' +
          'Tìm 1/4 của một số: **chia cho 4**. Tìm 3/4: chia cho 4 rồi **nhân 3**.\n' +
          '**Kiểm tra**: các phần cộng lại phải đúng bằng số tiền ban đầu (các phân số cộng lại bằng 1).',
        example: {
          problem: 'Châu có 400 000 đồng: để dành 1/2, mua sách 1/4, chia sẻ 1/4. Mỗi phần bao nhiêu tiền?',
          solution: '1/2 của 400 000 là 200 000; 1/4 của 400 000 là 100 000. Kiểm tra: 200 000 + 100 000 + 100 000 = 400 000 ✔.',
          figure: figBar(4, 2, '1/2'),
        },
        items: (r) => {
          const T = 40 * int(r, 3, 12);
          const T2 = 50 * int(r, 2, 8), sp = int(r, 1, 4), part = T2 / 5;
          const a = int(r, 3, 5), b = int(r, 1, 7 - a), share = 8 - a - b;
          const q = [int(r, 1, 3), int(r, 1, 2), int(r, 1, 2)], sq = q[0] + q[1] + q[2];
          return [
            num(`Châu được lì xì ${vnd(T)} và để dành 1/2 số tiền. Châu để dành bao nhiêu nghìn đồng?`, T / 2, `1/2 của ${T} nghìn: ${T} : 2 = ${T / 2} nghìn đồng.`, { unit: 'nghìn đồng' }),
            num(
              `Vẫn số tiền ${vnd(T)}, Châu dùng 1/4 để mua đồ học tập. Châu dùng bao nhiêu nghìn đồng?`,
              T / 4,
              `${T} : 4 = ${T / 4} nghìn. Phần chia sẻ cũng là 1/4 = ${T / 4} nghìn. Kiểm tra: ${T / 2} + ${T / 4} + ${T / 4} = ${T} ✔.`,
              { unit: 'nghìn đồng' },
            ),
            num(
              `Hà có ${T2} nghìn đồng, tiêu ${sp}/5 số tiền. Hà còn lại bao nhiêu nghìn đồng?`,
              T2 - part * sp,
              `1/5 số tiền: ${T2} : 5 = ${part} nghìn. Đã tiêu: ${part} × ${sp} = ${part * sp}; còn ${T2} − ${part * sp} = ${T2 - part * sp} nghìn. Cách khác: còn lại ${5 - sp}/5, tức là ${part} × ${5 - sp} = ${T2 - part * sp}.`,
              { unit: 'nghìn đồng' },
            ),
            num(
              `Tú chia lì xì: để dành ${a}/8, mua sách ${b}/8, phần còn lại để chia sẻ. Phần chia sẻ là ?/8 số tiền.`,
              share,
              `Cả số tiền là 8/8. 8 − ${a} − ${b} = ${share}, nên phần chia sẻ là ${share}/8.`,
            ),
            yesNo(
              `Kế hoạch: để dành ${q[0]}/4, mua đồ ${q[1]}/4, chia sẻ ${q[2]}/4 số tiền lì xì. Kế hoạch này có thực hiện được không?`,
              sq <= 4,
              `Cộng các phần: ${q[0]}/4 + ${q[1]}/4 + ${q[2]}/4 = ${sq}/4. ` +
                (sq <= 4 ? `${sq}/4 không vượt quá 4/4 (cả số tiền) nên thực hiện được${sq < 4 ? `, còn dư ${4 - sq}/4` : ''}.` : `${sq}/4 lớn hơn 4/4, tức là cần nhiều hơn số tiền đang có, nên không thực hiện được.`),
              ['Được', 'Không được'],
            ),
          ];
        },
        open: 'Con tự lập kế hoạch chia lì xì của con thành 3 phần: mỗi phần là phân số nào, bao nhiêu tiền? Kiểm tra lại tổng các phần có đúng bằng số tiền con có không.',
      },
      {
        id: 'chau-w6-3',
        week: 6,
        title: 'Mua sắm trong ngân sách',
        goal: 'Tính tiền phải trả, tiền còn lại; ước lượng trước khi mua; soát lỗi hóa đơn.',
        minutes: 20,
        theory:
          '**Tiền phải trả** = giá một món × số món. **Tiền còn lại** = tiền mang theo − tiền phải trả.\n' +
          'Trước khi mua: **ước lượng** bằng cách làm tròn giá (19 000 ≈ 20 000) để biết có đủ tiền không.\n' +
          'Sau khi mua: **soát hóa đơn** từng dòng, rồi soát dòng tổng.',
        example: {
          problem: 'Châu có 100 000 đồng, mua 3 quyển vở giá 12 000 đồng một quyển và 1 hộp bút giá 25 000 đồng. Châu còn lại bao nhiêu tiền?',
          solution: '3 × 12 000 = 36 000; 36 000 + 25 000 = 61 000; 100 000 − 61 000 = 39 000 đồng. Thử lại: 61 000 + 39 000 = 100 000 ✔.',
        },
        items: (r) => {
          const p = int(r, 8, 15), n = int(r, 2, 5), bx = int(r, 15, 35), tot = p * n + bx, B = tot <= 100 ? 100 : 200;
          const s = 5 * int(r, 3, 8), w = int(r, 2, 8), H = 10 * int(r, 2, 10), G = H + s * w;
          const M = int(r, 50, 150), pp = int(r, 6, 19), q = Math.floor(M / pp), rem = M % pp;
          const x = [int(r, 11, 29), int(r, 21, 39), int(r, 31, 49)], sx = x[0] + x[1] + x[2];
          const rx = x.map((v) => Math.round(v / 10) * 10), budget = 10 * int(r, Math.floor(sx / 10) - 1, Math.floor(sx / 10) + 2);
          const a = int(r, 2, 5), p1 = int(r, 8, 15), b = int(r, 2, 4), p2 = int(r, 5, 9), L1 = a * p1, L2 = b * p2;
          const err = int(r, 0, 3);
          const s1 = err === 0 ? L1 + 10 : L1, s2 = err === 1 ? L2 + b : L2, st = err === 2 ? s1 + s2 + 10 : s1 + s2;
          const where = ['Dòng bánh', 'Dòng sữa', 'Dòng tổng', 'Không sai chỗ nào'];
          return [
            num(
              `Châu mang ${vnd(B)}, mua ${n} quyển vở giá ${vnd(p)} một quyển và 1 hộp bút giá ${vnd(bx)}. Châu còn lại bao nhiêu nghìn đồng?`,
              B - tot,
              `Vở: ${n} × ${p} = ${p * n} nghìn. Cả vở và bút: ${p * n} + ${bx} = ${tot} nghìn. Còn lại: ${B} − ${tot} = ${B - tot} nghìn đồng.`,
              { unit: 'nghìn đồng' },
            ),
            num(
              `Châu muốn mua bộ màu giá ${G} nghìn đồng, đã có ${H} nghìn. Mỗi tuần Châu để dành thêm ${s} nghìn. Sau mấy tuần thì đủ tiền?`,
              w,
              `Còn thiếu: ${G} − ${H} = ${G - H} nghìn. Số tuần: ${G - H} : ${s} = ${w} tuần.`,
              { unit: 'tuần' },
            ),
            num(
              `Châu có ${M} nghìn đồng, mỗi cái kẹp tóc giá ${pp} nghìn đồng. Châu mua được nhiều nhất mấy cái?`,
              q,
              rem === 0
                ? `${M} : ${pp} = ${q}, vừa đủ tiền, không dư.`
                : `${M} : ${pp} = ${q} (dư ${rem}). Mua ${q} cái hết ${q * pp} nghìn, còn ${rem} nghìn không đủ mua thêm 1 cái.`,
              { unit: 'cái' },
            ),
            yesNo(
              `Ba món đồ giá ${x[0]} nghìn, ${x[1]} nghìn và ${x[2]} nghìn đồng. Châu có ${budget} nghìn đồng. Có đủ tiền mua cả 3 món không?`,
              budget >= sx,
              `Ước lượng: ${rx.join(' + ')} = ${rx[0] + rx[1] + rx[2]} nghìn. Tính đúng: ${x.join(' + ')} = ${sx} nghìn. ${budget >= sx ? `${budget} ≥ ${sx} nên đủ.` : `${budget} < ${sx} nên không đủ, thiếu ${sx - budget} nghìn.`}`,
              ['Đủ', 'Không đủ'],
            ),
            mc(
              r,
              `Hóa đơn: ${a} cái bánh × ${p1} nghìn = ${s1} nghìn; ${b} hộp sữa × ${p2} nghìn = ${s2} nghìn; tổng cộng ${st} nghìn. Hóa đơn sai ở đâu?`,
              where[err],
              [],
              `Bánh: ${a} × ${p1} = ${L1} nghìn. Sữa: ${b} × ${p2} = ${L2} nghìn. Tổng: ${L1} + ${L2} = ${L1 + L2} nghìn. ` +
                (err === 3 ? 'Hóa đơn đúng hết.' : `Chỗ sai: ${where[err].toLowerCase()}.`),
              { fixed: where },
            ),
          ];
        },
        open: 'Con lên danh sách 3 món muốn mua bằng tiền lì xì. Ước lượng tổng tiền trước, rồi tính chính xác. Ước lượng của con lệch bao nhiêu?',
      },
    ],
  },
  {
    week: 7,
    title: 'Cộng trừ phân số cùng mẫu, tìm lỗi',
    lessons: [
      {
        id: 'chau-w7-1',
        week: 7,
        title: 'Cộng phân số cùng mẫu',
        goal: 'Cộng hai, ba phân số cùng mẫu số; không cộng mẫu số; rút gọn kết quả.',
        minutes: 25,
        theory:
          'Hai phân số **cùng mẫu số**: cộng hai tử số, **giữ nguyên mẫu số**. a/b + c/b = (a + c)/b.\n' +
          'Ví dụ: 2/7 + 3/7 = 5/7. Nhìn băng giấy: 2 phần thêm 3 phần là 5 phần, mỗi phần vẫn là 1/7.\n' +
          '**Lỗi hay gặp**: cộng cả mẫu số (2/7 + 3/7 = 5/14 là SAI).\n' +
          'Kết quả rút gọn được thì **rút gọn**: 3/8 + 3/8 = 6/8 = 3/4.',
        example: {
          problem: '2/7 + 3/7 = ?',
          solution: 'Giữ mẫu 7, cộng tử: 2 + 3 = 5 → 5/7. Trên hình: băng giấy 7 phần, tô 2 phần rồi tô thêm 3 phần, được 5 phần.',
          figure: figBar(7, 5, '5/7'),
        },
        items: (r) => {
          const b = int(r, 5, 12), a = int(r, 1, b - 2), c = int(r, 1, b - 1 - a);
          const b2 = int(r, 5, 11), a2 = int(r, 1, b2 - 2), c2 = int(r, 1, b2 - 1 - a2);
          const b3 = int(r, 7, 12), a3 = int(r, 1, b3 - 3), c3 = int(r, 1, b3 - 1 - a3);
          const b4 = int(r, 6, 12), x = int(r, 1, b4 - 1), y = int(r, 1, b4 - 1), z = int(r, 1, b4 - 1);
          const b5 = pickFrom(r, [4, 6, 8, 10, 12]), s5 = 2 * int(r, 1, b5 / 2 - 1), k5 = int(r, 1, s5 - 1), g = gcd(s5, b5);
          return [
            num(`${frac(a, b)} + ${frac(c, b)} = ?/${b}`, a + c, `Giữ mẫu ${b}, cộng tử: ${a} + ${c} = ${a + c} → ${frac(a + c, b)}.`),
            mc(r, `${frac(a2, b2)} + ${frac(c2, b2)} = ?`, frac(a2 + c2, b2), [frac(a2 + c2, 2 * b2), frac(a2 + c2 + 1, b2), frac(a2 + c2, b2 + 1)], `Cùng mẫu ${b2}: ${a2} + ${c2} = ${a2 + c2}, giữ mẫu → ${frac(a2 + c2, b2)}. Không cộng mẫu số!`),
            num(
              `Ngày thứ nhất Châu đọc ${frac(a3, b3)} cuốn sách, ngày thứ hai đọc ${frac(c3, b3)} cuốn. Châu còn ?/${b3} cuốn chưa đọc.`,
              b3 - a3 - c3,
              `Hai ngày đọc: ${frac(a3, b3)} + ${frac(c3, b3)} = ${frac(a3 + c3, b3)}. Cả cuốn là ${frac(b3, b3)}, còn ${b3} − ${a3 + c3} = ${b3 - a3 - c3} → ${frac(b3 - a3 - c3, b3)} cuốn.`,
            ),
            num(`${frac(x, b4)} + ${frac(y, b4)} + ${frac(z, b4)} = ?/${b4}`, x + y + z, `Giữ mẫu ${b4}, cộng ba tử: ${x} + ${y} + ${z} = ${x + y + z} → ${frac(x + y + z, b4)}.`),
            mc(
              r,
              `Tính ${frac(k5, b5)} + ${frac(s5 - k5, b5)} và viết kết quả dưới dạng phân số tối giản.`,
              frac(s5 / g, b5 / g),
              [frac(s5, b5), frac(s5, 2 * b5), frac(s5 / g, b5)],
              `${k5} + ${s5 - k5} = ${s5} → ${frac(s5, b5)}. ${s5} và ${b5} cùng chia hết cho ${g}: ${frac(s5, b5)} = ${frac(s5 / g, b5 / g)}.`,
            ),
          ];
        },
        open: 'Bạn Tú làm 2/7 + 3/7 = 5/14. Con vẽ băng giấy để giải thích cho Tú vì sao sai. Tìm thêm một cách nữa để thấy 5/14 vô lý (gợi ý: 5/14 bé hơn hay lớn hơn 2/7?).',
      },
      {
        id: 'chau-w7-2',
        week: 7,
        title: 'Trừ phân số cùng mẫu',
        goal: 'Trừ hai phân số cùng mẫu; tính 1 trừ một phân số; thử lại bằng phép cộng.',
        minutes: 25,
        theory:
          'Trừ hai phân số cùng mẫu: **lấy tử trừ tử, giữ nguyên mẫu**. 5/8 − 2/8 = 3/8.\n' +
          '**1 = b/b**: muốn tính 1 − 3/8 thì viết 1 = 8/8, rồi 8/8 − 3/8 = 5/8.\n' +
          '**Thử lại** phép trừ bằng phép cộng: 3/8 + 2/8 = 5/8 ✔.',
        example: {
          problem: '1 − 3/8 = ?',
          solution: 'Viết 1 = 8/8. 8/8 − 3/8 = 5/8. Thử lại: 5/8 + 3/8 = 8/8 = 1 ✔.',
          figure: figBar(8, 5, '5/8'),
        },
        items: (r) => {
          const b = int(r, 5, 12), a = int(r, 2, b - 1), c = int(r, 1, a - 1);
          const b2 = int(r, 4, 12), a2 = int(r, 1, b2 - 1);
          const b3 = int(r, 6, 12), c3 = int(r, 3, b3), a3 = int(r, 1, c3 - 1);
          const b4 = int(r, 6, 12), a4 = int(r, 2, b4 - 1), c4 = int(r, 1, Math.min(a4 - 1, b4 - a4));
          const b5 = int(r, 6, 12), a5 = int(r, 3, b5), c5 = int(r, 1, a5 - 1), d5 = int(r, 1, b5 - 1);
          return [
            num(`${frac(a, b)} − ${frac(c, b)} = ?/${b}`, a - c, `Giữ mẫu ${b}, trừ tử: ${a} − ${c} = ${a - c} → ${frac(a - c, b)}. Thử lại: ${frac(a - c, b)} + ${frac(c, b)} = ${frac(a, b)} ✔.`),
            mc(r, `1 − ${frac(a2, b2)} = ?`, frac(b2 - a2, b2), [frac(a2, b2), frac(b2 - a2 + 1, b2), frac(b2 - a2, 2 * b2)], `1 = ${frac(b2, b2)}; ${b2} − ${a2} = ${b2 - a2} → ${frac(b2 - a2, b2)}.`),
            num(`Điền số: ?/${b3} + ${frac(a3, b3)} = ${frac(c3, b3)}`, c3 - a3, `Số cần tìm = ${frac(c3, b3)} − ${frac(a3, b3)} = ${frac(c3 - a3, b3)}. Thử lại: ${c3 - a3} + ${a3} = ${c3} ✔.`),
            num(
              `Mảnh vườn nhà bà: ${frac(a4, b4)} diện tích trồng rau, ${frac(c4, b4)} diện tích trồng hoa. Phần trồng rau nhiều hơn phần trồng hoa ?/${b4} mảnh vườn.`,
              a4 - c4,
              `${frac(a4, b4)} − ${frac(c4, b4)} = ${frac(a4 - c4, b4)}. Chú ý: đề hỏi NHIỀU HƠN bao nhiêu nên làm phép trừ.`,
            ),
            cmp(`So sánh: ${frac(a5, b5)} − ${frac(c5, b5)} ? ${frac(d5, b5)}`, a5 - c5, d5, `${frac(a5, b5)} − ${frac(c5, b5)} = ${frac(a5 - c5, b5)}. Cùng mẫu ${b5}, so sánh tử ${a5 - c5} và ${d5}.`),
          ];
        },
        open: 'Con tính 1 − 3/8 − 2/8 bằng 2 cách: trừ lần lượt, hoặc cộng 3/8 + 2/8 trước rồi lấy 1 trừ đi. Cách nào nhanh hơn? Vì sao hai cách ra cùng kết quả?',
      },
      {
        id: 'chau-w7-3',
        week: 7,
        title: 'Thám tử tìm lỗi phân số',
        goal: 'Soát bài cộng trừ phân số theo 3 bước: mẫu số, tử số, rút gọn.',
        minutes: 25,
        theory:
          'Khi soát bài phân số, con kiểm tra **3 chỗ**:\n' +
          '① Mẫu số có được **giữ nguyên** không (không cộng, không trừ mẫu)?\n' +
          '② Tử số tính **đúng** chưa?\n' +
          '③ Kết quả **rút gọn** được nữa không?\n' +
          'Mẹo: thử lại phép trừ bằng phép cộng; tổng phải lớn hơn mỗi số hạng.',
        example: {
          problem: 'Bạn Nam làm: 7/9 − 2/9 = 5/0. Nam sai ở đâu?',
          solution: 'Nam lấy mẫu trừ mẫu: 9 − 9 = 0. Mẫu số phải giữ nguyên: 7/9 − 2/9 = 5/9. Thử lại: 5/9 + 2/9 = 7/9 ✔.',
        },
        items: (r) => {
          const nm = NAMES[int(r, 0, NAMES.length - 1)];
          const b = int(r, 5, 11), a = int(r, 1, b - 2), c = int(r, 1, b - 1 - a), t = int(r, 0, 2);
          const shown = t === 0 ? frac(a + c, 2 * b) : t === 1 ? frac(a + c + (r() < 0.5 ? 1 : -1), b) : frac(a + c, b);
          const kinds = ['Cộng cả mẫu số', 'Tính sai tử số', 'Không có lỗi'];
          const b2 = int(r, 5, 12), a2 = int(r, 3, b2 - 1), c2 = int(r, 1, a2 - 1), ok = r() < 0.5;
          const sh2 = ok ? a2 - c2 : a2 - c2 === 1 ? 2 : a2 - c2 + (r() < 0.5 ? 1 : -1);
          const b3 = int(r, 5, 12), a3 = int(r, 1, b3 - 2), c3 = int(r, 1, b3 - 1 - a3);
          const b4 = pickFrom(r, [6, 8, 9, 10, 12]), s4 = int(r, 2, b4 - 1), k4 = int(r, 1, s4 - 1), g4 = gcd(s4, b4);
          const b5 = int(r, 6, 12), a5 = int(r, 1, b5 - 1), c5 = int(r, 1, b5 - 1), d5 = int(r, 1, a5 + c5 - 1);
          return [
            mc(
              r,
              `Bạn ${nm} làm: ${frac(a, b)} + ${frac(c, b)} = ${shown}. Bạn ấy sai ở đâu?`,
              kinds[t],
              [],
              `Đúng là: giữ mẫu ${b}, cộng tử ${a} + ${c} = ${a + c} → ${frac(a + c, b)}. ` +
                (t === 0 ? `Bạn đã cộng cả mẫu ${b} + ${b} = ${2 * b}.` : t === 1 ? `Bạn viết tử là ${shown.split('/')[0]}, sai.` : 'Bạn làm đúng.'),
              { fixed: kinds },
            ),
            yesNo(
              `${frac(a2, b2)} − ${frac(c2, b2)} = ${frac(sh2, b2)}. Đúng hay sai?`,
              ok,
              `${a2} − ${c2} = ${a2 - c2} → ${frac(a2 - c2, b2)}. Thử lại: ${frac(a2 - c2, b2)} + ${frac(c2, b2)} = ${frac(a2, b2)}. ${ok ? 'Phép tính đúng.' : `Viết ${frac(sh2, b2)} là sai.`}`,
            ),
            num(
              `Bạn Lan viết: ${frac(a3, b3)} + ${frac(c3, b3)} = ${frac(a3 + c3, 2 * b3)}. Con sửa lại: kết quả đúng là ?/${b3}`,
              a3 + c3,
              `Lan đã cộng cả mẫu số. Đúng: giữ mẫu ${b3}, tử ${a3} + ${c3} = ${a3 + c3} → ${frac(a3 + c3, b3)}.`,
            ),
            mc(
              r,
              `Đề yêu cầu viết kết quả tối giản. Bạn Phúc làm: ${frac(k4, b4)} + ${frac(s4 - k4, b4)} = ${frac(s4, b4)} rồi dừng lại. Phúc còn thiếu bước nào?`,
              g4 > 1 ? 'Rút gọn kết quả' : 'Không thiếu bước nào',
              [],
              g4 > 1
                ? `${s4} và ${b4} cùng chia hết cho ${g4}: ${frac(s4, b4)} = ${frac(s4 / g4, b4 / g4)}. Phúc cần rút gọn.`
                : `${s4} và ${b4} không cùng chia hết cho số nào lớn hơn 1, nên ${frac(s4, b4)} đã tối giản.`,
              { fixed: ['Rút gọn kết quả', 'Không thiếu bước nào'] },
            ),
            num(
              `Tính: ${frac(a5, b5)} + ${frac(c5, b5)} − ${frac(d5, b5)} = ?/${b5}`,
              a5 + c5 - d5,
              `Giữ mẫu ${b5}: ${a5} + ${c5} − ${d5} = ${a5 + c5 - d5} → ${frac(a5 + c5 - d5, b5)}. Kiểm tra: ${frac(a5 + c5 - d5, b5)} + ${frac(d5, b5)} = ${frac(a5 + c5, b5)} ✔.`,
            ),
          ];
        },
        open: 'Con tự đặt 1 phép cộng hoặc trừ phân số có "bẫy" (lỗi sai khó thấy) để đố Tú và Hà, rồi viết lời giải thích vì sao sai và cách sửa.',
      },
    ],
  },
  {
    week: 8,
    title: 'Góc, chu vi hình ghép',
    lessons: [
      {
        id: 'chau-w8-1',
        week: 8,
        title: 'Góc nhọn, góc vuông, góc tù, góc bẹt',
        goal: 'Nhận biết 4 loại góc theo số đo; tính góc còn lại khi chia góc vuông, góc bẹt.',
        minutes: 25,
        theory:
          'Đơn vị đo góc là **độ** (°). Dùng thước đo góc hoặc ê-ke để kiểm tra.\n' +
          '• **Góc nhọn**: bé hơn góc vuông (bé hơn 90°).\n' +
          '• **Góc vuông**: bằng 90°.\n' +
          '• **Góc tù**: lớn hơn 90°, bé hơn 180°.\n' +
          '• **Góc bẹt**: bằng 180° (hai cạnh nằm trên một đường thẳng). Góc bẹt = 2 góc vuông.',
        example: {
          problem: 'Lúc 3 giờ đúng, kim giờ và kim phút tạo thành góc gì?',
          solution: 'Kim phút chỉ số 12, kim giờ chỉ số 3. Giữa 2 số liền nhau trên mặt đồng hồ là 30°, từ 12 đến 3 có 3 khoảng: 3 × 30° = 90°, góc vuông.',
          figure: figClock(3),
        },
        items: (r) => {
          const TY = ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'];
          const t = int(r, 0, 3), deg = [5 * int(r, 2, 16), 90, 5 * int(r, 19, 35), 180][t];
          const h = int(r, 1, 11), k = Math.min(h, 12 - h), ang = 30 * k, tc = k < 3 ? 0 : k === 3 ? 1 : k < 6 ? 2 : 3;
          const x3 = 5 * int(r, 4, 32), x4 = 5 * int(r, 3, 15), big = 5 * int(r, 19, 35);
          const facts: Array<[string, boolean, string]> = [
            [`Góc ${big}° là góc nhọn.`, false, `${big}° lớn hơn 90° và bé hơn 180° nên là góc tù.`],
            ['Góc bẹt bằng 2 góc vuông.', true, '90° + 90° = 180° = góc bẹt.'],
            ['Hình chữ nhật có 4 góc vuông.', true, 'Mỗi góc của hình chữ nhật đều bằng 90°.'],
            ['Góc tù lớn hơn góc bẹt.', false, 'Góc tù bé hơn 180°, còn góc bẹt bằng 180°.'],
            ['Lúc 6 giờ đúng, hai kim đồng hồ tạo thành góc bẹt.', true, 'Kim phút chỉ 12, kim giờ chỉ 6: hai kim nằm trên một đường thẳng, 6 × 30° = 180°.'],
            [`Góc ${big}° bé hơn góc vuông.`, false, `${big}° > 90° nên lớn hơn góc vuông.`],
          ];
          const [fs, fv, fe] = facts[int(r, 0, facts.length - 1)];
          return [
            mc(r, `Góc trong hình có số đo ${deg}°. Đó là góc gì?`, TY[t], [], `${deg}°: ${t === 0 ? 'bé hơn 90° → góc nhọn' : t === 1 ? 'bằng 90° → góc vuông' : t === 2 ? 'lớn hơn 90°, bé hơn 180° → góc tù' : 'bằng 180° → góc bẹt'}.`, {
              fixed: TY,
              figure: figAngle(deg),
            }),
            mc(r, `Lúc ${h} giờ đúng, kim giờ và kim phút tạo thành góc gì?`, TY[tc], [], `Từ số 12 đến số ${h} (đi đường ngắn) có ${k} khoảng, mỗi khoảng 30°: ${k} × 30° = ${ang}° → ${TY[tc].toLowerCase()}.`, {
              fixed: TY,
              figure: figClock(h),
            }),
            num(`Một góc bẹt được chia thành 2 góc. Một góc bằng ${x3}°. Góc kia bằng bao nhiêu độ?`, 180 - x3, `Góc bẹt = 180°. Góc kia: 180° − ${x3}° = ${180 - x3}°.`, { unit: '°' }),
            num(`Một góc vuông được chia thành 2 góc. Một góc bằng ${x4}°. Góc kia bằng bao nhiêu độ?`, 90 - x4, `Góc vuông = 90°. Góc kia: 90° − ${x4}° = ${90 - x4}°.`, { unit: '°' }),
            yesNo(`Tìm lỗi: "${fs}" Câu này đúng hay sai?`, fv, fe),
          ];
        },
        open: 'Con tìm trong nhà 1 góc nhọn, 1 góc vuông, 1 góc tù (ví dụ: kéo mở hé, góc bàn, cánh cửa mở rộng). Vẽ lại và giải thích vì sao con xếp như vậy. Con kiểm tra bằng cách nào?',
      },
      {
        id: 'chau-w8-2',
        week: 8,
        title: 'Chu vi hình chữ L',
        goal: 'Tính chu vi hình ghép bằng 2 cách: cộng đủ các cạnh và "dời cạnh" thành hình chữ nhật.',
        minutes: 30,
        theory:
          '**Chu vi** = tổng độ dài các cạnh bao quanh hình.\n' +
          'Hình chữ L (hình chữ nhật bị khuyết một góc): **dời 2 cạnh** ở chỗ khuyết ra ngoài thì được hình chữ nhật lớn. Vì vậy **chu vi hình L = chu vi hình chữ nhật bao ngoài** = (dài + rộng) × 2.\n' +
          'Cách 2 để kiểm tra: cộng lần lượt cả **6 cạnh**, nhớ tìm đủ các cạnh chưa ghi số.',
        example: {
          problem: 'Hình chữ L là hình chữ nhật 10 cm × 6 cm bị khuyết một góc 4 cm × 2 cm. Tính chu vi.',
          solution: 'Cách 1 (dời cạnh): chu vi bằng hình chữ nhật 10 × 6: (10 + 6) × 2 = 32 cm.\nCách 2 (cộng 6 cạnh): 10 + 4 + 4 + 2 + 6 + 6 = 32 cm ✔.',
          figure: figL(10, 6, 4, 2, ['6 cm', '2 cm', '4 cm', '4 cm', '10 cm', '6 cm']),
        },
        items: (r) => {
          const L = () => {
            const W = int(r, 8, 20), H = int(r, 5, 14);
            return { W, H, cw: int(r, 2, W - 3), ch: int(r, 2, H - 2) };
          };
          const all = (o: { W: number; H: number; cw: number; ch: number }) => [`${o.W - o.cw} cm`, `${o.ch} cm`, `${o.cw} cm`, `${o.H - o.ch} cm`, `${o.W} cm`, `${o.H} cm`];
          const A = L(), B = L(), C = L(), E = L();
          const a = int(r, 6, 15), b = int(r, 2, 5);
          const v = int(r, 0, 2), opts = ['Quên 2 cạnh chỗ khuyết', 'Cộng thừa 2 cạnh chỗ khuyết', 'Khôi làm đúng'];
          const PE = 2 * (E.W + E.H);
          const work = [
            `${E.W} + ${E.H} + ${E.W - E.cw} + ${E.H - E.ch} = ${PE - E.cw - E.ch} cm`,
            `(${E.W} + ${E.H}) × 2 + ${E.cw} + ${E.ch} = ${PE + E.cw + E.ch} cm`,
            `${E.W} + ${E.H - E.ch} + ${E.cw} + ${E.ch} + ${E.W - E.cw} + ${E.H} = ${PE} cm`,
          ][v];
          return [
            num(
              'Tính chu vi hình chữ L.',
              2 * (A.W + A.H),
              `Cộng 6 cạnh: ${A.W} + ${A.H - A.ch} + ${A.cw} + ${A.ch} + ${A.W - A.cw} + ${A.H} = ${2 * (A.W + A.H)} cm. Cách nhanh: (${A.W} + ${A.H}) × 2 = ${2 * (A.W + A.H)} cm.`,
              { unit: 'cm', figure: figL(A.W, A.H, A.cw, A.ch, all(A)) },
            ),
            num(
              'Hai cạnh ở chỗ khuyết không ghi số đo. Tính chu vi hình chữ L.',
              2 * (B.W + B.H),
              `Dời 2 cạnh chỗ khuyết ra ngoài được hình chữ nhật ${B.W} cm × ${B.H} cm: (${B.W} + ${B.H}) × 2 = ${2 * (B.W + B.H)} cm.`,
              { unit: 'cm', figure: figL(B.W, B.H, B.cw, B.ch, [`${B.W - B.cw} cm`, null, null, `${B.H - B.ch} cm`, `${B.W} cm`, `${B.H} cm`]) },
            ),
            num(
              'Cạnh khuyết nằm ngang (chỗ có dấu ?) dài bao nhiêu xăng-ti-mét?',
              C.cw,
              `Cạnh đáy = cạnh trên + cạnh khuyết ngang. ${C.W} − ${C.W - C.cw} = ${C.cw} cm.`,
              { unit: 'cm', figure: figL(C.W, C.H, C.cw, C.ch, [`${C.W - C.cw} cm`, `${C.ch} cm`, '?', `${C.H - C.ch} cm`, `${C.W} cm`, `${C.H} cm`]) },
            ),
            num(
              `Hai hình chữ nhật giống nhau, mỗi hình dài ${a} cm, rộng ${b} cm, ghép sát cạnh dài với nhau thành một hình chữ nhật mới. Tính chu vi hình mới.`,
              2 * (a + 2 * b),
              `Hình mới dài ${a} cm, rộng ${b} × 2 = ${2 * b} cm: (${a} + ${2 * b}) × 2 = ${2 * (a + 2 * b)} cm. Cách 2: tổng chu vi 2 hình là ${4 * (a + b)} cm, bỏ 2 cạnh chung ${a} cm: ${4 * (a + b)} − ${2 * a} = ${2 * (a + 2 * b)} cm.`,
              { unit: 'cm' },
            ),
            mc(
              r,
              `Bạn Khôi tính chu vi hình chữ L trong hình: ${work}. Khôi làm đúng hay sai ở đâu?`,
              opts[v],
              [],
              `Chu vi đúng: (${E.W} + ${E.H}) × 2 = ${PE} cm. ` +
                (v === 0 ? `Khôi quên 2 cạnh chỗ khuyết ${E.cw} cm và ${E.ch} cm.` : v === 1 ? `Khôi đã dời cạnh rồi lại cộng thêm ${E.cw} cm và ${E.ch} cm lần nữa.` : 'Khôi cộng đủ 6 cạnh, đúng.'),
              { fixed: opts, figure: figL(E.W, E.H, E.cw, E.ch, all(E)) },
            ),
          ];
        },
        open: 'Con tính chu vi hình ở câu 1 bằng cả 2 cách (cộng 6 cạnh và dời cạnh). Giải thích bằng hình vẽ vì sao 2 cách ra cùng kết quả.',
      },
      {
        id: 'chau-w8-3',
        week: 8,
        title: 'Ghép và cắt hình: chu vi thay đổi thế nào?',
        goal: 'Biết ghép hình làm mất cạnh chung, cắt hình làm thêm cạnh; tính chu vi hình có khe.',
        minutes: 30,
        theory:
          '• **Ghép** 2 hình sát nhau: cạnh chung nằm bên trong, **không tính** vào chu vi → chu vi mới = tổng 2 chu vi − 2 × cạnh chung.\n' +
          '• **Cắt** 1 hình thành 2 hình: tổng chu vi 2 hình mới = chu vi cũ + 2 × đường cắt.\n' +
          '• Hình có **khe khoét vào** từ một cạnh: chu vi tăng thêm 2 lần độ sâu của khe.',
        example: {
          problem: 'Ghép 2 hình vuông cạnh 5 cm thành hình chữ nhật. Tính chu vi hình chữ nhật.',
          solution: 'Cách 1: hình chữ nhật dài 10 cm, rộng 5 cm: (10 + 5) × 2 = 30 cm.\nCách 2: 2 hình vuông có tổng chu vi 20 + 20 = 40 cm, bỏ 2 cạnh chung 5 cm: 40 − 10 = 30 cm ✔.',
          figure: figSquaresRow(2),
        },
        items: (r) => {
          const n = int(r, 3, 6), a = int(r, 2, 9);
          const W2 = int(r, 8, 20), H2 = int(r, 4, 12);
          const a1 = int(r, 3, 9), a2 = int(r, 3, 9), h = int(r, 2, 8);
          const W = int(r, 10, 20), H = int(r, 6, 12), cw = int(r, 2, W - 4), d = int(r, 1, H - 2);
          const s5 = int(r, 3, 12), right = r() < 0.5, said = right ? 6 * s5 : 8 * s5;
          return [
            num(
              `${n} hình vuông cạnh ${a} cm xếp sát nhau thành một hàng. Tính chu vi hình mới.`,
              2 * (n * a + a),
              `Hình mới là hình chữ nhật dài ${n} × ${a} = ${n * a} cm, rộng ${a} cm: (${n * a} + ${a}) × 2 = ${2 * (n * a + a)} cm.`,
              { unit: 'cm', figure: figSquaresRow(n) },
            ),
            num(
              `Hình chữ nhật dài ${W2} cm, rộng ${H2} cm được cắt theo một đường thẳng song song với chiều rộng thành 2 hình chữ nhật nhỏ. Tổng chu vi 2 hình nhỏ là bao nhiêu?`,
              2 * (W2 + H2) + 2 * H2,
              `Chu vi cũ: (${W2} + ${H2}) × 2 = ${2 * (W2 + H2)} cm. Đường cắt dài ${H2} cm, mỗi hình nhỏ có thêm 1 cạnh ${H2} cm: ${2 * (W2 + H2)} + ${H2} × 2 = ${2 * (W2 + H2) + 2 * H2} cm.`,
              { unit: 'cm' },
            ),
            num(
              `Hình A dài ${a1} cm, rộng ${h} cm; hình B dài ${a2} cm, rộng ${h} cm. Ghép sát cạnh ${h} cm của hai hình thành hình chữ nhật mới. Tính chu vi hình mới.`,
              2 * (a1 + a2 + h),
              `Cách 1: hình mới dài ${a1} + ${a2} = ${a1 + a2} cm, rộng ${h} cm: (${a1 + a2} + ${h}) × 2 = ${2 * (a1 + a2 + h)} cm. Cách 2: ${2 * (a1 + h)} + ${2 * (a2 + h)} − ${h} × 2 = ${2 * (a1 + a2 + h)} cm.`,
              { unit: 'cm' },
            ),
            num(
              'Tấm bìa hình chữ nhật bị khoét một khe ở giữa cạnh trên (xem hình). Tính chu vi tấm bìa.',
              2 * (W + H) + 2 * d,
              `Các đoạn nằm ngang ở cạnh trên (kể cả đáy khe) cộng lại bằng ${W} cm, nên phần còn lại như hình chữ nhật: (${W} + ${H}) × 2 = ${2 * (W + H)} cm. Thêm 2 cạnh của khe, mỗi cạnh ${d} cm: ${2 * (W + H)} + ${2 * d} = ${2 * (W + H) + 2 * d} cm.`,
              { unit: 'cm', figure: figU(W, H, cw, d) },
            ),
            yesNo(
              `Bạn Thảo nói: "Ghép 2 hình vuông cạnh ${s5} cm thành hình chữ nhật thì chu vi hình mới là ${said} cm." Thảo nói đúng không?`,
              right,
              `Hình chữ nhật dài ${2 * s5} cm, rộng ${s5} cm: (${2 * s5} + ${s5}) × 2 = ${6 * s5} cm. ${right ? 'Thảo đúng.' : `${8 * s5} cm là tổng chu vi 2 hình vuông, Thảo quên bỏ 2 cạnh chung.`}`,
            ),
          ];
        },
        open: 'Con cắt 4 hình vuông giấy bằng nhau, thử xếp thành các hình khác nhau (ghép sát cạnh). Hình nào có chu vi nhỏ nhất, hình nào lớn nhất? Giải thích vì sao.',
      },
    ],
  },
  {
    week: 9,
    title: 'Sơ đồ cây',
    lessons: [
      {
        id: 'chau-w9-1',
        week: 9,
        title: 'Sơ đồ cây: chọn trang phục, chọn món',
        goal: 'Vẽ sơ đồ cây để liệt kê đủ mọi cách, đếm bằng phép nhân.',
        minutes: 25,
        theory:
          '**Sơ đồ cây** giúp liệt kê **mọi cách** mà không sót, không trùng.\n' +
          'Bước 1: vẽ các nhánh cho lựa chọn thứ nhất (ví dụ 3 áo).\n' +
          'Bước 2: từ **mỗi** nhánh, vẽ các nhánh cho lựa chọn thứ hai (ví dụ 2 chân váy).\n' +
          'Đếm số **ngọn** (nhánh cuối): 3 × 2 = 6 cách. Có thêm lựa chọn thứ ba thì **nhân tiếp**.',
        example: {
          problem: 'Châu có 3 áo (đỏ, xanh, trắng) và 2 chân váy (đen, kẻ). Có bao nhiêu cách chọn 1 áo và 1 chân váy?',
          solution: 'Mỗi áo đi với 2 chân váy: 2 + 2 + 2 = 6 cách, tức là 3 × 2 = 6. Sơ đồ cây có 6 ngọn.',
          figure: figTree(3, 2, ['Đỏ', 'Xanh', 'Trắng'], [['Đen', 'Kẻ'], ['Đen', 'Kẻ'], ['Đen', 'Kẻ']]),
        },
        items: (r) => {
          const a = int(r, 2, 5), b = int(r, 2, 4);
          const a2 = int(r, 2, 4), b2 = int(r, 2, 3);
          const m = int(r, 2, 3), d = int(r, 2, 3), t = int(r, 2, 3);
          const a4 = int(r, 2, 5), b4 = int(r, 3, 5);
          const a5 = int(r, 2, 6), b5 = int(r, 2, 6);
          return [
            num(`Châu có ${a} chiếc áo và ${b} chiếc quần. Có bao nhiêu cách chọn 1 áo và 1 quần?`, a * b, `Mỗi áo đi với ${b} quần, có ${a} áo: ${a} × ${b} = ${a * b} cách.`, { unit: 'cách' }),
            num('Sơ đồ cây biểu diễn cách chọn 1 món ăn sáng và 1 đồ uống. Có bao nhiêu cách chọn?', a2 * b2, `Có ${a2} nhánh đầu, mỗi nhánh tách ${b2} nhánh: ${a2} × ${b2} = ${a2 * b2} ngọn, tức là ${a2 * b2} cách.`, {
              unit: 'cách',
              figure: figTree(a2, b2),
            }),
            num(
              `Thực đơn có ${m} món chính, ${d} đồ uống và ${t} món tráng miệng. Chọn mỗi loại 1 thứ thì có bao nhiêu cách?`,
              m * d * t,
              `Món chính × đồ uống: ${m} × ${d} = ${m * d} cách; mỗi cách lại có ${t} món tráng miệng: ${m * d} × ${t} = ${m * d * t} cách.`,
              { unit: 'cách' },
            ),
            mc(
              r,
              `Bạn Dũng nói: "Có ${a4} chiếc áo và ${b4} chiếc quần thì có ${a4} + ${b4} = ${a4 + b4} cách chọn một bộ." Số cách đúng là bao nhiêu?`,
              `${a4 * b4} cách`,
              [`${a4 + b4} cách`, `${2 * (a4 + b4)} cách`, `${a4 * b4 - a4} cách`],
              `Dũng sai vì cộng. Mỗi áo đi với ${b4} quần nên phải nhân: ${a4} × ${b4} = ${a4 * b4} cách.`,
            ),
            num(`Có tất cả ${a5 * b5} cách chọn 1 áo và 1 quần. Biết có ${a5} chiếc áo. Có bao nhiêu chiếc quần?`, b5, `Số áo × số quần = ${a5 * b5}, nên số quần = ${a5 * b5} : ${a5} = ${b5}.`, { unit: 'chiếc' }),
          ];
        },
        open: 'Con vẽ sơ đồ cây cho trang phục đi chúc Tết của con (áo, quần hoặc váy, giày). Đếm số ngọn và kiểm tra lại bằng phép nhân.',
      },
      {
        id: 'chau-w9-2',
        week: 9,
        title: 'Lập số bằng sơ đồ cây',
        goal: 'Đếm các số lập được từ chữ số cho trước; chú ý chữ số 0 và chữ số được lặp.',
        minutes: 30,
        theory:
          'Lập số có các chữ số **khác nhau**: hàng cao nhất có mấy cách chọn? Mỗi cách đó, hàng tiếp theo **còn** mấy cách?\n' +
          '• Từ 1, 2, 3 lập số có 3 chữ số khác nhau: 3 × 2 × 1 = 6 số (123, 132, 213, 231, 312, 321).\n' +
          '• **Chú ý chữ số 0**: không đứng ở hàng cao nhất. Từ 0, 1, 2: hàng trăm chỉ có 2 cách → 2 × 2 × 1 = 4 số.\n' +
          '• Nếu chữ số **được lặp lại** thì hàng nào cũng có đủ số cách.',
        example: {
          problem: 'Từ 3 chữ số 2, 5, 7 lập được bao nhiêu số có 2 chữ số khác nhau?',
          solution: 'Hàng chục: 3 cách. Mỗi cách, hàng đơn vị còn 2 cách: 3 × 2 = 6 số: 25, 27, 52, 57, 72, 75.',
          figure: figTree(3, 2, ['2', '5', '7'], [['25', '27'], ['52', '57'], ['72', '75']]),
        },
        items: (r) => {
          const pick = (n: number, zero: boolean) => {
            const ds = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, zero ? n - 1 : n);
            return (zero ? [0, ...ds] : ds).sort((x, y) => x - y);
          };
          const n1 = int(r, 3, 5), d1 = pick(n1, false);
          const n2 = int(r, 3, 5), d2 = pick(n2, false);
          const n3 = int(r, 3, 5), d3 = pick(n3, true);
          const n4 = int(r, 2, 5), d4 = pick(n4, false);
          const z = r() < 0.5, d5 = pick(4, z), right5 = z ? 18 : 24;
          const opts = ['Quên rằng chữ số 0 không đứng đầu', 'Phải là 4 × 4 × 4', 'Hoa làm đúng'];
          return [
            num(`Từ các chữ số ${d1.join(', ')} lập được bao nhiêu số có 2 chữ số khác nhau?`, n1 * (n1 - 1), `Hàng chục: ${n1} cách; mỗi cách, hàng đơn vị còn ${n1 - 1} cách: ${n1} × ${n1 - 1} = ${n1 * (n1 - 1)} số.`, { unit: 'số' }),
            num(
              `Từ các chữ số ${d2.join(', ')} lập được bao nhiêu số có 3 chữ số khác nhau?`,
              n2 * (n2 - 1) * (n2 - 2),
              `Hàng trăm: ${n2} cách; hàng chục còn ${n2 - 1}; hàng đơn vị còn ${n2 - 2}: ${n2} × ${n2 - 1} × ${n2 - 2} = ${n2 * (n2 - 1) * (n2 - 2)} số.`,
              { unit: 'số' },
            ),
            num(
              `Từ các chữ số ${d3.join(', ')} lập được bao nhiêu số có 3 chữ số khác nhau?`,
              (n3 - 1) * (n3 - 1) * (n3 - 2),
              `Hàng trăm không được là 0: ${n3 - 1} cách. Hàng chục: còn ${n3 - 1} chữ số (được dùng 0). Hàng đơn vị: còn ${n3 - 2}. ${n3 - 1} × ${n3 - 1} × ${n3 - 2} = ${(n3 - 1) * (n3 - 1) * (n3 - 2)} số.`,
              { unit: 'số' },
            ),
            num(
              `Từ các chữ số ${d4.join(', ')} lập được bao nhiêu số có 2 chữ số (các chữ số ĐƯỢC lặp lại, như 11)?`,
              n4 * n4,
              `Được lặp lại nên hàng chục có ${n4} cách, hàng đơn vị cũng có ${n4} cách: ${n4} × ${n4} = ${n4 * n4} số.`,
              { unit: 'số' },
            ),
            mc(
              r,
              `Từ 4 chữ số ${d5.join(', ')}, bạn Hoa nói lập được 4 × 3 × 2 = 24 số có 3 chữ số khác nhau. Hoa đúng hay sai ở đâu?`,
              z ? opts[0] : opts[2],
              [],
              z
                ? 'Hàng trăm không được là 0 nên chỉ có 3 cách: 3 × 3 × 2 = 18 số.'
                : `Không có chữ số 0, các chữ số khác nhau nên 4 × 3 × 2 = ${right5} số. Hoa đúng.`,
              { fixed: opts },
            ),
          ];
        },
        open: 'Con vẽ sơ đồ cây cho câu 3 (có chữ số 0), viết ra hết các số lập được, rồi đếm lại xem có đúng bằng kết quả phép nhân không.',
      },
      {
        id: 'chau-w9-3',
        week: 9,
        title: 'Sơ đồ cây: đường đi, đồng xu, chọn người',
        goal: 'Dùng sơ đồ cây cho bài đường đi qua trạm, tung đồng xu, chọn 2 người có thứ tự.',
        minutes: 30,
        theory:
          '• **Đường đi qua trạm**: từ A đến B có 3 đường, từ B đến C có 2 đường → đi từ A qua B đến C có 3 × 2 = 6 cách. Có thêm đường đi thẳng A → C thì **cộng thêm**.\n' +
          '• **Tung đồng xu** 1 lần: 2 kết quả (sấp S, ngửa N). Tung 2 lần: 2 × 2 = 4; 3 lần: 2 × 2 × 2 = 8.\n' +
          '• Chọn **lớp trưởng và lớp phó** từ 5 bạn: 5 cách chọn lớp trưởng, mỗi cách còn 4 cách chọn lớp phó → 5 × 4 = 20 cách.',
        example: {
          problem: 'Tung một đồng xu 2 lần. Liệt kê các kết quả có thể.',
          solution: 'SS, SN, NS, NN: 4 kết quả. Sơ đồ cây: lần 1 có 2 nhánh (S, N), mỗi nhánh lại tách 2 nhánh (S, N): 2 × 2 = 4.',
          figure: figTree(2, 2, ['S', 'N'], [['SS', 'SN'], ['NS', 'NN']]),
        },
        items: (r) => {
          const p = int(r, 2, 5), q = int(r, 2, 4);
          const p2 = int(r, 2, 4), q2 = int(r, 2, 4), d2 = int(r, 1, 3);
          const n3 = int(r, 2, 4);
          const n4 = int(r, 4, 9);
          const p5 = int(r, 2, 4), q5 = int(r, 2, 4), d5 = int(r, 2, 3);
          return [
            num(`Từ nhà đến chợ có ${p} con đường, từ chợ đến trường có ${q} con đường. Có bao nhiêu cách đi từ nhà qua chợ đến trường?`, p * q, `Mỗi đường đến chợ lại có ${q} đường đi tiếp: ${p} × ${q} = ${p * q} cách.`, { unit: 'cách' }),
            num(
              `Từ A đến B có ${p2} đường, từ B đến C có ${q2} đường, ngoài ra có ${d2} đường đi thẳng từ A đến C. Có tất cả bao nhiêu cách đi từ A đến C?`,
              p2 * q2 + d2,
              `Đi qua B: ${p2} × ${q2} = ${p2 * q2} cách. Đi thẳng: ${d2} cách. Tất cả: ${p2 * q2} + ${d2} = ${p2 * q2 + d2} cách.`,
              { unit: 'cách' },
            ),
            num(`Tung một đồng xu ${n3} lần liên tiếp. Có bao nhiêu kết quả có thể (ví dụ ${'SN'.repeat(n3).slice(0, n3)} là một kết quả)?`, 2 ** n3, `Mỗi lần tung có 2 kết quả: ${Array(n3).fill(2).join(' × ')} = ${2 ** n3} kết quả.`, {
              unit: 'kết quả',
            }),
            num(`Nhóm có ${n4} bạn. Chọn 1 bạn làm nhóm trưởng và 1 bạn khác làm nhóm phó. Có bao nhiêu cách chọn?`, n4 * (n4 - 1), `Nhóm trưởng: ${n4} cách; mỗi cách, nhóm phó còn ${n4 - 1} bạn: ${n4} × ${n4 - 1} = ${n4 * (n4 - 1)} cách.`, {
              unit: 'cách',
            }),
            mc(
              r,
              `Từ A đến B có ${p5} đường, từ B đến C có ${q5} đường, có ${d5} đường đi thẳng từ A đến C. Bạn Nam tính ${p5} × ${q5} × ${d5} = ${p5 * q5 * d5} cách đi từ A đến C. Số cách đúng là bao nhiêu?`,
              `${p5 * q5 + d5} cách`,
              [`${p5 * q5 * d5} cách`, `${p5 + q5 + d5} cách`, `${p5 * q5} cách`],
              `Đường thẳng A → C là cách đi khác, phải CỘNG thêm chứ không nhân: ${p5} × ${q5} + ${d5} = ${p5 * q5 + d5} cách.`,
            ),
          ];
        },
        open: 'Có 4 bạn chơi cờ, mỗi 2 bạn đấu với nhau đúng 1 trận. Có phải 4 × 3 = 12 trận không? Con liệt kê hoặc vẽ sơ đồ để tìm số trận đúng và giải thích chỗ bị đếm trùng.',
      },
    ],
  },
  {
    week: 10,
    title: 'Bài mở: thiết kế góc học tập theo diện tích',
    lessons: [
      {
        id: 'chau-w10-1',
        week: 10,
        title: 'Diện tích hình chữ nhật, hình vuông',
        goal: 'Tính diện tích, đổi m² và dm², phân biệt chu vi với diện tích.',
        minutes: 25,
        theory:
          '**Diện tích** là phần mặt phẳng bên trong hình (đo bằng cm², dm², m²). **Chu vi** là đường bao quanh (đo bằng cm, dm, m). Đừng nhầm hai thứ này!\n' +
          '• Hình chữ nhật: **S = dài × rộng** (cùng đơn vị đo).\n' +
          '• Hình vuông: **S = cạnh × cạnh**.\n' +
          '• 1 m² = 100 dm²; 1 dm² = 100 cm².',
        example: {
          problem: 'Mặt bàn học hình chữ nhật dài 12 dm, rộng 6 dm. Tính diện tích và chu vi mặt bàn.',
          solution: 'Diện tích: 12 × 6 = 72 dm². Chu vi: (12 + 6) × 2 = 36 dm. Hai kết quả khác đơn vị: dm² và dm.',
        },
        items: (r) => {
          const L = int(r, 8, 20), Wd = int(r, 4, L - 1);
          const k = int(r, 2, 9), mm = int(r, 5, 95);
          const s = int(r, 3, 12);
          const W = int(r, 8, 16), H = int(r, 5, 12), cw = int(r, 2, W - 3), ch = int(r, 2, H - 2);
          const a = int(r, 5, 15), b = int(r, 2, a - 1), v = int(r, 0, 2);
          const opts = ['Lan tính chu vi chứ không phải diện tích', 'Lan nhân sai', 'Lan làm đúng'];
          const work = [`(${a} + ${b}) × 2 = ${2 * (a + b)} cm²`, `${a} × ${b} = ${a * b + 10} cm²`, `${a} × ${b} = ${a * b} cm²`][v];
          return [
            num(`Mặt bàn hình chữ nhật dài ${L} dm, rộng ${Wd} dm. Tính diện tích mặt bàn.`, L * Wd, `S = ${L} × ${Wd} = ${L * Wd} dm².`, { unit: 'dm²' }),
            num(`${k} m² ${mm} dm² = ? dm²`, 100 * k + mm, `${k} m² = ${k * 100} dm²; ${k * 100} + ${mm} = ${100 * k + mm} dm².`, { unit: 'dm²' }),
            num(`Hình vuông có chu vi ${4 * s} cm. Tính diện tích hình vuông.`, s * s, `Cạnh: ${4 * s} : 4 = ${s} cm. Diện tích: ${s} × ${s} = ${s * s} cm².`, { unit: 'cm²' }),
            num(
              'Tính diện tích hình chữ L.',
              W * H - cw * ch,
              `Cách 1: hình chữ nhật lớn ${W} × ${H} = ${W * H} cm², bớt chỗ khuyết ${cw} × ${ch} = ${cw * ch} cm²: ${W * H} − ${cw * ch} = ${W * H - cw * ch} cm². ` +
                `Cách 2: cắt thành 2 hình chữ nhật: ${W - cw} × ${H} = ${(W - cw) * H} và ${cw} × ${H - ch} = ${cw * (H - ch)}; cộng lại ${W * H - cw * ch} cm².`,
              { unit: 'cm²', figure: figL(W, H, cw, ch, [`${W - cw} cm`, `${ch} cm`, `${cw} cm`, `${H - ch} cm`, `${W} cm`, `${H} cm`]) },
            ),
            mc(
              r,
              `Bạn Lan tính diện tích hình chữ nhật dài ${a} cm, rộng ${b} cm: ${work}. Lan làm đúng hay sai ở đâu?`,
              opts[v],
              [],
              `Diện tích đúng: ${a} × ${b} = ${a * b} cm². ` + (v === 0 ? `(${a} + ${b}) × 2 là công thức chu vi, đơn vị là cm.` : v === 1 ? `Lan nhân sai, ${a} × ${b} không bằng ${a * b + 10}.` : 'Lan làm đúng.'),
              { fixed: opts },
            ),
          ];
        },
        open: 'Con đo mặt bàn học của con, tính chu vi và diện tích. Viết rõ đơn vị của từng kết quả và giải thích cho Tú vì sao chu vi và diện tích khác đơn vị.',
      },
      {
        id: 'chau-w10-2',
        week: 10,
        title: 'Xếp đồ vào góc học tập',
        goal: 'Tính diện tích còn trống, số tấm thảm cần lát, chọn đồ vừa chỗ trống.',
        minutes: 30,
        theory:
          'Góc học tập là một hình chữ nhật trên sàn nhà. Khi đặt đồ vào:\n' +
          '**Diện tích còn trống** = diện tích góc − diện tích các đồ đặt trên sàn.\n' +
          '**Lát thảm ô vuông**: số tấm = số tấm theo chiều dài × số tấm theo chiều rộng (hoặc diện tích cần lát : diện tích 1 tấm).\n' +
          'Nhớ **đổi cùng đơn vị** trước khi tính: 1 m = 10 dm = 100 cm.',
        example: {
          problem: 'Góc học tập dài 20 dm, rộng 15 dm. Đặt bàn 10 dm × 5 dm và giá sách 8 dm × 3 dm. Diện tích sàn còn trống là bao nhiêu?',
          solution: 'Góc: 20 × 15 = 300 dm². Bàn: 10 × 5 = 50 dm². Giá sách: 8 × 3 = 24 dm². Còn trống: 300 − 50 − 24 = 226 dm².',
        },
        items: (r) => {
          const L = int(r, 15, 30), W = int(r, 12, Math.min(20, L)), d1 = int(r, 8, 12), d2 = int(r, 4, 6), s1 = int(r, 4, 8), s2 = int(r, 2, 4);
          const nl = int(r, 4, 8), nw = int(r, 3, nl);
          const a = int(r, 12, 15), b = int(r, 6, 8), ka = int(r, 1, 3), kb = int(r, 1, 3);
          const rl = int(r, 2, 3), rw = int(r, 1, 2), pr = 10 * int(r, 5, 15);
          const t = pickFrom(r, [2, 5]), BL = t * int(r, 4, 8), BW = t * int(r, 3, 6), ok = r() < 0.5;
          const said = ok ? (BL * BW) / (t * t) : (BL * BW) / t;
          return [
            num(
              `Góc học tập dài ${L} dm, rộng ${W} dm. Đặt bàn ${d1} dm × ${d2} dm và giá sách ${s1} dm × ${s2} dm. Diện tích sàn còn trống là bao nhiêu?`,
              L * W - d1 * d2 - s1 * s2,
              `Góc: ${L} × ${W} = ${L * W} dm². Bàn: ${d1 * d2} dm². Giá sách: ${s1 * s2} dm². Còn trống: ${L * W} − ${d1 * d2} − ${s1 * s2} = ${L * W - d1 * d2 - s1 * s2} dm².`,
              { unit: 'dm²' },
            ),
            num(
              `Lát kín góc học tập dài ${5 * nl} dm, rộng ${5 * nw} dm bằng các tấm thảm hình vuông cạnh 5 dm. Cần bao nhiêu tấm?`,
              nl * nw,
              `Theo chiều dài: ${5 * nl} : 5 = ${nl} tấm; theo chiều rộng: ${5 * nw} : 5 = ${nw} tấm; ${nl} × ${nw} = ${nl * nw} tấm. Cách 2: ${25 * nl * nw} dm² : 25 dm² = ${nl * nw} tấm.`,
              { unit: 'tấm' },
            ),
            mc(
              r,
              `Chỗ trống cạnh cửa sổ dài ${a} dm, rộng ${b} dm. Mẫu bàn nào đặt VỪA vào chỗ trống đó (không xoay)?`,
              `${a - ka} dm × ${b - kb} dm`,
              [`${a + ka} dm × ${b - 1} dm`, `${a - 1} dm × ${b + kb} dm`, `${a + 2} dm × ${b + 1} dm`],
              `Bàn vừa khi chiều dài không quá ${a} dm VÀ chiều rộng không quá ${b} dm. Chỉ có ${a - ka} dm × ${b - kb} dm thỏa cả hai điều kiện; các mẫu khác thừa ít nhất một chiều.`,
            ),
            num(
              `Tấm thảm đọc sách dài ${rl} m, rộng ${rw} m, giá ${pr} nghìn đồng mỗi mét vuông. Tấm thảm giá bao nhiêu nghìn đồng?`,
              rl * rw * pr,
              `Diện tích: ${rl} × ${rw} = ${rl * rw} m². Giá: ${rl * rw} × ${pr} = ${rl * rw * pr} nghìn đồng.`,
              { unit: 'nghìn đồng' },
            ),
            yesNo(
              `Bạn Bình nói: "Góc học tập ${BL} dm × ${BW} dm, lát tấm thảm vuông cạnh ${t} dm thì cần ${BL} × ${BW} : ${ok ? t * t : t} = ${said} tấm." Bình nói đúng không?`,
              ok,
              `Diện tích 1 tấm: ${t} × ${t} = ${t * t} dm². Số tấm: ${BL * BW} : ${t * t} = ${(BL * BW) / (t * t)} tấm. ${ok ? 'Bình đúng.' : `Bình chia cho ${t} (cạnh) thay vì ${t * t} (diện tích 1 tấm).`}`,
            ),
          ];
        },
        open: 'Con đo góc học tập thật của con (bằng thước dây), vẽ sơ đồ và tính diện tích còn trống sau khi đặt bàn, ghế, giá sách. Có cách xếp nào làm chỗ trống liền nhau và rộng hơn không?',
      },
      {
        id: 'chau-w10-3',
        week: 10,
        title: 'Bài mở: con thiết kế góc học tập',
        goal: 'Dùng chu vi, diện tích, tiền để kiểm tra một bản thiết kế; tự làm bản thiết kế của con.',
        minutes: 35,
        theory:
          'Một bản thiết kế tốt trả lời được 4 câu hỏi:\n' +
          '① **Kích thước** góc học tập (dài, rộng)?\n' +
          '② Đặt những **đồ gì**, mỗi đồ chiếm bao nhiêu diện tích?\n' +
          '③ Còn đủ **chỗ đi lại** không (nên còn ít nhất **một nửa** diện tích)?\n' +
          '④ **Chi phí** (thảm, đèn, dây trang trí…) có vừa ngân sách không?\n' +
          'Không có đáp án duy nhất: mỗi bạn một thiết kế, miễn là tính toán đúng.',
        example: {
          problem: 'Góc 20 dm × 16 dm. Châu đặt bàn 12 dm × 6 dm, giá sách 8 dm × 4 dm và ghế lười 6 dm × 6 dm. Còn ít nhất một nửa diện tích để đi lại không?',
          solution: 'Góc: 20 × 16 = 320 dm², một nửa là 160 dm². Đồ: 72 + 32 + 36 = 140 dm². Còn trống: 320 − 140 = 180 dm², nhiều hơn 160 dm² → đạt.',
        },
        items: (r) => {
          const a = int(r, 8, 14), b = int(r, 4, 7);
          const L2 = int(r, 15, 25), W2 = 2 * int(r, 6, 10);
          const L3 = int(r, 16, 24), W3 = int(r, 12, 18), d1 = int(r, 8, 12), d2 = int(r, 5, 7), s1 = int(r, 6, 10), s2 = int(r, 3, 4), g = int(r, 5, 8);
          const used = d1 * d2 + s1 * s2 + g * g, free = L3 * W3 - used, pass = 2 * free >= L3 * W3;
          const ra = int(r, 1, 3), rb = int(r, 1, 2), pr = 10 * int(r, 6, 12), lamp = 10 * int(r, 10, 25);
          const cost = ra * rb * pr + lamp, B = 100 * (Math.ceil(cost / 100) + 1);
          const desks = shuffle(r, [[10, 5], [12, 5], [9, 6], [11, 6], [8, 7], [12, 6]]).slice(0, 3);
          const best = desks.reduce((x, y) => (x[0] * x[1] >= y[0] * y[1] ? x : y));
          const ds = (x: number[]) => `${x[0]} dm × ${x[1]} dm`;
          return [
            num(`Châu dán dây đèn trang trí quanh mép mặt bàn dài ${a} dm, rộng ${b} dm. Cần bao nhiêu đề-xi-mét dây?`, 2 * (a + b), `Dây chạy quanh mép bàn là chu vi: (${a} + ${b}) × 2 = ${2 * (a + b)} dm.`, { unit: 'dm' }),
            num(
              `Góc học tập dài ${L2} dm, rộng ${W2} dm. Để còn đúng một nửa diện tích đi lại, đồ đạc được chiếm nhiều nhất bao nhiêu đề-xi-mét vuông?`,
              (L2 * W2) / 2,
              `Diện tích góc: ${L2} × ${W2} = ${L2 * W2} dm². Một nửa: ${L2 * W2} : 2 = ${(L2 * W2) / 2} dm².`,
              { unit: 'dm²' },
            ),
            yesNo(
              `Góc ${L3} dm × ${W3} dm. Bản thiết kế đặt bàn ${d1} dm × ${d2} dm, giá sách ${s1} dm × ${s2} dm, ghế lười ${g} dm × ${g} dm. Bản thiết kế có đạt yêu cầu "còn ít nhất một nửa diện tích để đi lại" không?`,
              pass,
              `Góc: ${L3} × ${W3} = ${L3 * W3} dm². Đồ: ${d1 * d2} + ${s1 * s2} + ${g * g} = ${used} dm². Còn trống: ${L3 * W3} − ${used} = ${free} dm². Gấp đôi chỗ trống là ${2 * free} dm², ${pass ? 'không bé hơn' : 'bé hơn'} ${L3 * W3} dm² → ${pass ? 'còn ít nhất một nửa, đạt' : 'chưa được một nửa, chưa đạt'}.`,
              ['Đạt', 'Chưa đạt'],
            ),
            num(
              `Ngân sách ${B} nghìn đồng. Mua thảm ${ra} m × ${rb} m giá ${pr} nghìn đồng một mét vuông và một chiếc đèn bàn ${lamp} nghìn đồng. Còn lại bao nhiêu nghìn đồng?`,
              B - cost,
              `Thảm: ${ra} × ${rb} = ${ra * rb} m², giá ${ra * rb} × ${pr} = ${ra * rb * pr} nghìn. Cộng đèn: ${ra * rb * pr} + ${lamp} = ${cost} nghìn. Còn lại: ${B} − ${cost} = ${B - cost} nghìn đồng.`,
              { unit: 'nghìn đồng' },
            ),
            mc(
              r,
              `Ba mẫu bàn: ${desks.map(ds).join('; ')}. Mẫu nào có mặt bàn rộng nhất (diện tích lớn nhất)?`,
              ds(best),
              desks.filter((x) => x !== best).map(ds),
              `Diện tích: ${desks.map((x) => `${x[0]} × ${x[1]} = ${x[0] * x[1]}`).join('; ')} (dm²). Lớn nhất là ${ds(best)}. Chú ý: bàn dài hơn chưa chắc rộng hơn!`,
            ),
          ];
        },
        open: 'Con tự thiết kế góc học tập mơ ước: vẽ sơ đồ trên giấy kẻ ô (mỗi ô 1 dm), ghi kích thước từng đồ, tính diện tích còn trống và chi phí. Rồi trình bày cho bố mẹ vì sao con chọn như vậy, và nếu phải bớt 1 món thì con bớt món nào?',
      },
    ],
  },
  {
    week: 11,
    title: 'Nhân chia phân số cơ bản',
    lessons: [
      {
        id: 'chau-w11-1',
        week: 11,
        title: 'Nhân phân số với số tự nhiên',
        goal: 'Nhân tử số với số tự nhiên, giữ mẫu số; hiểu đó là phép cộng lặp lại.',
        minutes: 25,
        theory:
          '**a/b × n = (a × n)/b**: nhân tử số với n, **giữ nguyên mẫu số**.\n' +
          'Ý nghĩa: 2/9 × 3 = 2/9 + 2/9 + 2/9 = 6/9 (cộng 3 lần).\n' +
          '**Tìm phân số của một số** cũng là phép nhân: 3/4 của 20 = 20 × 3/4 = 15.\n' +
          'Nhân xong nhớ **rút gọn** nếu được.',
        example: {
          problem: '2/9 × 4 = ?',
          solution: 'Nhân tử với 4, giữ mẫu: (2 × 4)/9 = 8/9. Kiểm tra bằng phép cộng: 2/9 + 2/9 + 2/9 + 2/9 = 8/9 ✔.',
          figure: figBar(9, 8, '8/9'),
        },
        items: (r) => {
          const b = int(r, 5, 12), a = int(r, 1, 4), n = int(r, 2, 5);
          const b2 = int(r, 5, 9), a2 = int(r, 1, 3), n2 = int(r, 2, 4), v = int(r, 0, 2);
          const opts = ['Nhân cả mẫu số với số tự nhiên', 'Nhân sai tử số', 'Chi làm đúng'];
          const shown2 = [frac(a2 * n2, b2 * n2), frac(a2 * n2 + 1, b2), frac(a2 * n2, b2)][v];
          const b3 = int(r, 8, 15), a3 = int(r, 1, 2), n3 = int(r, 2, Math.floor(b3 / a3));
          const b4 = int(r, 2, 6), a4 = int(r, 1, b4 - 1), k4 = int(r, 2, 4);
          const b5 = int(r, 5, 12), a5 = int(r, 1, 4), n5 = int(r, 2, 5);
          return [
            num(`${frac(a, b)} × ${n} = ?/${b}`, a * n, `Nhân tử với ${n}, giữ mẫu: ${a} × ${n} = ${a * n} → ${frac(a * n, b)}.`),
            mc(
              r,
              `Bạn Chi tính: ${frac(a2, b2)} × ${n2} = ${shown2}. Chi làm đúng hay sai ở đâu?`,
              opts[v],
              [],
              `Đúng: ${frac(a2, b2)} × ${n2} = ${frac(a2 * n2, b2)} (cộng ${n2} lần ${frac(a2, b2)}, mỗi phần vẫn là 1/${b2}). ` +
                (v === 0 ? `Chi nhân cả mẫu ${b2} × ${n2}, sai.` : v === 1 ? `Chi viết tử là ${a2 * n2 + 1}, nhưng ${a2} × ${n2} = ${a2 * n2}.` : 'Chi làm đúng.'),
              { fixed: opts },
            ),
            num(
              `Mỗi ngày Châu đọc ${frac(a3, b3)} cuốn truyện. Sau ${n3} ngày, Châu đọc được ?/${b3} cuốn.`,
              a3 * n3,
              `${frac(a3, b3)} × ${n3} = ${frac(a3 * n3, b3)} cuốn.${a3 * n3 === b3 ? ' Đó là cả cuốn: Châu đọc xong!' : ''}`,
            ),
            num(
              `Tính ${frac(a4, b4)} × ${b4 * k4} và viết kết quả là số tự nhiên.`,
              a4 * k4,
              `${frac(a4, b4)} × ${b4 * k4} = ${frac(a4 * b4 * k4, b4)} = ${a4 * b4 * k4} : ${b4} = ${a4 * k4}. Cách nhanh: ${b4 * k4} : ${b4} = ${k4}, rồi × ${a4} = ${a4 * k4}.`,
            ),
            cmp(
              `So sánh: ${frac(a5, b5)} × ${n5} ? 1`,
              a5 * n5,
              b5,
              `${frac(a5, b5)} × ${n5} = ${frac(a5 * n5, b5)}. So sánh tử ${a5 * n5} với mẫu ${b5}: ${a5 * n5 < b5 ? 'tử bé hơn mẫu nên bé hơn 1' : a5 * n5 > b5 ? 'tử lớn hơn mẫu nên lớn hơn 1' : 'tử bằng mẫu nên bằng 1'}.`,
            ),
          ];
        },
        open: 'Con vẽ băng giấy để giải thích vì sao 2/9 × 4 = 8/9 chứ không phải 8/36. Sau đó đặt một bài toán đời sống có phép nhân phân số với số tự nhiên.',
      },
      {
        id: 'chau-w11-2',
        week: 11,
        title: 'Nhân hai phân số',
        goal: 'Tử nhân tử, mẫu nhân mẫu; hiểu bằng diện tích hình chữ nhật; rút gọn trước khi nhân.',
        minutes: 30,
        theory:
          '**a/b × c/d = (a × c)/(b × d)**: tử nhân tử, mẫu nhân mẫu.\n' +
          'Hình ảnh: hình chữ nhật dài 2/3 m, rộng 1/2 m nằm trong hình vuông 1 m × 1 m. Chia hình vuông thành 3 × 2 = 6 ô, hình chữ nhật chiếm 2 × 1 = 2 ô → diện tích 2/6 = 1/3 m².\n' +
          '**Rút gọn trước khi nhân** cho nhanh: 2/5 × 5/7 → bỏ 5 ở tử và mẫu → 2/7.',
        example: {
          problem: 'Hình chữ nhật dài 2/3 m, rộng 1/2 m. Tính diện tích.',
          solution: '2/3 × 1/2 = (2 × 1)/(3 × 2) = 2/6 = 1/3 m². Nhìn hình: hình vuông 1 m² chia 6 ô, phần tô màu có 2 ô.',
          figure: figShade(2, 3, 1, 2),
        },
        items: (r) => {
          const b = int(r, 2, 7), d = int(r, 2, 7), a = int(r, 1, b - 1), c = int(r, 1, d - 1);
          const R = int(r, 2, 4), C = int(r, 2, 5), sr = int(r, 1, R - 1), sc = int(r, 1, C - 1);
          const a3 = int(r, 1, 5), b3 = int(r, 2, 9), c3 = int(r, a3 + 1, 12);
          const b4 = int(r, 2, 4), d4 = int(r, 2, 5);
          const b5 = int(r, 2, 6), d5 = int(r, 3, 7), a5 = int(r, 1, b5 - 1), c5 = int(r, 1, d5 - 1), ok = r() < 0.5;
          return [
            mc(r, `Tính ${frac(a, b)} × ${frac(c, d)} (chưa cần rút gọn).`, frac(a * c, b * d), [frac(a * c, b + d), frac(a + c, b * d), frac(a * d, b * c)], `Tử nhân tử: ${a} × ${c} = ${a * c}; mẫu nhân mẫu: ${b} × ${d} = ${b * d}. Kết quả ${frac(a * c, b * d)}.`),
            num(
              `Hình vuông cạnh 1 m chia thành ${R} hàng, ${C} cột. Phần tô màu là hình chữ nhật dài ${frac(sc, C)} m, rộng ${frac(sr, R)} m. Diện tích phần tô màu là ?/${R * C} m²`,
              sr * sc,
              `${frac(sc, C)} × ${frac(sr, R)} = ${frac(sc * sr, C * R)} m². Đếm ô để kiểm tra: ${sr} × ${sc} = ${sr * sc} ô tô màu trên ${R * C} ô.`,
              { figure: figShade(R, C, sr, sc) },
            ),
            num(
              `${frac(a3, b3)} × ${frac(b3, c3)} = ?/${c3}`,
              a3,
              `Tử: ${a3} × ${b3} = ${a3 * b3}; mẫu: ${b3} × ${c3} = ${b3 * c3}. Chia cả tử và mẫu cho ${b3}: ${frac(a3, c3)}. Cách nhanh: bỏ ${b3} ở tử và mẫu ngay từ đầu.`,
            ),
            num(
              `Mảnh vườn có 1/${b4} diện tích trồng rau. Trong phần trồng rau, 1/${d4} trồng cải. Phần trồng cải bằng 1/? mảnh vườn.`,
              b4 * d4,
              `1/${d4} của 1/${b4} là 1/${b4} × 1/${d4} = 1/${b4 * d4} mảnh vườn.`,
            ),
            yesNo(
              `${frac(a5, b5)} × ${frac(c5, d5)} = ${ok ? frac(a5 * c5, b5 * d5) : frac(a5 * c5, b5 + d5)}. Đúng hay sai?`,
              ok,
              `Tử nhân tử: ${a5 * c5}; mẫu nhân mẫu: ${b5} × ${d5} = ${b5 * d5}. Kết quả ${frac(a5 * c5, b5 * d5)}. ${ok ? 'Phép tính đúng.' : `Sai vì đã cộng mẫu ${b5} + ${d5}.`}`,
            ),
          ];
        },
        open: 'Con vẽ hình vuông 1 m × 1 m trên giấy kẻ ô để minh họa 2/3 × 3/4. Đếm ô để kiểm tra kết quả rồi rút gọn. Có cách rút gọn TRƯỚC khi nhân không? Con giải thích.',
      },
      {
        id: 'chau-w11-3',
        week: 11,
        title: 'Chia phân số',
        goal: 'Giữ phân số thứ nhất, đảo ngược phân số thứ hai rồi nhân; thử lại bằng phép nhân.',
        minutes: 30,
        theory:
          '**Phân số đảo ngược** của c/d là d/c (đổi chỗ tử và mẫu).\n' +
          '**a/b : c/d = a/b × d/c**: giữ phân số thứ nhất, **đảo ngược phân số thứ hai** rồi nhân.\n' +
          'Chia cho số tự nhiên: a/b : n = a/(b × n).\n' +
          '**Lỗi hay gặp**: đảo ngược nhầm phân số thứ nhất. **Thử lại**: thương × số chia = số bị chia.',
        example: {
          problem: '3/5 : 2/7 = ?',
          solution: '3/5 × 7/2 = 21/10. Thử lại: 21/10 × 2/7 = 42/70 = 3/5 ✔.',
        },
        items: (r) => {
          const a1 = int(r, 2, 9), b0 = int(r, 2, 9), b1 = b0 === a1 ? a1 + 1 : b0;
          const a = int(r, 1, 6), b = int(r, 2, 7), d = int(r, 2, 7), c = int(r, 1, d - 1);
          const a3 = int(r, 1, 4), b3 = int(r, 2, 9), n3 = int(r, 2, 5);
          const n4 = int(r, 2, 6), k4 = int(r, 2, 5);
          const a5 = int(r, 1, 5), b5 = int(r, 2, 7), c5 = int(r, 1, 5), d5 = int(r, 2, 7), v = int(r, 0, 2);
          const opts = ['Đảo ngược nhầm phân số thứ nhất', 'Quên đảo ngược phân số thứ hai', 'Mai làm đúng'];
          const work = [
            `${frac(b5, a5)} × ${frac(c5, d5)} = ${frac(b5 * c5, a5 * d5)}`,
            `${frac(a5, b5)} × ${frac(c5, d5)} = ${frac(a5 * c5, b5 * d5)}`,
            `${frac(a5, b5)} × ${frac(d5, c5)} = ${frac(a5 * d5, b5 * c5)}`,
          ][v];
          return [
            mc(r, `Phân số đảo ngược của ${frac(a1, b1)} là?`, frac(b1, a1), [frac(a1, b1), frac(b1 + 1, a1), frac(b1, a1 + 1)], `Đổi chỗ tử và mẫu: ${frac(a1, b1)} → ${frac(b1, a1)}. Kiểm tra: ${frac(a1, b1)} × ${frac(b1, a1)} = ${frac(a1 * b1, a1 * b1)} = 1.`),
            mc(
              r,
              `Tính ${frac(a, b)} : ${frac(c, d)} (chưa cần rút gọn).`,
              frac(a * d, b * c),
              [frac(b * c, a * d), frac(a * c, b * d), frac(a * d, b)],
              `Giữ ${frac(a, b)}, đảo ngược ${frac(c, d)} thành ${frac(d, c)}: ${frac(a, b)} × ${frac(d, c)} = ${frac(a * d, b * c)}.`,
            ),
            num(
              `Chia đều ${frac(a3, b3)} kg kẹo cho ${n3} bạn. Mỗi bạn được ${a3}/? kg.`,
              b3 * n3,
              `${frac(a3, b3)} : ${n3} = ${a3}/(${b3} × ${n3}) = ${frac(a3, b3 * n3)} kg. Thử lại: ${frac(a3, b3 * n3)} × ${n3} = ${frac(a3 * n3, b3 * n3)} = ${frac(a3, b3)} ✔.`,
              { unit: 'kg' },
            ),
            num(
              `Có ${n4} lít nước, rót đầy vào các chai, mỗi chai 1/${k4} lít. Được bao nhiêu chai?`,
              n4 * k4,
              `${n4} : 1/${k4} = ${n4} × ${k4} = ${n4 * k4} chai. Hiểu cách khác: mỗi lít rót được ${k4} chai, ${n4} lít rót được ${n4 * k4} chai.`,
              { unit: 'chai' },
            ),
            mc(
              r,
              `Bạn Mai tính ${frac(a5, b5)} : ${frac(c5, d5)} như sau: ${work}. Mai làm đúng hay sai ở đâu?`,
              opts[v],
              [],
              `Đúng: giữ ${frac(a5, b5)}, đảo ngược ${frac(c5, d5)}: ${frac(a5, b5)} × ${frac(d5, c5)} = ${frac(a5 * d5, b5 * c5)}. ` +
                (v === 0 ? 'Mai đảo nhầm phân số thứ nhất.' : v === 1 ? 'Mai nhân luôn mà quên đảo ngược phân số thứ hai.' : 'Mai làm đúng.'),
              { fixed: opts },
            ),
          ];
        },
        open: 'Con giải thích vì sao 3 : 1/2 = 6 bằng ví dụ đời sống (3 cái bánh, mỗi bạn được 1/2 cái thì đủ cho mấy bạn?). Sau đó thử lại một phép chia ở bài luyện bằng phép nhân.',
      },
    ],
  },
  {
    week: 12,
    title: 'Đánh giá lại nền',
    lessons: [
      {
        id: 'chau-w12-1',
        week: 12,
        title: 'Ôn số và phép tính',
        goal: 'Ôn giá trị chữ số, tính nhanh, tổng – hiệu, trung bình cộng, giả thiết tạm.',
        minutes: 30,
        theory:
          'Nhắc lại những điều quan trọng:\n' +
          '• Giá trị chữ số = chữ số × giá trị hàng.\n' +
          '• Tính nhanh: a × b + a × c = a × (b + c).\n' +
          '• Tổng – hiệu: **số lớn = (tổng + hiệu) : 2**, **số bé = (tổng − hiệu) : 2**.\n' +
          '• Trung bình cộng = tổng các số : **số các số**.\n' +
          '• Gà – chó: giả sử tất cả là gà, phần chân thừa : 2 = số chó.',
        example: {
          problem: 'Tổng hai số là 120, hiệu là 24. Tìm số lớn.',
          solution: 'Số lớn = (120 + 24) : 2 = 72. Số bé = 72 − 24 = 48. Thử lại: 72 + 48 = 120 ✔, 72 − 48 = 24 ✔.',
        },
        items: (r) => {
          const dg = int(r, 2, 9), pos = int(r, 3, 5), N = numberWithDigit(r, dg, pos, 7);
          const a = int(r, 12, 98), b = int(r, 12, 88), c = 100 - b;
          const small = int(r, 120, 480), diff = int(r, 20, 150);
          const avg = 2 * int(r, 10, 30), e1 = int(r, 1, 8), e2 = int(r, 1, 8), vals = [avg - e1, avg + e2, avg + e1 - e2], sum = 3 * avg, right = r() < 0.5;
          const nm = NAMES[int(r, 0, NAMES.length - 1)];
          const g = int(r, 6, 25), dog = int(r, 4, 20);
          return [
            num(`Trong số ${fmt(N)}, chữ số ${dg} có giá trị là bao nhiêu?`, dg * 10 ** pos, `Chữ số ${dg} ở hàng ${PLACE[pos]}, giá trị ${fmt(dg * 10 ** pos)}.`),
            num(`Tính nhanh: ${a} × ${b} + ${a} × ${c} = ?`, a * 100, `${a} × (${b} + ${c}) = ${a} × 100 = ${fmt(a * 100)}.`),
            num(`Tổng hai số là ${2 * small + diff}, hiệu là ${diff}. Tìm số bé.`, small, `Số bé = (${2 * small + diff} − ${diff}) : 2 = ${small}. Thử lại: ${small} + ${small + diff} = ${2 * small + diff} ✔.`),
            yesNo(
              `Bạn ${nm} tính trung bình cộng của ${vals.join(', ')} như sau: (${vals.join(' + ')}) : ${right ? 3 : 2} = ${right ? avg : sum / 2}. Đúng hay sai?`,
              right,
              `Có 3 số nên chia 3: ${sum} : 3 = ${avg}. ${right ? 'Bạn làm đúng.' : 'Bạn chia nhầm cho 2.'}`,
            ),
            num(`Vừa gà vừa chó có ${g + dog} con, ${2 * g + 4 * dog} chân. Có bao nhiêu con chó?`, dog, `Giả sử toàn gà: ${2 * (g + dog)} chân. Thừa ${2 * g + 4 * dog} − ${2 * (g + dog)} = ${2 * dog} chân; ${2 * dog} : 2 = ${dog} con chó.`),
          ];
        },
        open: 'Câu nào con thấy khó nhất? Con giải lại câu đó bằng một cách khác (vẽ sơ đồ, lập bảng, hoặc thử lại) và giải thích cho bố mẹ.',
      },
      {
        id: 'chau-w12-2',
        week: 12,
        title: 'Ôn phân số',
        goal: 'Ôn so sánh, rút gọn, cộng trừ cùng mẫu, nhân và chia phân số.',
        minutes: 30,
        theory:
          '• **So sánh**: cùng mẫu → tử lớn hơn thì lớn hơn; cùng tử → mẫu lớn hơn thì **bé hơn**.\n' +
          '• **Rút gọn**: chia cả tử và mẫu cho cùng một số.\n' +
          '• **Cộng, trừ cùng mẫu**: cộng/trừ tử, giữ mẫu.\n' +
          '• **Nhân**: tử × tử, mẫu × mẫu. **Chia**: nhân với phân số đảo ngược của số chia.',
        example: {
          problem: 'Tính 3/4 : 3/8.',
          solution: '3/4 × 8/3 = 24/12 = 2. Thử lại: 2 × 3/8 = 6/8 = 3/4 ✔.',
        },
        items: (r) => {
          const t = int(r, 1, 4), m1 = int(r, t + 1, 9), m2x = int(r, t + 1, 12), m2 = m2x === m1 ? m1 + 1 : m2x;
          const pairs: Array<[number, number]> = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]];
          const [e, f] = pairs[int(r, 0, pairs.length - 1)], k = int(r, 2, 6);
          const b3 = int(r, 6, 12), a3 = int(r, 1, b3 - 3), c3 = int(r, 1, b3 - 1 - a3);
          const b4 = int(r, 2, 7), d4 = int(r, 2, 7), a4 = int(r, 1, 6), c4 = int(r, 1, 6);
          const a5 = int(r, 1, 5), b5 = int(r, 2, 7), c5 = int(r, 1, 5), d5 = int(r, 2, 7), ok = r() < 0.5;
          return [
            cmp(`So sánh: ${frac(t, m1)} ? ${frac(t, m2)}`, m2, m1, `Cùng tử ${t}: mẫu lớn hơn thì phân số bé hơn (chia nhiều phần, mỗi phần nhỏ đi).`),
            mc(r, `Rút gọn ${frac(e * k, f * k)} thành phân số tối giản.`, frac(e, f), [frac(f, e), frac(e + 1, f + 1), frac(e, f * k), frac(e * k, f)], `Chia cả tử và mẫu cho ${k}: ${frac(e * k, f * k)} = ${frac(e, f)}.`),
            num(`1 − ${frac(a3, b3)} − ${frac(c3, b3)} = ?/${b3}`, b3 - a3 - c3, `1 = ${frac(b3, b3)}. ${b3} − ${a3} − ${c3} = ${b3 - a3 - c3} → ${frac(b3 - a3 - c3, b3)}.`),
            num(`${frac(a4, b4)} × ${frac(c4, d4)} = ${a4 * c4}/?`, b4 * d4, `Mẫu nhân mẫu: ${b4} × ${d4} = ${b4 * d4}. Kết quả ${frac(a4 * c4, b4 * d4)}.`),
            yesNo(
              `${frac(a5, b5)} : ${frac(c5, d5)} = ${ok ? frac(a5 * d5, b5 * c5) : frac(b5 * c5, a5 * d5)}. Đúng hay sai?`,
              ok || a5 * d5 === b5 * c5,
              `Giữ ${frac(a5, b5)}, đảo ngược ${frac(c5, d5)}: ${frac(a5, b5)} × ${frac(d5, c5)} = ${frac(a5 * d5, b5 * c5)}. ${ok ? 'Phép tính đúng.' : a5 * d5 === b5 * c5 ? 'Hai phân số bằng nhau nên kết quả bằng 1, viết thế nào cũng đúng.' : 'Viết như đề là đảo nhầm phân số thứ nhất.'}`,
            ),
          ];
        },
        open: 'Con viết lại "bí kíp" 5 phép tính với phân số (so sánh, rút gọn, cộng trừ, nhân, chia) bằng lời của con, mỗi phép kèm 1 ví dụ và 1 lỗi hay gặp cần tránh.',
      },
      {
        id: 'chau-w12-3',
        week: 12,
        title: 'Ôn hình học, đếm và tiền',
        goal: 'Ôn góc, chu vi hình ghép, diện tích, sơ đồ cây và bài toán tiền.',
        minutes: 30,
        theory:
          '• **Góc**: nhọn < 90° = vuông < tù < 180° = bẹt. Trên mặt đồng hồ, 2 số liền nhau cách 30°.\n' +
          '• **Chu vi hình chữ L** = chu vi hình chữ nhật bao ngoài.\n' +
          '• **Diện tích** (cm², dm², m²) khác **chu vi** (cm, dm, m).\n' +
          '• **Sơ đồ cây**: mỗi nhánh tách tiếp → nhân số cách.\n' +
          '• **Tiền còn lại** = tiền có − tiền phải trả.',
        example: {
          problem: 'Lúc 2 giờ đúng, kim giờ và kim phút tạo thành góc bao nhiêu độ?',
          solution: 'Từ số 12 đến số 2 có 2 khoảng: 2 × 30° = 60°, góc nhọn.',
          figure: figClock(2),
        },
        items: (r) => {
          const TY = ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'];
          const h = int(r, 1, 11), k = Math.min(h, 12 - h), tc = k < 3 ? 0 : k === 3 ? 1 : k < 6 ? 2 : 3;
          const W = int(r, 8, 20), H = int(r, 5, 14), cw = int(r, 2, W - 3), ch = int(r, 2, H - 2);
          const a = int(r, 3, 12), b = int(r, 2, a), isArea = r() < 0.5, ok = r() < 0.5;
          const claim = isArea ? (ok ? `${a * b} cm²` : `${2 * (a + b)} cm²`) : ok ? `${2 * (a + b)} cm` : `${a * b} cm`;
          const n1 = int(r, 2, 4), n2 = int(r, 2, 4), n3 = int(r, 2, 3);
          const T = 50 * int(r, 4, 10), p = int(r, 6, 15), q = int(r, 2, 5);
          const T2 = Math.max(T, 50 * Math.ceil((p * q + 10) / 50));
          return [
            mc(r, `Lúc ${h} giờ đúng, kim giờ và kim phút tạo thành góc gì?`, TY[tc], [], `${k} khoảng × 30° = ${30 * k}° → ${TY[tc].toLowerCase()}.`, { fixed: TY, figure: figClock(h) }),
            num('Tính chu vi hình chữ L.', 2 * (W + H), `Dời 2 cạnh chỗ khuyết ra ngoài: (${W} + ${H}) × 2 = ${2 * (W + H)} cm. Kiểm tra bằng cách cộng 6 cạnh cũng được ${2 * (W + H)} cm.`, {
              unit: 'cm',
              figure: figL(W, H, cw, ch, [`${W - cw} cm`, `${ch} cm`, `${cw} cm`, `${H - ch} cm`, `${W} cm`, `${H} cm`]),
            }),
            yesNo(
              `Hình chữ nhật dài ${a} cm, rộng ${b} cm. Bạn Quân nói: "${isArea ? 'Diện tích' : 'Chu vi'} của hình là ${claim}." Quân nói đúng không?`,
              ok,
              `Chu vi: (${a} + ${b}) × 2 = ${2 * (a + b)} cm. Diện tích: ${a} × ${b} = ${a * b} cm². ${ok ? 'Quân đúng.' : 'Quân nhầm giữa chu vi và diện tích.'}`,
            ),
            num(
              `Chọn 1 món chính (${n1} món), 1 món canh (${n2} món) và 1 đồ uống (${n3} loại). Có bao nhiêu cách chọn bữa ăn?`,
              n1 * n2 * n3,
              `Sơ đồ cây 3 tầng: ${n1} × ${n2} × ${n3} = ${n1 * n2 * n3} cách.`,
              { unit: 'cách' },
            ),
            num(
              `Châu có ${T2} nghìn đồng tiền lì xì, mua ${q} cuốn truyện, mỗi cuốn ${p} nghìn đồng. Châu còn lại bao nhiêu nghìn đồng?`,
              T2 - p * q,
              `Tiền truyện: ${q} × ${p} = ${p * q} nghìn. Còn lại: ${T2} − ${p * q} = ${T2 - p * q} nghìn đồng.`,
              { unit: 'nghìn đồng' },
            ),
          ];
        },
        open: 'Con chọn 1 câu ở bài này và tự đặt một đề tương tự (đổi số liệu hoặc đổi tình huống), giải đề đó, rồi đố Tú hoặc Hà làm thử.',
      },
    ],
  },
];

function pickFrom<T>(r: Rng, a: T[]): T {
  return a[Math.floor(r() * a.length)];
}

export { open };
