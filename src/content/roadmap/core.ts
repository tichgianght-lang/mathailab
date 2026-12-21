/*
 * Lộ trình Toán 12 tuần (báo cáo giai đoạn 1, mục 5): kiểu dữ liệu, hàm dựng câu hỏi và hình vẽ SVG.
 * Mỗi bài viết tay gồm lý thuyết, ví dụ có lời giải, 5–6 bài luyện và một câu mở ("cách thứ hai / giải thích").
 * Số liệu bài luyện sinh từ hạt giống riêng của từng con (con + bài + lần làm), đáp án tính từ chính số liệu đó.
 */
import { int as baseInt, rngFrom, type Rng } from '../practice';

export type { Rng };
export { rngFrom };

/** Số ngẫu nhiên trong [lo, hi]; nếu khoảng rỗng thì lấy lo và đếm lỗi (kiểm thử yêu cầu 0 lỗi) */
export const rangeErrors = { n: 0 };
export const int = (r: Rng, lo: number, hi: number) => {
  if (hi < lo) {
    rangeErrors.n++;
    return lo;
  }
  return baseInt(r, lo, hi);
};

export interface RmItem {
  kind: 'num' | 'mc' | 'open';
  prompt: string;
  /** num: số; mc: đúng chuỗi lựa chọn; open: không có */
  answer?: number | string;
  options?: string[];
  unit?: string;
  figure?: string;
  /** Lời giải, hiện sau khi con làm xong câu */
  explain: string;
  /** Câu thử thách thêm */
  star?: boolean;
  /** Hướng dẫn từng bước khi con chưa hiểu (không lộ đáp án) */
  hint?: string;
}

export interface RmLesson {
  id: string;
  week: number;
  title: string;
  goal: string;
  minutes: number;
  theory: string;
  /** Hình minh họa cho phần học (HTML), hiện ngay dưới lý thuyết */
  theoryFigure?: string;
  example: { problem: string; solution: string; figure?: string };
  items: (r: Rng) => RmItem[];
  /** Câu mở cuối bài: cách thứ hai, giải thích, tự tạo đề */
  open: string;
}

export interface RmWeek {
  week: number;
  title: string;
  lessons: RmLesson[];
}

/* ---------- Dựng câu hỏi ---------- */
export const num = (prompt: string, answer: number, explain: string, extra: Partial<RmItem> = {}): RmItem => ({ kind: 'num', prompt, answer, explain, ...extra });

export const open = (prompt: string, explain: string, extra: Partial<RmItem> = {}): RmItem => ({ kind: 'open', prompt, explain, ...extra });

