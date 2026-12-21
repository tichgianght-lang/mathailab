/*
 * AI & TECHNOLOGY – Chặng 1: Thuật toán không cần máy.
 * Robot trên lưới ô (đọc lệnh, viết lệnh, tìm lỗi, vòng lặp), máy phân loại (điều kiện), thuật toán trong đời sống.
 * Số liệu sinh theo hạt giống con + bài + lần làm; đáp án tính bằng mô phỏng robot.
 */
import { int, mc, num, open, shuffle, yesNo, type Rng, type RmItem, type RmLesson } from '../roadmap/core';

export const W = 5, H = 5;
/** Số lần sinh đề không đạt điều kiện (kiểm thử yêu cầu 0) */
export const genFails = { n: 0 };
export type Dir = '↑' | '↓' | '←' | '→';
const D: Record<Dir, [number, number]> = { '↑': [0, -1], '↓': [0, 1], '←': [-1, 0], '→': [1, 0] };
const DIRS: Dir[] = ['↑', '↓', '←', '→'];
export type P = [number, number];
const COLS = 'ABCDE';
export const cell = (p: P) => `${COLS[p[0]]}${p[1] + 1}`;
const key = (p: P) => p[0] * 10 + p[1];
const inside = (p: P) => p[0] >= 0 && p[0] < W && p[1] >= 0 && p[1] < H;

/** Chạy lệnh; trả về ô cuối, hoặc null nếu ra ngoài lưới / đâm vào đá */
export function run(start: P, cmds: Dir[], rocks: P[] = []): P | null {
  let p: P = [...start] as P;
  const rk = new Set(rocks.map(key));
  for (const c of cmds) {
    p = [p[0] + D[c][0], p[1] + D[c][1]];
    if (!inside(p) || rk.has(key(p))) return null;
  }
  return p;
}

/** Đi ngẫu nhiên n bước hợp lệ (không ra ngoài, không vào đá) */
function walk(r: Rng, start: P, n: number, rocks: P[] = []): Dir[] {
  for (let tries = 0; tries < 200; tries++) {
    const out: Dir[] = [];
    let p = start;
    for (let i = 0; i < n; i++) {
      const prev = out[out.length - 1];
      // Không quay ngược ngay lệnh vừa đi (tránh kiểu → ← vô nghĩa)
      const ok = DIRS.filter((d) => run(p, [d], rocks) && !(prev && D[d][0] === -D[prev][0] && D[d][1] === -D[prev][1]));
      if (!ok.length) break;
      const d = ok[int(r, 0, ok.length - 1)];
      out.push(d);
      p = run(p, [d], rocks)!;
    }
    if (out.length === n) return out;
  }
  return [];
}

const randCell = (r: Rng): P => [int(r, 0, W - 1), int(r, 0, H - 1)];
const seqText = (c: Dir[]) => c.join(' ');

/** Lưới 5×5: robot (ô xanh chữ R), ngôi sao (đích), đá (ô xám) */
export function figGrid(robot: P, star?: P, rocks: P[] = []) {
  const s = 44, ox = 26, oy = 22;
  let b = '';
  for (let x = 0; x < W; x++) b += `<text x="${ox + x * s + s / 2 - 5}" y="15" font-size="14">${COLS[x]}</text>`;
  for (let y = 0; y < H; y++) b += `<text x="6" y="${oy + y * s + s / 2 + 5}" font-size="14">${y + 1}</text>`;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) b += `<rect x="${ox + x * s}" y="${oy + y * s}" width="${s}" height="${s}" fill="#fff" stroke="#9aa3b8"/>`;
  for (const k of rocks) b += `<rect x="${ox + k[0] * s + 4}" y="${oy + k[1] * s + 4}" width="${s - 8}" height="${s - 8}" rx="8" fill="#8a8f9c"/>`;
  if (star) {
    const cx = ox + star[0] * s + s / 2, cy = oy + star[1] * s + s / 2;
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 7 : 17;
      return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    b += `<polygon points="${pts}" fill="#f5b400"/>`;
  }
  b += `<rect x="${ox + robot[0] * s + 6}" y="${oy + robot[1] * s + 6}" width="${s - 12}" height="${s - 12}" rx="7" fill="#5b4ff5"/><text x="${ox + robot[0] * s + s / 2 - 6}" y="${oy + robot[1] * s + s / 2 + 6}" fill="#fff" font-weight="bold" font-size="17">R</text>`;
  return `<svg viewBox="0 0 ${ox + W * s + 4} ${oy + H * s + 4}" width="${ox + W * s + 4}" height="${oy + H * s + 4}" xmlns="http://www.w3.org/2000/svg" font-family="Arial">${b}</svg>`;
}

