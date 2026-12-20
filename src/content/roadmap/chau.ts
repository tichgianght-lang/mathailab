/*
 * Minh Châu (lớp 4): 3–4 buổi/tuần, bài ngắn, tối đa 5 bài chất lượng; mỗi bài có giải thích và thêm 1 cách.
 * Tuần 2 củng cố nền · Tuần 3 tổng – hiệu, giả thiết tạm · Tuần 4 phân số bằng hình.
 */
import { figBar, figBars, int, mc, num, open, shuffle, cmp, type Rng, type RmWeek } from './core';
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
];

function pickFrom<T>(r: Rng, a: T[]): T {
  return a[Math.floor(r() * a.length)];
}

export { open };
