/*
 * Minh Hà (lớp 2): suy luận độc lập, trình bày, bài mở, giải thích bằng lời.
 * Tuần 2 tính nhẩm + giải thích vì sao · Tuần 3 bài mở "có bao nhiêu cách" · Tuần 4 quy luật dãy hình.
 */
import { C2, figRow, figSquares, figStairs, figTriangles, int, mc, num, open, shuffle, yesNo, type Rng, type RmItem, type RmWeek } from './core';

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