export function shuffle<T>(r: Rng, a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Câu chọn đáp án: bỏ lựa chọn trùng, tối đa 4, trộn thứ tự. fixed: dùng đúng danh sách và thứ tự này (Đúng/Sai, <, >, =) */
export function mc(r: Rng, prompt: string, correct: string, wrongs: string[], explain: string, extra: Partial<RmItem> & { fixed?: string[] } = {}): RmItem {
  const { fixed, ...rest } = extra;
  const uniq: string[] = [];
  for (const w of wrongs) if (w !== correct && !uniq.includes(w)) uniq.push(w);
  const opts = fixed ?? shuffle(r, [correct, ...uniq.slice(0, 3)]);
  return { kind: 'mc', prompt, answer: correct, options: opts, explain, ...rest };
}

/** Đúng/Sai và so sánh: giữ thứ tự cố định */
export const yesNo = (prompt: string, yes: boolean, explain: string, labels: [string, string] = ['Đúng', 'Sai']): RmItem => ({
  kind: 'mc', prompt, answer: yes ? labels[0] : labels[1], options: [...labels], explain,
});
export const cmp = (prompt: string, a: number, b: number, explain: string, extra: Partial<RmItem> = {}): RmItem => ({
  kind: 'mc', prompt, answer: a < b ? '<' : a > b ? '>' : '=', options: ['<', '>', '='], explain, ...extra,
});

export const C2 = (n: number) => (n * (n - 1)) / 2;
export const NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hoa', 'Khôi', 'Lan', 'Mai', 'Nam', 'Phúc', 'Quân', 'Thảo'];

/* ---------- Hình vẽ ---------- */
const ST = 'stroke="#1d2b53" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round"';
const svg = (w: number, h: number, body: string) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial" font-size="15">${body}</svg>`;
const LETTERS = 'ABCDEFGHIK';

/** n điểm trên một đường thẳng, ghi tên A, B, C… */
export function figPoints(n: number) {
  const w = 60 + (n - 1) * 55;
  let b = `<line x1="20" y1="35" x2="${w - 20}" y2="35" ${ST}/>`;
  for (let i = 0; i < n; i++) {
    const x = 30 + i * 55;
    b += `<circle cx="${x}" cy="35" r="4.5" fill="#1d2b53"/><text x="${x - 5}" y="62">${LETTERS[i]}</text>`;
  }
  return svg(w, 72, b);
}

/** Tam giác có k đường thẳng từ đỉnh xuống đáy và h đường ngang cắt hai cạnh bên */
export function figFan(k: number, h = 0) {
  const top = { x: 130, y: 14 }, L = 14, R = 246, B = 176;
  let b = `<polygon points="${top.x},${top.y} ${L},${B} ${R},${B}" ${ST}/>`;
  for (let i = 1; i <= k; i++) {
    const x = L + ((R - L) * i) / (k + 1);
    b += `<line x1="${top.x}" y1="${top.y}" x2="${x.toFixed(1)}" y2="${B}" ${ST}/>`;
  }
  for (let j = 1; j <= h; j++) {
    const y = top.y + ((B - top.y) * j) / (h + 1);
    const t = (y - top.y) / (B - top.y);
    b += `<line x1="${(top.x + (L - top.x) * t).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(top.x + (R - top.x) * t).toFixed(1)}" y2="${y.toFixed(1)}" ${ST}/>`;
  }
  return svg(260, 190, b);
}

/** Hình chữ nhật chia lưới rows × cols */
export function figGrid(rows: number, cols: number) {
  const cw = cols <= 3 ? 70 : 50, ch = 50, w = cols * cw + 20, h = rows * ch + 20;
  let b = `<rect x="10" y="10" width="${cols * cw}" height="${rows * ch}" ${ST}/>`;
  for (let i = 1; i < cols; i++) b += `<line x1="${10 + i * cw}" y1="10" x2="${10 + i * cw}" y2="${10 + rows * ch}" ${ST}/>`;
  for (let j = 1; j < rows; j++) b += `<line x1="10" y1="${10 + j * ch}" x2="${10 + cols * cw}" y2="${10 + j * ch}" ${ST}/>`;
  return svg(w, h, b);
}

/** Băng giấy chia n phần bằng nhau, tô k phần */
export function figBar(n: number, k: number, label = '') {
  const cw = Math.min(40, Math.floor(280 / n)), w = n * cw + 20 + (label ? 40 : 0);
  let b = '';
  for (let i = 0; i < n; i++) b += `<rect x="${10 + i * cw}" y="10" width="${cw}" height="44" stroke="#1d2b53" stroke-width="2" fill="${i < k ? '#7c6cf2' : '#ffffff'}"/>`;
  if (label) b += `<text x="${n * cw + 22}" y="38" font-weight="bold">${label}</text>`;
  return svg(w, 64, b);
}

/** Hai băng giấy chồng nhau (để so sánh) */
export function figBars(a: [number, number, string], b: [number, number, string]) {
  const one = (n: number, k: number, y: number, label: string) => {
    const cw = 240 / n;
    let s = `<text x="0" y="${y + 27}" font-weight="bold">${label}</text>`;
    for (let i = 0; i < n; i++) s += `<rect x="${(34 + i * cw).toFixed(1)}" y="${y}" width="${cw.toFixed(1)}" height="40" stroke="#1d2b53" stroke-width="2" fill="${i < k ? '#7c6cf2' : '#ffffff'}"/>`;
    return s;
  };
  return svg(290, 110, one(a[0], a[1], 8, a[2]) + one(b[0], b[1], 60, b[2]));
}

/** Dãy hình que diêm: k ô vuông xếp hàng ngang */
export function figSquares(k: number) {
  const s = 34, w = k * s + 20;
  let b = '';
  for (let i = 0; i <= k; i++) b += `<line x1="${10 + i * s}" y1="10" x2="${10 + i * s}" y2="${10 + s}" ${ST}/>`;
  for (let i = 0; i < k; i++) b += `<line x1="${10 + i * s + 3}" y1="10" x2="${10 + (i + 1) * s - 3}" y2="10" ${ST}/><line x1="${10 + i * s + 3}" y1="${10 + s}" x2="${10 + (i + 1) * s - 3}" y2="${10 + s}" ${ST}/>`;
  return svg(w, s + 20, b);
}

/** Dãy hình que diêm: k tam giác xếp hàng, xen kẽ úp ngửa (2k + 1 que) */
export function figTriangles(k: number) {
  const s = 36, h = 31, w = Math.ceil(((k + 1) / 2) * s) + 20;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= k + 1; i++) pts.push([10 + (i * s) / 2, i % 2 === 0 ? 10 + h : 10]);
  const ln = (p: [number, number], q: [number, number]) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" ${ST}/>`;
  let b = '';
  for (let i = 0; i <= k; i++) b += ln(pts[i], pts[i + 1]);
  for (let i = 0; i + 2 <= k + 1; i++) b += ln(pts[i], pts[i + 2]);
  return svg(w, h + 20, b);
}

/** Bậc thang khối vuông: hình thứ k có 1 + 2 + … + k khối */
export function figStairs(k: number) {
  const s = 20, w = k * s + 20, h = k * s + 20;
  let b = '';
  for (let c = 0; c < k; c++) for (let r = 0; r <= c; r++) b += `<rect x="${10 + c * s}" y="${10 + (k - 1 - r) * s}" width="${s}" height="${s}" stroke="#1d2b53" stroke-width="1.5" fill="#cfc8ff"/>`;
  return svg(w, h, b);
}

/** Ghép nhiều hình nhỏ có nhãn "Hình 1, Hình 2…" thành một hàng */
export function figRow(parts: string[], labels: string[]) {
  const inner = parts.map((p, i) => `<div style="display:inline-block;text-align:center;margin:0 10px 6px 0;vertical-align:bottom">${p}<div style="font-size:13px">${labels[i]}</div></div>`).join('');
  return `<div>${inner}</div>`;
}
