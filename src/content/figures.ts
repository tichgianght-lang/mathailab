// Hình minh họa đơn giản cho bài đánh giá (SVG)
const S = 'stroke="#1d2b53" stroke-width="2.5" fill="none" stroke-linejoin="round"';

const tri = (cuts: number[]) =>
  `<svg viewBox="0 0 220 170" width="220" height="170" xmlns="http://www.w3.org/2000/svg">` +
  `<polygon points="110,12 12,155 208,155" ${S}/>` +
  cuts.map((x) => `<line x1="110" y1="12" x2="${x}" y2="155" ${S}/>`).join('') +
  `</svg>`;

const rect = (cuts: number[]) =>
  `<svg viewBox="0 0 240 130" width="240" height="130" xmlns="http://www.w3.org/2000/svg">` +
  `<rect x="10" y="10" width="220" height="110" ${S}/>` +
  cuts.map((x) => `<line x1="${x}" y1="10" x2="${x}" y2="120" ${S}/>`).join('') +
  `</svg>`;

/** Tam giác có 1 đường từ đỉnh xuống đáy: 3 tam giác */
export const TRI_1 = tri([95]);
/** Tam giác có 2 đường từ đỉnh xuống đáy: 6 tam giác */
export const TRI_2 = tri([75, 140]);
/** Hình chữ nhật chia đôi: 3 hình chữ nhật */
export const RECT_1 = rect([120]);
/** Hình chữ nhật có 2 đường dọc: 6 hình chữ nhật */
export const RECT_2 = rect([85, 160]);

/** Hình chữ nhật chia 8 phần bằng nhau, tô 3 phần */
export const FRACTION_3_8 =
  `<svg viewBox="0 0 260 80" width="260" height="80" xmlns="http://www.w3.org/2000/svg">` +
  Array.from({ length: 8 }, (_, i) =>
    `<rect x="${10 + i * 30}" y="10" width="30" height="60" stroke="#1d2b53" stroke-width="2" fill="${i < 3 ? '#7c6cf2' : '#ffffff'}"/>`,
  ).join('') +
  `</svg>`;
