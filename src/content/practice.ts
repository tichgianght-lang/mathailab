/*
 * Bài luyện Toán tự sinh theo 7 nhóm × 5 cấp.
 * Mỗi câu sinh từ một mẫu + bộ số ngẫu nhiên có hạt giống (seed) cố định, nên:
 *  - cùng con, cùng ngày, cùng buổi → cùng đề (làm dở mở lại không đổi đề);
 *  - Minh Tú và Minh Hà có seed khác nhau → cùng chủ đề nhưng khác số liệu;
 *  - đáp án được tính từ chính các số đã sinh (kiểm thử trong tests/practice.test.ts).
 * Độ khó thực d = cấp (lớp 2) hoặc cấp + 2 (lớp 4).
 */
import type { GroupId, Question } from './types';

export type Rng = () => number;

export function rngFrom(seed: string): Rng {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const pick = <T,>(r: Rng, a: readonly T[]) => a[Math.floor(r() * a.length)];
export const fmt = (n: number) => n.toLocaleString('vi-VN').replace(/\./g, ' ');

type Gen = Omit<Question, 'id' | 'group' | 'level'>;
type Maker = (r: Rng, d: number) => Gen;

const NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hoa', 'Khôi', 'Lan', 'Mai', 'Nam', 'Phúc', 'Quân', 'Thảo'];
const FRUITS = ['quả táo', 'quả cam', 'quả lê', 'quả xoài', 'quả quýt'];

/* ---------------- Nhóm 1. Số học ---------------- */
const g1: Maker[] = [
  (r, d) => {
    if (d <= 1) {
      const a = int(r, 15, 59), b = int(r, 12, 99 - a);
      return { kind: 'num', prompt: `${a} + ${b} = ?`, answer: a + b, explain: `${a} + ${b} = ${a + b}.` };
    }
    if (d === 2) {
      let a = int(r, 11, 39);
      if (a % 10 === 0) a++;
      let b = int(r, 12, 38);
      if (b % 10 === 0) b++;
      const c = 10 - (a % 10) + 10 * int(r, 0, 2), e = 10 - (b % 10);
      const sum = a + b + c + e;
      return { kind: 'num', prompt: `Tính nhanh: ${a} + ${b} + ${c} + ${e} = ?`, answer: sum, explain: `Ghép thành số tròn chục: (${a} + ${c}) + (${b} + ${e}) = ${a + c} + ${b + e} = ${sum}.` };
    }
    if (d === 3) {
      const a = int(r, 402, 951), b = int(r, 118, a - 100);
      return r() < 0.5
        ? { kind: 'num', prompt: `${a} − ${b} = ?`, answer: a - b, explain: `${a} − ${b} = ${a - b}.` }
        : { kind: 'num', prompt: `${b} + ${a - b} = ?`, answer: a, explain: `${b} + ${a - b} = ${a}.` };
    }
    if (d <= 5) {
      const s = int(r, 1, 6), n = d === 4 ? int(r, 9, 13) : int(r, 14, 20), step = d === 4 ? 1 : pick(r, [2, 3]);
      const last = s + (n - 1) * step;
      const total = ((s + last) * n) / 2;
      return {
        kind: 'num',
        prompt: `Tính tổng: ${s} + ${s + step} + ${s + 2 * step} + … + ${last} (các số cách đều nhau ${step} đơn vị).`,
        answer: total,
        explain: `Có ${n} số. Ghép số đầu với số cuối: ${s} + ${last} = ${s + last}. Tổng = ${s + last} × ${n} : 2 = ${total}.`,
      };
    }
    if (d === 6) {
      const a = int(r, 12, 98), b = int(r, 12, 60), c = 100 - b;
      return { kind: 'num', prompt: `Tính nhanh: ${a} × ${b} + ${a} × ${c} = ?`, answer: a * 100, explain: `${a} × (${b} + ${c}) = ${a} × 100 = ${a * 100}.` };
    }
    const a = int(r, 125, 875), k = pick(r, [8, 4]), m = k === 8 ? 125 : 25;
    return { kind: 'num', prompt: `Tính nhanh: ${m} × ${a} × ${k} = ?`, answer: m * a * k, explain: `${m} × ${k} = ${m * k}; ${m * k} × ${a} = ${fmt(m * a * k)}.` };
  },
  (r, d) => {
    // Tìm số lớn nhất / nhỏ nhất theo điều kiện chữ số
    const digits = d <= 3 ? 2 : 3;
    const s = digits === 2 ? int(r, 5, 16) : int(r, 6, 24);
    const big = r() < 0.5;
    const all: number[] = [];
    for (let x = digits === 2 ? 10 : 100; x < (digits === 2 ? 100 : 1000); x++) {
      const ds = String(x).split('').map(Number);
      if (ds.reduce((a, b) => a + b, 0) !== s) continue;
      if (d >= 5 && new Set(ds).size !== ds.length) continue;
      all.push(x);
    }
    const ans = big ? Math.max(...all) : Math.min(...all);
    return {
      kind: 'num',
      prompt: `Tìm số ${big ? 'lớn' : 'bé'} nhất có ${digits} chữ số${d >= 5 ? ' khác nhau' : ''} mà tổng các chữ số bằng ${s}.`,
      answer: ans,
      explain: `${big ? 'Muốn số lớn nhất, chữ số hàng cao nhất phải lớn nhất có thể' : 'Muốn số bé nhất, chữ số hàng cao nhất phải bé nhất có thể'}. Số cần tìm là ${ans}.`,
    };
  },
];

/* ---------------- Nhóm 2. Logic ---------------- */
const SH = ['▲', '■', '●', '★'];
const g2: Maker[] = [
  (r, d) => {
    if (d <= 2) {
      const t = int(r, 2, 4), m = int(r, 2, 3), nt = int(r, 1, 3), np = int(r, 1, 2);
      const [f1, f2] = [pick(r, FRUITS), 'quả mận'];
      const ans = nt * t + np * m;
      return {
        kind: 'num',
        prompt: `1 ${f1} nặng bằng ${t} ${f2}. 1 quả lê nặng bằng ${m} ${f2}. Hỏi ${nt} ${f1} và ${np} quả lê nặng bằng bao nhiêu ${f2}?`,
        answer: ans,
        explain: `${nt} ${f1} = ${nt * t} ${f2}; ${np} quả lê = ${np * m} ${f2}; tổng ${ans}.`,
      };
    }
    if (d <= 4) {
      const a = int(r, 3, 9), b = int(r, 2, 9), c = int(r, 1, 9);
      return {
        kind: 'num',
        prompt: `Mỗi hình giống nhau là cùng một số.\n${SH[0]} + ${SH[0]} = ${2 * a}\n${SH[0]} + ${SH[1]} = ${a + b}\n${SH[1]} + ${SH[2]} = ${b + c}\nHỏi ${SH[2]} bằng bao nhiêu?`,
        answer: c,
        explain: `${SH[0]} = ${a}, nên ${SH[1]} = ${b}, nên ${SH[2]} = ${c}.`,
      };
    }
    let a = int(r, 4, 30), b = int(r, 4, 30), c = int(r, 4, 30);
    if (d >= 6) [a, b, c] = [a * 3, b * 3, c * 2];
    return {
      kind: 'num',
      prompt: `Mỗi hình là một số.\n${SH[0]} + ${SH[1]} = ${a + b}\n${SH[1]} + ${SH[2]} = ${b + c}\n${SH[0]} + ${SH[2]} = ${a + c}\nHỏi ${SH[0]} + ${SH[1]} + ${SH[2]} bằng bao nhiêu?`,
      answer: a + b + c,
      explain: `Cộng cả ba dòng: mỗi hình được tính 2 lần, tổng = ${2 * (a + b + c)}. Vậy ba hình cộng lại = ${2 * (a + b + c)} : 2 = ${a + b + c}.`,
    };
  },
  (r, d) => {
    // Nghĩ một số
    const x = int(r, 5, d <= 3 ? 30 : 90);
    if (d <= 3) {
      const a = int(r, 5, 20), b = int(r, 3, Math.min(9, x + a - 1));
      const res = x + a - b;
      return { kind: 'num', prompt: `${pick(r, NAMES)} nghĩ một số. Lấy số đó cộng ${a} rồi trừ ${b} thì được ${res}. Số ${pick(r, ['bạn ấy', 'bạn'])} nghĩ là bao nhiêu?`, answer: x, explain: `Làm ngược lại: ${res} + ${b} − ${a} = ${x}.` };
    }
    const k = d <= 5 ? 2 : int(r, 3, 6), a = int(r, 4, 25), b = int(r, 3, 15);
    const res = (x + a) * k - b;
    return {
      kind: 'num',
      prompt: `${pick(r, NAMES)} nghĩ một số. Lấy số đó cộng ${a}, được bao nhiêu nhân với ${k}, rồi trừ đi ${b} thì được ${res}. Tìm số đã nghĩ.`,
      answer: x,
      explain: `Làm ngược: (${res} + ${b}) : ${k} − ${a} = ${(res + b) / k} − ${a} = ${x}.`,
    };
  },
  (r, d) => {
    // Xếp hàng / so sánh
    const ppl = [...NAMES].sort(() => r() - 0.5).slice(0, d <= 3 ? 3 : 4);
    const order = [...ppl]; // từ cao đến thấp
    const clues: string[] = [];
    for (let i = 0; i + 1 < order.length; i++) clues.push(`${order[i]} cao hơn ${order[i + 1]}`);
    const shown = [...clues].sort(() => r() - 0.5);
    const askTall = r() < 0.5;
    const ans = askTall ? order[0] : order[order.length - 1];
    return {
      kind: 'mc',
      prompt: `${shown.join('. ')}. Ai ${askTall ? 'cao nhất' : 'thấp nhất'}?`,
      options: [...ppl].sort(),
      answer: ans,
      explain: `Xếp theo thứ tự từ cao đến thấp: ${order.join(', ')}.`,
    };
  },
];

/* ---------------- Nhóm 3. Tổ hợp ---------------- */
const g3: Maker[] = [
  (r, d) => {
    if (d <= 2) {
      const a = int(r, 2, 4), b = int(r, 2, 4);
      return { kind: 'num', prompt: `Bé có ${a} cái áo khác nhau và ${b} cái quần khác nhau. Bé có bao nhiêu cách chọn 1 áo và 1 quần?`, answer: a * b, explain: `Mỗi áo đi với ${b} quần: ${a} × ${b} = ${a * b} cách.` };
    }
    if (d <= 4) {
      const n = d === 3 ? int(r, 4, 6) : int(r, 6, 9);
      return { kind: 'num', prompt: `${n} bạn gặp nhau, cứ hai bạn bắt tay nhau đúng một lần. Có tất cả bao nhiêu cái bắt tay?`, answer: (n * (n - 1)) / 2, explain: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${(n * (n - 1)) / 2}.` };
    }
    const n = d === 5 ? 10 : int(r, 12, 20);
    return { kind: 'num', prompt: `Có ${n} đội bóng thi đấu vòng tròn, mỗi đội gặp mỗi đội khác đúng một trận. Có tất cả bao nhiêu trận đấu?`, answer: (n * (n - 1)) / 2, explain: `Mỗi đội đá ${n - 1} trận; ${n} × ${n - 1} = ${n * (n - 1)}, mỗi trận được đếm 2 lần nên có ${(n * (n - 1)) / 2} trận.` };
  },
  (r, d) => {
    // Lập số từ các chữ số
    const withZero = d >= 4;
    const k = d <= 3 ? 3 : 4;
    const pool = withZero ? [0, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => r() - 0.5).slice(0, k - 1)] : [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => r() - 0.5).slice(0, k);
    const len = d <= 4 ? 2 : 3;
    let count = 0;
    const rec = (used: number[]) => {
      if (used.length === len) {
        if (pool[used[0]] !== 0) count++;
        return;
      }
      for (let i = 0; i < pool.length; i++) if (!used.includes(i)) rec([...used, i]);
    };
    rec([]);
    const ds = [...pool].sort((a, b) => a - b).join(', ');
    return {
      kind: 'num',
      prompt: `Từ các chữ số ${ds}, lập được bao nhiêu số có ${len} chữ số khác nhau?`,
      answer: count,
      explain: withZero ? `Chữ số 0 không đứng đầu. Đếm theo chữ số hàng cao nhất rồi nhân: có ${count} số.` : `Chọn hàng cao nhất có ${pool.length} cách, các hàng sau giảm dần: có ${count} số.`,
    };
  },
  (r, d) => {
    const s = d <= 3 ? int(r, 3, 9) : int(r, 10, 17);
    const len = d <= 5 ? 2 : 3;
    let count = 0;
    for (let x = len === 2 ? 10 : 100; x < (len === 2 ? 100 : 1000); x++) if (String(x).split('').reduce((a, b) => a + Number(b), 0) === s) count++;
    return { kind: 'num', prompt: `Có bao nhiêu số có ${len} chữ số mà tổng các chữ số bằng ${s}?`, answer: count, explain: `Liệt kê theo chữ số hàng cao nhất từ bé đến lớn, đếm được ${count} số.` };
  },
];

/* ---------------- Nhóm 4. Hình học (tính toán, đếm theo quy luật) ---------------- */
const g4: Maker[] = [
  (r, d) => {
    if (d <= 2) {
      const n = int(r, 3, 4), segs = Array.from({ length: n }, () => int(r, 3, 15));
      const s = segs.reduce((a, b) => a + b, 0);
      return { kind: 'num', unit: 'cm', prompt: `Một đường gấp khúc gồm ${n} đoạn dài ${segs.join(' cm, ')} cm. Đường gấp khúc dài bao nhiêu xăng-ti-mét?`, answer: s, explain: `${segs.join(' + ')} = ${s} cm.` };
    }
    if (d <= 4) {
      const a = int(r, 6, 25), b = int(r, 3, a - 1);
      const ask = r() < 0.5;
      return ask
        ? { kind: 'num', unit: 'cm', prompt: `Hình chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm. Tính chu vi.`, answer: 2 * (a + b), explain: `(${a} + ${b}) × 2 = ${2 * (a + b)} cm.` }
        : { kind: 'num', unit: 'cm', prompt: `Một hình vuông có chu vi ${4 * a} cm. Cạnh hình vuông dài bao nhiêu xăng-ti-mét?`, answer: a, explain: `${4 * a} : 4 = ${a} cm.` };
    }
    const a = int(r, 8, 40), b = int(r, 4, a - 2);
    if (d === 5) return { kind: 'num', unit: 'cm²', prompt: `Hình chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm. Tính diện tích.`, answer: a * b, explain: `${a} × ${b} = ${a * b} cm².` };
    const p = 2 * (a + b), diff = a - b;
    return { kind: 'num', unit: 'cm²', prompt: `Hình chữ nhật có chu vi ${p} cm, chiều dài hơn chiều rộng ${diff} cm. Tính diện tích.`, answer: a * b, explain: `Nửa chu vi ${p / 2} cm. Dài (${p / 2} + ${diff}) : 2 = ${a} cm, rộng ${b} cm. Diện tích ${a * b} cm².` };
  },
  (r, d) => {
    if (d <= 4) {
      const n = d <= 3 ? int(r, 3, 5) : int(r, 5, 7);
      return { kind: 'num', prompt: `Trên một đường thẳng có ${n} điểm. Có bao nhiêu đoạn thẳng có hai đầu là hai trong các điểm đó?`, answer: (n * (n - 1)) / 2, explain: `Từ điểm đầu nối được ${n - 1} đoạn, điểm sau ${n - 2} đoạn, …: ${(n * (n - 1)) / 2} đoạn.` };
    }
    const n = d === 5 ? int(r, 3, 5) : int(r, 5, 9);
    return { kind: 'num', prompt: `Một băng giấy hình chữ nhật được chia thành ${n} ô vuông bằng nhau xếp thành một hàng. Có bao nhiêu hình chữ nhật (kể cả hình vuông) trên băng giấy?`, answer: (n * (n + 1)) / 2, explain: `Có ${n + 1} vạch dọc, mỗi cặp vạch tạo một hình: ${n} + ${n - 1} + … + 1 = ${(n * (n + 1)) / 2}.` };
  },
];

/* ---------------- Nhóm 5. Có lời văn ---------------- */
const g5: Maker[] = [
  (r, d) => {
    const nm = pick(r, NAMES);
    if (d <= 1) {
      const a = int(r, 20, 60), b = int(r, 5, a - 5);
      return { kind: 'num', prompt: `${nm} có ${a} cái kẹo, cho em ${b} cái. ${nm} còn lại bao nhiêu cái kẹo?`, answer: a - b, explain: `${a} − ${b} = ${a - b}.` };
    }
    if (d === 2) {
      const a = int(r, 15, 40), b = int(r, 3, 12), c = int(r, 4, 20);
      return { kind: 'num', prompt: `${nm} có ${a} viên bi. ${nm} cho bạn ${b} viên, sau đó được anh cho thêm ${c} viên. Lúc này ${nm} có bao nhiêu viên bi?`, answer: a - b + c, explain: `${a} − ${b} + ${c} = ${a - b + c}.` };
    }
    if (d === 3) {
      const m = int(r, 26, 40), c = int(r, 5, 10), later = int(r, c + 3, c + 12);
      return { kind: 'num', unit: 'tuổi', prompt: `Năm nay mẹ ${m} tuổi, con ${c} tuổi. Khi con ${later} tuổi thì mẹ bao nhiêu tuổi?`, answer: later + m - c, explain: `Mẹ luôn hơn con ${m - c} tuổi: ${later} + ${m - c} = ${later + m - c}.` };
    }
    if (d === 4) {
      const pieces = int(r, 4, 9), t = int(r, 2, 6);
      return { kind: 'num', unit: 'phút', prompt: `Bác thợ cưa một khúc gỗ thành ${pieces} đoạn. Mỗi lần cưa mất ${t} phút. Bác cưa hết bao nhiêu phút?`, answer: (pieces - 1) * t, explain: `${pieces} đoạn cần ${pieces - 1} lần cưa: ${pieces - 1} × ${t} = ${(pieces - 1) * t} phút.` };
    }
    if (d === 5) {
      const gap = pick(r, [2, 3, 4, 5]), n = int(r, 6, 15), len = gap * (n - 1);
      const both = r() < 0.5;
      return {
        kind: 'num',
        prompt: `Người ta trồng cây ở một bên đường dài ${len} m, cây nọ cách cây kia ${gap} m${both ? ', hai đầu đường đều có cây' : ', đầu đường có cây còn cuối đường không trồng'}. Hỏi trồng bao nhiêu cây?`,
        answer: both ? n : n - 1,
        explain: `${len} : ${gap} = ${n - 1} khoảng cách. ${both ? `Hai đầu đều có cây nên số cây = ${n - 1} + 1 = ${n}.` : `Số cây bằng số khoảng cách: ${n - 1}.`}`,
      };
    }
    const big = int(r, 30, 400), small = int(r, 10, big - 5);
    if (d === 6) return { kind: 'num', prompt: `Tổng của hai số là ${big + small}, hiệu của chúng là ${big - small}. Tìm số bé.`, answer: small, explain: `Số bé = (${big + small} − ${big - small}) : 2 = ${small}.` };
    const k = int(r, 2, 5), s = int(r, 12, 80);
    return { kind: 'num', prompt: `Hai thùng có tất cả ${s * (k + 1)} lít dầu. Thùng thứ nhất có số dầu gấp ${k} lần thùng thứ hai. Thùng thứ hai có bao nhiêu lít dầu?`, unit: 'lít', answer: s, explain: `Thùng hai là 1 phần, thùng một ${k} phần, tổng ${k + 1} phần. ${s * (k + 1)} : ${k + 1} = ${s} lít.` };
  },
  (r, d) => {
    // Trung bình cộng / chia đều
    if (d <= 3) {
      const per = int(r, 3, 9), k = int(r, 2, 5);
      return { kind: 'num', prompt: `Có ${per * k} quyển vở chia đều cho ${k} bạn. Mỗi bạn được mấy quyển?`, answer: per, explain: `${per * k} : ${k} = ${per}.` };
    }
    if (d <= 5) {
      const rows = int(r, 3, 8), per = pick(r, [2, 5]), more = int(r, 2, 9);
      return { kind: 'num', prompt: `Lớp xếp thành ${rows} hàng, mỗi hàng ${per} bạn. Sau đó có thêm ${more} bạn đến. Lúc này có tất cả bao nhiêu bạn?`, answer: rows * per + more, explain: `${per} × ${rows} = ${rows * per}; ${rows * per} + ${more} = ${rows * per + more} bạn.` };
    }
    const n = d <= 6 ? 3 : 4, avg = int(r, 30, d <= 5 ? 60 : 300);
    const xs = Array.from({ length: n - 1 }, () => avg + int(r, -12, 9));
    const last = avg * n - xs.reduce((a, b) => a + b, 0);
    const all = [...xs, last];
    if (d <= 6) return { kind: 'num', prompt: `Tìm trung bình cộng của các số ${all.join(', ')}.`, answer: avg, explain: `(${all.join(' + ')}) : ${n} = ${avg * n} : ${n} = ${avg}.` };
    return { kind: 'num', prompt: `Trung bình cộng của ${n} số là ${avg}. Biết ${n - 1} số đầu là ${xs.join(', ')}. Tìm số còn lại.`, answer: last, explain: `Tổng ${n} số = ${avg} × ${n} = ${avg * n}. Số còn lại = ${avg * n} − ${xs.reduce((a, b) => a + b, 0)} = ${last}.` };
  },
];

/* ---------------- Nhóm 6. Olympic ---------------- */
const g6: Maker[] = [
  (r, d) => {
    if (d <= 2) {
      const s = int(r, 1, 20), st = int(r, 2, d === 1 ? 3 : 7);
      const seq = Array.from({ length: 4 }, (_, i) => s + i * st);
      return { kind: 'num', prompt: `Số tiếp theo của dãy: ${seq.join(', ')}, …`, answer: s + 4 * st, explain: `Mỗi số hơn số trước ${st}.` };
    }
    if (d <= 4) {
      const s = int(r, 1, 10), g = int(r, 1, 3);
      const seq = [s];
      for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + g + (i - 1));
      const nx = seq[4] + g + 4;
      return { kind: 'num', prompt: `Số tiếp theo của dãy: ${seq.join(', ')}, …`, answer: nx, explain: `Khoảng cách tăng dần ${g}, ${g + 1}, ${g + 2}, ${g + 3}, nên tiếp theo cộng ${g + 4}: ${nx}.` };
    }
    if (d === 5) {
      const a = int(r, 1, 4), b = int(r, a, 6);
      const seq = [a, b];
      for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]);
      return { kind: 'num', prompt: `Số tiếp theo của dãy: ${seq.join(', ')}, …`, answer: seq[4] + seq[5], explain: `Mỗi số bằng tổng hai số đứng ngay trước: ${seq[4]} + ${seq[5]} = ${seq[4] + seq[5]}.` };
    }
    const s = int(r, 2, 9), st = int(r, 3, 9), n = int(r, 25, 120);
    return { kind: 'num', prompt: `Cho dãy số ${s}, ${s + st}, ${s + 2 * st}, ${s + 3 * st}, … Số thứ ${n} của dãy là số nào?`, answer: s + (n - 1) * st, explain: `Số thứ ${n} = ${s} + (${n} − 1) × ${st} = ${s + (n - 1) * st}.` };
  },
  (r, d) => {
    if (d <= 5) {
      const h = int(r, 8, d <= 4 ? 15 : 30), up = int(r, 3, 5), down = int(r, 1, up - 1);
      let pos = 0, day = 0;
      for (;;) {
        day++;
        pos += up;
        if (pos >= h) break;
        pos -= down;
      }
      return { kind: 'num', prompt: `Một con ốc sên bò lên cột cao ${h} m. Ban ngày bò lên ${up} m, ban đêm tụt xuống ${down} m. Hỏi đến ngày thứ mấy ốc sên lên tới đỉnh cột?`, answer: day, explain: `Mỗi ngày đêm lên được ${up - down} m. Sau ${day - 1} ngày đêm ốc ở độ cao ${(day - 1) * (up - down)} m, ngày thứ ${day} bò thêm ${up} m là tới đỉnh.` };
    }
    const pages = int(r, 60, d === 6 ? 150 : 400);
    let digits = 0;
    for (let p = 1; p <= pages; p++) digits += String(p).length;
    return { kind: 'num', prompt: `Để đánh số trang một quyển sách dày ${pages} trang (bắt đầu từ trang 1) cần dùng tất cả bao nhiêu chữ số?`, answer: digits, explain: `Trang 1–9: 9 chữ số; 10–99: 180 chữ số; ${pages >= 100 ? `100–${pages}: ${(pages - 99) * 3} chữ số` : `10–${pages}: ${(pages - 9) * 2} chữ số`}. Tổng ${digits}.` };
  },
];

/* ---------------- Nhóm 7. Ứng dụng ---------------- */
const DOW = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];
const g7: Maker[] = [
  (r, d) => {
    if (d <= 2) {
      const price = int(r, 3, 9) * 1000, q = int(r, 2, 4), paid = Math.floor((price * q) / 10000) * 10000 + 10000 * int(r, 1, 2);
      return { kind: 'num', unit: 'đồng', prompt: `Mỗi quyển vở giá ${fmt(price)} đồng. Mẹ mua ${q} quyển và đưa cô bán hàng ${fmt(paid)} đồng. Cô trả lại mẹ bao nhiêu đồng?`, answer: paid - price * q, explain: `${q} quyển: ${fmt(price * q)} đồng. Tiền thừa: ${fmt(paid)} − ${fmt(price * q)} = ${fmt(paid - price * q)} đồng.` };
    }
    if (d <= 4) {
      const h = int(r, 6, 15), m = pick(r, [0, 10, 15, 30, 45]);
      let add = int(r, 1, 3) * 60 + pick(r, [15, 20, 30, 45]);
      if ((m + add) % 60 === 0) add += 10;
      const tot = h * 60 + m + add;
      const ans = tot % 60;
      return {
        kind: 'num',
        prompt: `${pick(r, NAMES)} bắt đầu làm bài lúc ${h} giờ ${m} phút và làm trong ${Math.floor(add / 60)} giờ ${add % 60} phút. Khi làm xong, kim phút chỉ số phút nào? (Ví dụ 9 giờ 20 phút thì trả lời 20)`,
        answer: ans,
        explain: `${h} giờ ${m} phút + ${Math.floor(add / 60)} giờ ${add % 60} phút = ${Math.floor(tot / 60)} giờ ${ans} phút.`,
      };
    }
    if (d <= 6) {
      const start = int(r, 0, 6), n = int(r, d === 5 ? 8 : 20, d === 5 ? 20 : 100);
      const ans = DOW[(start + n) % 7];
      return { kind: 'mc', prompt: `Hôm nay là ${DOW[start]}. Hỏi ${n} ngày nữa là thứ mấy?`, options: [...DOW], answer: ans, explain: `${n} = 7 × ${Math.floor(n / 7)} + ${n % 7}. Sau ${Math.floor(n / 7)} tuần vẫn là ${DOW[start]}, thêm ${n % 7} ngày là ${ans}.` };
    }
    const t = int(r, 2, 9), kg = int(r, 5, 995);
    return { kind: 'num', unit: 'kg', prompt: `${t} tấn ${kg} kg = ? kg`, answer: t * 1000 + kg, explain: `${t} tấn = ${t * 1000} kg; cộng ${kg} kg được ${t * 1000 + kg} kg.` };
  },
  (r, d) => {
    if (d <= 3) {
      const m = int(r, 1, 9), cm = int(r, 1, 99);
      return { kind: 'num', unit: 'cm', prompt: `${m} m ${cm} cm = ? cm`, answer: m * 100 + cm, explain: `${m} m = ${m * 100} cm; ${m * 100} + ${cm} = ${m * 100 + cm} cm.` };
    }
    const speed = d <= 5 ? int(r, 3, 6) : int(r, 25, 60), h = int(r, 2, 5);
    return { kind: 'num', unit: 'km', prompt: `Một người đi ${d <= 5 ? 'bộ' : 'xe máy'} mỗi giờ được ${speed} km. Hỏi trong ${h} giờ người đó đi được bao nhiêu ki-lô-mét?`, answer: speed * h, explain: `${speed} × ${h} = ${speed * h} km.` };
  },
];

const MAKERS: Record<GroupId, Maker[]> = { 1: g1, 2: g2, 3: g3, 4: g4, 5: g5, 6: g6, 7: g7 };

export function makeQuestion(group: GroupId, level: number, grade: number, seed: string): Question {
  const r = rngFrom(seed);
  const d = Math.max(1, Math.min(7, level + (grade >= 4 ? 2 : 0)));
  const mk = pick(r, MAKERS[group]);
  const q = mk(r, d);
  return { ...q, id: `pr-${group}-${level}-${seed}`, group, level: Math.max(1, Math.min(5, level)) as Question['level'] };
}

/** Buổi luyện tập hôm nay: mỗi nhóm 1 câu đúng cấp của con + 2 câu thử thách cấp cao hơn */
export function dailySet(slug: string, grade: number, levels: Partial<Record<GroupId, number>>, date: string): Question[] {
  const out: Question[] = [];
  const groups: GroupId[] = [1, 2, 3, 4, 5, 6, 7];
  for (const g of groups) out.push(makeQuestion(g, levels[g] ?? 2, grade, `${slug}|${date}|d|${g}`));
  const r = rngFrom(`${slug}|${date}|extra`);
  const extra = [...groups].sort(() => r() - 0.5).slice(0, 2);
  extra.forEach((g, i) => out.push(makeQuestion(g, Math.min(5, (levels[g] ?? 2) + 1), grade, `${slug}|${date}|x|${g}|${i}`)));
  return out;
}

/** Luyện riêng một nhóm: 4 câu đúng cấp + 2 câu cấp cao hơn. round tăng mỗi lần con bấm "Làm thêm" */
export function groupSet(slug: string, grade: number, group: GroupId, level: number, date: string, round: number): Question[] {
  return Array.from({ length: 6 }, (_, i) => makeQuestion(group, i < 4 ? level : Math.min(5, level + 1), grade, `${slug}|${date}|g${group}|${round}|${i}`));
}