/** Ô khác ô đúng để làm lựa chọn sai: lân cận của đích */
function nearCells(p: P, avoid: P[] = []): string[] {
  const out: string[] = [];
  for (const d of DIRS) {
    const q: P = [p[0] + D[d][0], p[1] + D[d][1]];
    if (inside(q) && !avoid.some((a) => key(a) === key(q))) out.push(cell(q));
  }
  return out;
}

/** Robot đi từ start tới đích, lệnh đúng; trả về các phương án sai (đi lệch một lệnh) */
function wrongSeqs(r: Rng, start: P, good: Dir[], rocks: P[], target: P): Dir[][] {
  const out: Dir[][] = [];
  const goal = key(target);
  for (let t = 0; t < 60 && out.length < 3; t++) {
    const c = [...good];
    const i = int(r, 0, c.length - 1);
    c[i] = DIRS.filter((d) => d !== c[i])[int(r, 0, 2)];
    const end = run(start, c, rocks);
    if ((!end || key(end) !== goal) && !out.some((o) => seqText(o) === seqText(c))) out.push(c);
  }
  return out;
}

/** Quãng ngắn nhất (BFS) tránh đá */
export function shortest(start: P, target: P, rocks: P[]): Dir[] | null {
  const rk = new Set(rocks.map(key));
  const prev = new Map<number, [number, Dir]>();
  const q: P[] = [start];
  const seen = new Set([key(start)]);
  while (q.length) {
    const p = q.shift()!;
    if (key(p) === key(target)) {
      const path: Dir[] = [];
      let k = key(p);
      while (k !== key(start)) {
        const [pk, d] = prev.get(k)!;
        path.unshift(d);
        k = pk;
      }
      return path;
    }
    for (const d of DIRS) {
      const n: P = [p[0] + D[d][0], p[1] + D[d][1]];
      if (inside(n) && !rk.has(key(n)) && !seen.has(key(n))) {
        seen.add(key(n));
        prev.set(key(n), [key(p), d]);
        q.push(n);
      }
    }
  }
  return null;
}

function rocksFor(r: Rng, n: number, avoid: P[]): P[] {
  const out: P[] = [];
  while (out.length < n) {
    const c = randCell(r);
    if (!avoid.concat(out).some((a) => key(a) === key(c))) out.push(c);
  }
  return out;
}

/** Đề "robot dừng ở ô nào?" */
function whereStop(r: Rng, n: number, rocksN = 0, star = false): RmItem {
  const start = randCell(r);
  const rocks = rocksFor(r, rocksN, [start]);
  const c = walk(r, start, n, rocks);
  const end = run(start, c, rocks)!;
  return mc(r, `Robot R đi theo lệnh: ${seqText(c)}\nRobot dừng ở ô nào?`, cell(end), nearCells(end, [start]).concat([cell(start)]), `Đi từng lệnh một từ ô ${cell(start)}: ${traceText(start, c)}. Robot dừng ở ô ${cell(end)}.`, { figure: figGrid(start, undefined, rocks), star });
}

function traceText(start: P, c: Dir[]) {
  let p = start;
  const steps = [cell(p)];
  for (const d of c) {
    p = run(p, [d])!;
    steps.push(cell(p));
  }
  return steps.join(' → ');
}

