/*
 * Minh Tú (lớp 2): đi sâu, chuỗi bài nối nhau, có câu ⭐ thử thách thêm.
 * Tuần 2 tính nhẩm (gom tròn chục, bù số, 2 cách) · Tuần 3 dãy số 2 tầng · Tuần 4 đếm hình có hệ thống.
 */
import { C2, figFan, figGrid, figPoints, int, mc, num, open, yesNo, type Rng, type RmItem, type RmWeek } from './core';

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
];