/** Lặp: chuỗi ngắn lặp k lần, hợp lệ trên lưới */
function loopCase(r: Rng): { start: P; body: Dir[]; k: number } {
  for (let t = 0; t < 300; t++) {
    const body = [DIRS[int(r, 0, 3)], DIRS[int(r, 0, 3)]].filter((d, i, a) => !(i === 1 && D[d][0] === -D[a[0]][0] && D[d][1] === -D[a[0]][1]));
    if (body.length < 2) continue;
    const k = int(r, 2, 3);
    const start = randCell(r);
    const full = Array.from({ length: k }, () => body).flat();
    if (run(start, full)) return { start, body, k };
  }
  return { start: [0, 4], body: ['→', '↑'], k: 3 };
}
const loopText = (body: Dir[], k: number) => `Lặp ${k} lần [ ${seqText(body)} ]`;

const isEven = (n: number) => n % 2 === 0;

export const UNPLUGGED: RmLesson[] = [
  {
    id: 'tech-u-1',
    week: 0,
    title: 'Robot đi trên lưới ô',
    goal: 'Đọc từng lệnh và đi đúng từng bước, biết gọi tên ô bằng chữ cột và số hàng.',
    minutes: 25,
    theory:
      'Robot R chỉ hiểu 4 lệnh: **↑ lên**, **↓ xuống**, **← sang trái**, **→ sang phải**. Mỗi lệnh đi đúng **một ô**.\n' +
      'Tên ô = **chữ cột** + **số hàng**: ô ở cột C, hàng 2 là **C2**.\n' +
      'Máy tính làm **đúng từng lệnh theo thứ tự**, không đoán ý mình. Con hãy dùng ngón tay đi theo từng lệnh.',
    example: {
      problem: 'Robot ở ô B4, đi theo lệnh: → → ↑. Robot dừng ở ô nào?',
      solution: 'B4 → C4 → D4 → D3. Robot dừng ở ô D3.',
      figure: figGrid([1, 3]),
    },
    items: (r) => [whereStop(r, 3), whereStop(r, 4), whereStop(r, 5), whereStop(r, 6), whereStop(r, 8, 0, true)],
    open: 'Con tự viết một chuỗi 5 lệnh cho robot, đố bố mẹ robot dừng ở ô nào.',
  },
  {
    id: 'tech-u-2',
    week: 0,
    title: 'Viết lệnh đưa robot đến ngôi sao',
    goal: 'Lập kế hoạch đường đi, tránh đá, tìm đường ngắn nhất.',
    minutes: 30,
    theory:
      'Muốn robot đến ngôi sao, con **lập kế hoạch trước**: robot cần sang phải/trái mấy ô, lên/xuống mấy ô.\n' +
      'Ô **đá (màu xám)** robot không đi vào được, phải đi vòng.\n' +
      'Một bài có thể có **nhiều cách đúng**. Cách ngắn nhất là cách dùng ít lệnh nhất.',
    example: {
      problem: 'Robot ở A5, ngôi sao ở C4. Viết lệnh ngắn nhất.',
      solution: 'Cần sang phải 2 ô, lên 1 ô: → → ↑ (hoặc ↑ → →). 3 lệnh.',
      figure: figGrid([0, 4], [2, 3]),
    },
    items: (r) => {
      const out: RmItem[] = [];
      for (let i = 0; i < 3; i++) {
        const rocksN = i === 0 ? 0 : i;
        let start: P = randCell(r), rocks: P[] = [], target: P = start, path: Dir[] | null = null;
        for (let t = 0; t < 200; t++) {
          start = randCell(r);
          rocks = rocksFor(r, rocksN, [start]);
          target = randCell(r);
          if (rocks.some((k) => key(k) === key(target))) continue;
          path = shortest(start, target, rocks);
          if (path && path.length >= 3 && path.length <= 6) break;
          path = null;
        }
        if (!path || path.length < 3) {
          genFails.n++;
          continue;
        }
        out.push(mc(r, 'Chuỗi lệnh nào đưa robot R đến ngôi sao (không đi vào ô đá)?', seqText(path), wrongSeqs(r, start, path, rocks, target).map(seqText), `Đi thử từng lệnh: ${traceText(start, path)}.`, { figure: figGrid(start, target, rocks) }));
        if (i === 1) out.push(num('Đường ngắn nhất từ robot đến ngôi sao cần bao nhiêu lệnh?', path.length, `Ví dụ: ${seqText(path)} (${path.length} lệnh). Không có cách nào ít lệnh hơn.`, { figure: figGrid(start, target, rocks) }));
      }
      const start = randCell(r);
      const c = walk(r, start, 4);
      const end = run(start, c)!;
      const near = nearCells(end, [start]);
      const yes = r() < 0.5 || near.length === 0;
      const asked = yes ? cell(end) : near[int(r, 0, near.length - 1)];
      out.push(yesNo(`Robot ở ô ${cell(start)}. Bạn Nam viết lệnh: ${seqText(c)}. Robot có đến được ô ${asked} không?`, yes, `${traceText(start, c)}. Robot dừng ở ô ${cell(end)}, nên ${yes ? 'có' : 'không'}.`, ['Có', 'Không']));
      return out;
    },
    open: 'Tìm HAI chuỗi lệnh khác nhau cùng đưa robot đến một ô. Cách nào ngắn hơn?',
  },
  {
    id: 'tech-u-3',
    week: 0,
    title: 'Thám tử tìm lỗi (gỡ lỗi)',
    goal: 'Chạy thử từng lệnh để tìm lệnh sai, rồi sửa lại.',
    minutes: 30,
    theory:
      'Lỗi trong chương trình gọi là **bug**. Tìm và sửa lỗi gọi là **gỡ lỗi (debug)**.\n' +
      'Cách làm: **chạy thử từng lệnh**, ghi lại robot đang ở ô nào. Lệnh đầu tiên làm robot đi lệch khỏi đường đúng là lệnh sai.\n' +
      'Lập trình viên giỏi nào cũng gặp lỗi. Điều quan trọng là **kiên nhẫn kiểm tra**.',
    example: {
      problem: 'Robot ở A5 cần đến C5. Lệnh: → ↑ →. Lệnh nào sai?',
      solution: 'A5 → B5 → B4 → C4: robot dừng ở C4, sai. Lệnh thứ 2 (↑) làm robot lệch, sửa thành →: → → là đúng.',
    },
    items: (r) => {
      const out: RmItem[] = [];
      for (let i = 0; i < 3; i++) {
        let start = randCell(r), good = walk(r, start, 4 + i);
        let pos = int(r, 0, good.length - 1), bad = [...good], found = false;
        for (let t = 0; t < 300; t++) {
          start = randCell(r);
          good = walk(r, start, 4 + i);
          pos = int(r, 0, good.length - 1);
          bad = [...good];
          const alt = DIRS.filter((d) => d !== good[pos] && run(start, [...good.slice(0, pos), d]));
          if (!alt.length) continue;
          bad[pos] = alt[int(r, 0, alt.length - 1)];
          const tgt = run(start, good)!;
          const e = run(start, bad);
          if (e && key(e) === key(tgt)) continue;
          // Chỉ đúng một chỗ sửa được: đổi lệnh ở vị trí khác không đưa robot tới đích
          const other = bad.some((_, j) => j !== pos && DIRS.some((d) => { const c = [...bad]; c[j] = d; const z = run(start, c); return !!z && key(z) === key(tgt); }));
          if (!other) {
            found = true;
            break;
          }
        }
        if (!found) genFails.n++;
        const target = run(start, good)!;
        if (i < 2)
          out.push(num(`Robot cần đến ngôi sao nhưng lệnh có MỘT lệnh sai: ${seqText(bad)}\nLệnh thứ mấy bị sai?`, pos + 1, `Đường đúng: ${seqText(good)}. Lệnh thứ ${pos + 1} phải là ${good[pos]} chứ không phải ${bad[pos]}.`, { figure: figGrid(start, target) }));
        else out.push(mc(r, `Lệnh ${seqText(bad)} có một lệnh sai. Sửa thế nào cho robot đến ngôi sao?`, seqText(good), wrongSeqs(r, start, good, [], target).map(seqText), `Chạy thử: ${traceText(start, good)}.`, { figure: figGrid(start, target) }));
      }
      out.push(mc(r, 'Khi chương trình chạy sai, con nên làm gì trước tiên?', 'Chạy thử từng lệnh xem robot đi lệch ở đâu', ['Xóa hết viết lại từ đầu', 'Đoán một lệnh rồi đổi', 'Bỏ qua, coi như đúng'], 'Chạy thử từng bước giúp tìm đúng chỗ sai, không phải làm lại tất cả.'));
      out.push(open('⭐ Con viết một chuỗi lệnh CÓ LỖI và đố bạn (hoặc bố mẹ) tìm ra lệnh sai.', 'Bố mẹ đọc cùng con: chuỗi lệnh có đúng một lỗi và con biết lỗi ở đâu.', { star: true }));
      return out;
    },
    open: 'Kể lại một lần con làm sai (bài Toán, đồ chơi…) rồi tự tìm ra chỗ sai. Con đã "gỡ lỗi" thế nào?',
  },
  {
    id: 'tech-u-4',
    week: 0,
    title: 'Vòng lặp: viết ngắn mà làm nhiều',
    goal: 'Hiểu lệnh "Lặp k lần", đổi qua lại giữa chuỗi dài và vòng lặp.',
    minutes: 30,
    theory:
      'Khi một nhóm lệnh **lặp lại nhiều lần**, ta viết gọn bằng **vòng lặp**.\n' +
      '→ ↑ → ↑ → ↑ viết gọn thành: **Lặp 3 lần [ → ↑ ]**.\n' +
      'Số lệnh robot thực hiện = số lệnh trong ngoặc × số lần lặp.',
    example: {
      problem: 'Lặp 4 lần [ → ] rồi ↑. Robot đi tất cả bao nhiêu bước?',
      solution: '4 bước sang phải, thêm 1 bước lên: 5 bước.',
    },
    items: (r) => {
      const a = loopCase(r), b = loopCase(r), c = loopCase(r);
      const fullA = Array.from({ length: a.k }, () => a.body).flat();
      const endB = run(b.start, Array.from({ length: b.k }, () => b.body).flat())!;
      const fullC = Array.from({ length: c.k }, () => c.body).flat();
      const n1 = int(r, 3, 6), n2 = int(r, 2, 4);
      return [
        num(`${loopText(a.body, a.k)}. Robot thực hiện tất cả bao nhiêu bước?`, a.body.length * a.k, `${a.body.length} lệnh × ${a.k} lần = ${a.body.length * a.k} bước: ${seqText(fullA)}.`),
        mc(r, `Robot R chạy: ${loopText(b.body, b.k)}. Robot dừng ở ô nào?`, cell(endB), nearCells(endB, [b.start]).concat([cell(b.start)]), `Viết ra đầy đủ rồi đi từng bước: ${traceText(b.start, Array.from({ length: b.k }, () => b.body).flat())}.`, { figure: figGrid(b.start) }),
        mc(r, `Chuỗi ${seqText(fullC)} viết gọn bằng vòng lặp nào?`, loopText(c.body, c.k), [loopText(c.body, c.k + 1), loopText([...c.body].reverse() as Dir[], c.k), loopText([c.body[0]], c.k * 2)], `Nhóm "${seqText(c.body)}" lặp lại ${c.k} lần.`),
        num(`Lặp ${n1} lần [ → ] rồi Lặp ${n2} lần [ ↓ ]. Robot đi tất cả bao nhiêu bước?`, n1 + n2, `${n1} + ${n2} = ${n1 + n2} bước.`),
        yesNo('Vòng lặp giúp chương trình ngắn hơn và ít viết nhầm hơn. Đúng hay sai?', true, 'Đúng: viết ít lệnh hơn thì ít chỗ để nhầm hơn, sửa cũng dễ hơn.'),
        open('⭐ Viết một vòng lặp để robot đi theo hình "bậc thang" từ ô A5 lên ô E1.', 'Ví dụ: Lặp 4 lần [ → ↑ ]. Từ A5: B5, B4, C4, C3, D3, D2, E2, E1.', { star: true }),
      ];
    },
    open: 'Trong đời sống, việc gì con làm "lặp lại nhiều lần"? Viết nó thành một vòng lặp (ví dụ: Lặp 20 lần [ đánh răng một lượt ]).',
  },
  {
    id: 'tech-u-5',
    week: 0,
    title: 'Máy phân loại: nếu … thì …',
    goal: 'Làm theo quy tắc "Nếu … thì … nếu không thì …" để xếp đồ vật vào đúng hộp.',
    minutes: 25,
    theory:
      'Máy tính ra quyết định bằng **điều kiện**: **Nếu** điều kiện đúng **thì** làm việc A, **nếu không thì** làm việc B.\n' +
      'Ví dụ máy phân loại số: **Nếu số là số chẵn thì** cho vào hộp A, **nếu không thì** cho vào hộp B.\n' +
      'Có máy dùng **hai điều kiện cùng lúc** ("chẵn **và** lớn hơn 10"): cả hai đều đúng mới vào hộp A.',
    example: {
      problem: 'Quy tắc: Nếu số lớn hơn 50 thì vào hộp A, nếu không thì vào hộp B. Số 50 vào hộp nào?',
      solution: '50 không lớn hơn 50 (50 bằng 50), nên điều kiện sai → hộp B.',
    },
    items: (r) => {
      const x = int(r, 11, 99), y = int(r, 3, 30), lim = int(r, 10, 20);
      const list = shuffle(r, Array.from({ length: 8 }, () => int(r, 1, 40)));
      const countA = list.filter((v) => isEven(v)).length;
      const both = list.filter((v) => isEven(v) && v > lim).length;
      const shapes = [
        { n: 'tam giác', s: 3 },
        { n: 'hình vuông', s: 4 },
        { n: 'hình chữ nhật', s: 4 },
        { n: 'ngũ giác', s: 5 },
        { n: 'lục giác', s: 6 },
      ];
      const sh = shapes[int(r, 0, shapes.length - 1)];
      return [
        mc(r, `Máy phân loại: Nếu số là số CHẴN thì vào hộp A, nếu không thì vào hộp B. Số ${x} vào hộp nào?`, isEven(x) ? 'Hộp A' : 'Hộp B', ['Hộp A', 'Hộp B'], `${x} ${isEven(x) ? 'chia hết cho 2, là số chẵn' : 'không chia hết cho 2, là số lẻ'} → ${isEven(x) ? 'hộp A' : 'hộp B'}.`, { fixed: ['Hộp A', 'Hộp B'] }),
        num(`Cho các số ${list.join(', ')} qua máy ở câu trên. Hộp A nhận được bao nhiêu số?`, countA, `Các số chẵn: ${list.filter(isEven).join(', ') || 'không có'} → ${countA} số.`),
        mc(r, `Máy mới: Nếu số là số chẵn VÀ lớn hơn ${lim} thì vào hộp A, nếu không thì vào hộp B. Số ${y} vào hộp nào?`, isEven(y) && y > lim ? 'Hộp A' : 'Hộp B', ['Hộp A', 'Hộp B'], `${y} ${isEven(y) ? 'là số chẵn' : 'là số lẻ'} và ${y > lim ? 'lớn hơn' : 'không lớn hơn'} ${lim}. ${isEven(y) && y > lim ? 'Cả hai đúng → hộp A' : 'Không đủ cả hai điều kiện → hộp B'}.`, { fixed: ['Hộp A', 'Hộp B'] }),
        num(`⭐ Cho các số ${list.join(', ')} qua máy "chẵn VÀ lớn hơn ${lim}". Hộp A nhận được bao nhiêu số?`, both, `Số chẵn lớn hơn ${lim}: ${list.filter((v) => isEven(v) && v > lim).join(', ') || 'không có'} → ${both} số.`, { star: true }),
        mc(r, `Máy phân loại hình: Nếu hình có ĐÚNG 4 cạnh thì vào hộp A, nếu không thì vào hộp B. Hình ${sh.n} vào hộp nào?`, sh.s === 4 ? 'Hộp A' : 'Hộp B', ['Hộp A', 'Hộp B'], `${sh.n[0].toUpperCase() + sh.n.slice(1)} có ${sh.s} cạnh → ${sh.s === 4 ? 'hộp A' : 'hộp B'}.`, { fixed: ['Hộp A', 'Hộp B'] }),
      ];
    },
    open: 'Con tự thiết kế một máy phân loại (đồ chơi, con vật, đồ ăn…) với quy tắc "Nếu … thì … nếu không thì …". Viết quy tắc và thử với 3 đồ vật.',
  },
  {
    id: 'tech-u-6',
    week: 0,
    title: 'Thuật toán trong đời sống',
    goal: 'Viết các bước rõ ràng, đúng thứ tự, có điều kiện và vòng lặp cho việc hằng ngày.',
    minutes: 30,
    theory:
      '**Thuật toán** là các bước làm một việc, viết **rõ ràng** và **đúng thứ tự**, ai làm theo cũng ra cùng kết quả.\n' +
      'Một thuật toán có thể có **điều kiện** (nếu trời mưa thì mang áo mưa) và **vòng lặp** (lặp lại đến khi sạch).\n' +
      'Thử thách: viết sao cho **một robot** (không biết gì) cũng làm được.',
    example: {
      problem: 'Viết thuật toán rửa tay.',
      solution: '1. Mở vòi nước. 2. Làm ướt tay. 3. Xoa xà phòng. 4. Lặp 20 lần [chà hai bàn tay]. 5. Xả sạch xà phòng. 6. Tắt vòi. 7. Lau khô tay.',
    },
    items: (r) => {
      const tea = ['Lấy cốc', 'Cho túi trà vào cốc', 'Rót nước nóng', 'Đợi 3 phút', 'Bỏ túi trà ra'];
      const wrongOrder = (a: string[]) => {
        const b = [...a];
        const i = int(r, 0, a.length - 2);
        [b[i], b[i + 1]] = [b[i + 1], b[i]];
        return b;
      };
      const st = randCell(r);
      const fork = int(r, 0, 1) === 0;
      const lc = loopCase(r);
      const endL = run(lc.start, Array.from({ length: lc.k }, () => lc.body).flat())!;
      return [
        mc(r, 'Thứ tự nào đúng để pha một cốc trà?', tea.join(' → '), [wrongOrder(tea).join(' → '), wrongOrder(tea).join(' → '), [...tea].reverse().join(' → ')], 'Phải có cốc trước, cho trà vào, rót nước, đợi rồi mới bỏ túi trà ra.'),
        mc(r, `Thuật toán đi học: "Nếu trời mưa thì mặc áo mưa, nếu không thì đội mũ." Hôm nay trời ${fork ? 'mưa' : 'nắng'}. Con làm gì?`, fork ? 'Mặc áo mưa' : 'Đội mũ', ['Mặc áo mưa', 'Đội mũ', 'Cả hai', 'Không làm gì'], fork ? 'Điều kiện "trời mưa" đúng → mặc áo mưa.' : 'Điều kiện "trời mưa" sai → làm việc sau "nếu không thì": đội mũ.'),
        mc(r, 'Câu lệnh nào đủ rõ để một robot làm được?', 'Đi thẳng 3 bước rồi rẽ phải', ['Đi ra chỗ kia', 'Làm cho xong nhé', 'Đi đâu đó gần đây'], 'Robot cần biết chính xác làm gì, bao nhiêu, theo hướng nào.'),
        mc(r, `Robot R chạy: ${loopText(lc.body, lc.k)}. Robot dừng ở ô nào?`, cell(endL), nearCells(endL, [lc.start]).concat([cell(lc.start)]), `${traceText(lc.start, Array.from({ length: lc.k }, () => lc.body).flat())}.`, { figure: figGrid(lc.start) }),
        whereStop(r, 7, 2, true),
        open(`Robot đang ở ô ${cell(st)}. Viết một thuật toán (có thể dùng vòng lặp) để robot đi qua cả 4 góc của lưới rồi về chỗ cũ.`, 'Bố mẹ cùng con chạy thử từng lệnh trên lưới để kiểm tra.'),
      ];
    },
    open: 'Viết thuật toán cho một việc con làm mỗi sáng (có ít nhất một "nếu … thì …" và một "lặp").',
  },
];
