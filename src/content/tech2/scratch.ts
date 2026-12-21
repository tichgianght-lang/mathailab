/*
 * AI & TECHNOLOGY · Chặng 2: Scratch.
 * 6 bài, cùng chủ đề cho ba con, bài và mức riêng từng con:
 *  - Minh Tú (lớp 2): đi sâu, có câu ⭐ lồng vòng lặp, biến đổi nhiều bước.
 *  - Minh Hà (lớp 2): suy luận và giải thích "vì sao", câu mở trình bày.
 *  - Minh Châu (lớp 4): bài ngắn (tối đa 5 câu), số lớn hơn, kết hợp tọa độ x, y và góc.
 * Câu hỏi dùng khối lệnh vẽ lại giống Scratch; đáp án tính bằng trình mô phỏng (run) bên dưới.
 * Không mở trang web ngoài: phần thực hành trên Scratch thật làm cùng bố mẹ.
 */
import { int, mc, num, open, shuffle, yesNo, type Rng, type RmItem, type RmLesson } from '../roadmap/core';

/* ---------- Khối lệnh và mô phỏng ---------- */
export type Blk =
  | { k: 'flag' }
  | { k: 'key'; key: string }
  | { k: 'move'; n: number }
  | { k: 'turnR'; n: number }
  | { k: 'turnL'; n: number }
  | { k: 'point'; n: number }
  | { k: 'goto'; x: number; y: number }
  | { k: 'setX'; n: number }
  | { k: 'setY'; n: number }
  | { k: 'chX'; n: number }
  | { k: 'chY'; n: number }
  | { k: 'say'; t: string; s: number }
  | { k: 'wait'; n: number }
  | { k: 'penDown' }
  | { k: 'repeat'; n: number; body: Blk[] }
  | { k: 'setVar'; v: string; n: number }
  | { k: 'chVar'; v: string; n: number }
  | { k: 'if'; v: string; op: '>' | '<' | '='; n: number; body: Blk[] };

export interface State {
  x: number;
  y: number;
  dir: number;
  vars: Record<string, number>;
  said: string[];
  time: number;
  /** Số đoạn thẳng đã vẽ khi bút hạ */
  lines: number;
  pen: boolean;
}

const norm = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

export function run(script: Blk[], st: State = { x: 0, y: 0, dir: 90, vars: {}, said: [], time: 0, lines: 0, pen: false }): State {
  for (const b of script) {
    switch (b.k) {
      case 'flag':
      case 'key':
        break;
      case 'move': {
        const rad = ((90 - st.dir) * Math.PI) / 180;
        st.x = Math.round(st.x + b.n * Math.cos(rad));
        st.y = Math.round(st.y + b.n * Math.sin(rad));
        if (st.pen) st.lines++;
        break;
      }
      case 'turnR':
        st.dir = norm(st.dir + b.n);
        break;
      case 'turnL':
        st.dir = norm(st.dir - b.n);
        break;
      case 'point':
        st.dir = norm(b.n);
        break;
      case 'goto':
        st.x = b.x;
        st.y = b.y;
        break;
      case 'setX':
        st.x = b.n;
        break;
      case 'setY':
        st.y = b.n;
        break;
      case 'chX':
        st.x += b.n;
        break;
      case 'chY':
        st.y += b.n;
        break;
      case 'say':
        st.said.push(b.t);
        st.time += b.s;
        break;
      case 'wait':
        st.time += b.n;
        break;
      case 'penDown':
        st.pen = true;
        break;
      case 'repeat':
        for (let i = 0; i < b.n; i++) run(b.body, st);
        break;
      case 'setVar':
        st.vars[b.v] = b.n;
        break;
      case 'chVar':
        st.vars[b.v] = (st.vars[b.v] ?? 0) + b.n;
        break;
      case 'if': {
        const v = st.vars[b.v] ?? 0;
        if (b.op === '>' ? v > b.n : b.op === '<' ? v < b.n : v === b.n) run(b.body, st);
        break;
      }
    }
  }
  return st;
}

/* ---------- Vẽ khối lệnh (HTML, màu giống Scratch) ---------- */
const COLOR = { event: '#FFBF00', motion: '#4C97FF', looks: '#9966FF', control: '#FFAB19', vars: '#FF8C1A', pen: '#0FBD8C' };
const pill = (t: string) => `<span style="background:#fff;color:#333;border-radius:10px;padding:0 7px;margin:0 3px;font-weight:600">${t}</span>`;
function label(b: Blk): [string, string] {
  switch (b.k) {
    case 'flag':
      return [COLOR.event, 'khi bấm vào 🏁'];
    case 'key':
      return [COLOR.event, `khi bấm phím ${pill(b.key)}`];
    case 'move':
      return [COLOR.motion, `di chuyển ${pill(String(b.n))} bước`];
    case 'turnR':
      return [COLOR.motion, `xoay ↻ ${pill(String(b.n))} độ`];
    case 'turnL':
      return [COLOR.motion, `xoay ↺ ${pill(String(b.n))} độ`];
    case 'point':
      return [COLOR.motion, `hướng về ${pill(String(b.n))}`];
    case 'goto':
      return [COLOR.motion, `đi tới x: ${pill(String(b.x))} y: ${pill(String(b.y))}`];
    case 'setX':
      return [COLOR.motion, `đặt x thành ${pill(String(b.n))}`];
    case 'setY':
      return [COLOR.motion, `đặt y thành ${pill(String(b.n))}`];
    case 'chX':
      return [COLOR.motion, `thay đổi x một lượng ${pill(String(b.n))}`];
    case 'chY':
      return [COLOR.motion, `thay đổi y một lượng ${pill(String(b.n))}`];
    case 'say':
      return [COLOR.looks, `nói ${pill(b.t)} trong ${pill(String(b.s))} giây`];
    case 'wait':
      return [COLOR.control, `đợi ${pill(String(b.n))} giây`];
    case 'penDown':
      return [COLOR.pen, 'đặt bút xuống'];
    case 'repeat':
      return [COLOR.control, `lặp lại ${pill(String(b.n))} lần`];
    case 'setVar':
      return [COLOR.vars, `đặt ${pill(b.v)} thành ${pill(String(b.n))}`];
    case 'chVar':
      return [COLOR.vars, `thay đổi ${pill(b.v)} một lượng ${pill(String(b.n))}`];
    case 'if':
      return [COLOR.control, `nếu ${pill(`${b.v} ${b.op} ${b.n}`)} thì`];
  }
}
function blockHtml(b: Blk): string {
  const [c, t] = label(b);
  const box = (inner: string, top: boolean) =>
    `<div style="background:${c};color:#fff;font:600 14px Arial;padding:7px 10px;border-radius:${top ? '14px 14px 6px 6px' : '6px'};margin:2px 0;display:inline-block;min-width:150px">${inner}</div>`;
  if (b.k === 'repeat' || b.k === 'if') {
    const inner = b.body.map(blockHtml).join('');
    return `<div style="border-left:14px solid ${c};border-radius:6px;margin:2px 0"><div style="background:${c};color:#fff;font:600 14px Arial;padding:7px 10px;margin-left:-14px;border-radius:6px 6px 0 0;display:inline-block;min-width:150px">${t}</div><div style="padding:2px 0 2px 6px">${inner}</div><div style="background:${c};height:12px;margin-left:-14px;width:60px;border-radius:0 0 6px 6px"></div></div>`;
  }
  return `<div>${box(t, b.k === 'flag' || b.k === 'key')}</div>`;
}
export const script = (bs: Blk[]) => `<div style="text-align:left;background:#f9f9fb;border:1px solid #e3e6ef;border-radius:12px;padding:12px 16px;display:inline-block">${bs.map(blockHtml).join('')}</div>`;

/** Mô tả ngắn một chuỗi khối bằng chữ (cho lời giải) */
export function plain(bs: Blk[]): string {
  return bs
    .filter((b) => b.k !== 'flag' && b.k !== 'key')
    .map((b) => label(b)[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() + (b.k === 'repeat' || b.k === 'if' ? ` [${plain(b.body)}]` : ''))
    .join('; ');
}

/* ---------- Hồ sơ từng con ---------- */
export type Kid = 'tu' | 'ha' | 'chau';
const SHAPE: Record<number, string> = { 3: 'Tam giác', 4: 'Hình vuông', 5: 'Ngũ giác (5 cạnh)', 6: 'Lục giác (6 cạnh)' };

/* ---------- Bộ sinh câu hỏi ---------- */
const CATS: Array<[string, string]> = [
  ['di chuyển 10 bước', 'Chuyển động (xanh dương)'],
  ['nói Xin chào trong 2 giây', 'Hiển thị (tím)'],
  ['lặp lại 10 lần', 'Điều khiển (cam)'],
  ['khi bấm vào lá cờ xanh', 'Sự kiện (vàng)'],
  ['đặt điểm thành 0', 'Biến (cam đậm)'],
];
/** Hai câu "khối này thuộc nhóm nào", hai khối khác nhau */
function categoryQs(r: Rng): RmItem[] {
  return shuffle(r, CATS)
    .slice(0, 2)
    .map(([blk, cat]) => mc(r, `Khối "${blk}" nằm trong nhóm khối nào?`, cat, CATS.map((a) => a[1]).filter((c) => c !== cat), `Mỗi nhóm khối có một màu riêng. "${blk}" thuộc nhóm ${cat}.`));
}

function moveX(r: Rng, kid: Kid): RmItem {
  const x0 = kid === 'chau' ? int(r, -100, 100) : int(r, 0, 5) * 10;
  const a = int(r, 2, 6) * 10, b = int(r, 1, 5) * 10;
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setX', n: x0 }, { k: 'point', n: 90 }, { k: 'move', n: a }, { k: 'move', n: b }];
  if (kid === 'chau') bs.push({ k: 'chX', n: -int(r, 1, 4) * 10 });
  const st = run(bs);
  return num('Khi bấm cờ xanh, chạy xong kịch bản này thì x của nhân vật bằng bao nhiêu?', st.x, `Hướng 90 là quay sang phải, mỗi bước làm x tăng 1. ${plain(bs)} → x = ${st.x}.`, { figure: script(bs) });
}

function moveXY(r: Rng, kid: Kid): RmItem {
  const bs: Blk[] = [{ k: 'flag' }, { k: 'goto', x: 0, y: 0 }];
  const steps = kid === 'chau' ? 4 : 3;
  for (let i = 0; i < steps; i++) {
    const t = int(r, 0, 1);
    bs.push(t === 0 ? { k: 'chX', n: int(r, 1, 5) * 10 * (kid === 'chau' && r() < 0.4 ? -1 : 1) } : { k: 'chY', n: int(r, 1, 5) * 10 * (kid === 'chau' && r() < 0.4 ? -1 : 1) });
  }
  const st = run(bs);
  const ans = `x: ${st.x}, y: ${st.y}`;
  return mc(r, 'Chạy xong, nhân vật ở vị trí nào?', ans, [`x: ${st.y}, y: ${st.x}`, `x: ${st.x + 10}, y: ${st.y}`, `x: ${st.x}, y: ${st.y - 10}`, `x: 0, y: 0`], `Bắt đầu ở x: 0, y: 0. "Thay đổi x" là sang phải (số âm là sang trái), "thay đổi y" là lên trên (số âm là xuống dưới). Cuối cùng: ${ans}.`, { figure: script(bs) });
}

function repeatMove(r: Rng, kid: Kid, star = false): RmItem {
  const n = int(r, 3, kid === 'chau' ? 10 : 6), k = int(r, 1, 5) * 10, x0 = kid === 'chau' ? -200 : 0;
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setX', n: x0 }, { k: 'point', n: 90 }, { k: 'repeat', n, body: [{ k: 'move', n: k }] }];
  const st = run(bs);
  return num('Chạy xong thì x bằng bao nhiêu?', st.x, `Lặp ${n} lần, mỗi lần đi ${k} bước: ${n} × ${k} = ${n * k}. x = ${x0} + ${n * k} = ${st.x}.`, { figure: script(bs), star });
}

function nestedRepeat(r: Rng): RmItem {
  const a = int(r, 2, 4), b = int(r, 2, 4), k = int(r, 1, 3);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setVar', v: 'đếm', n: 0 }, { k: 'repeat', n: a, body: [{ k: 'repeat', n: b, body: [{ k: 'chVar', v: 'đếm', n: k }] }] }];
  const st = run(bs);
  return num('⭐ Vòng lặp lồng nhau: chạy xong thì biến "đếm" bằng bao nhiêu?', st.vars['đếm'], `Vòng trong chạy ${b} lần cho mỗi lần của vòng ngoài: ${a} × ${b} = ${a * b} lần, mỗi lần cộng ${k}: ${a * b} × ${k} = ${st.vars['đếm']}.`, { figure: script(bs), star: true });
}

function polygon(r: Rng): RmItem {
  const n = int(r, 3, 6);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n, body: [{ k: 'move', n: 100 }, { k: 'turnR', n: 360 / n }] }];
  return mc(r, 'Nhân vật đặt bút xuống rồi chạy kịch bản này. Nhân vật vẽ ra hình gì?', SHAPE[n], Object.values(SHAPE).filter((s) => s !== SHAPE[n]), `Lặp ${n} lần, mỗi lần vẽ một cạnh rồi xoay ${360 / n} độ: ${n} cạnh, quay đủ một vòng (${n} × ${360 / n} = 360 độ) → ${SHAPE[n].toLowerCase()}.`, { figure: script(bs) });
}

function polygonAngle(r: Rng, star = false): RmItem {
  const n = [3, 4, 5, 6][int(r, 0, 3)];
  const bs: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n, body: [{ k: 'move', n: 80 }, { k: 'turnR', n: 0 }] }];
  return num(`Để vẽ ${n === 4 ? 'hình vuông' : SHAPE[n].toLowerCase() + ' đều'}, mỗi lần phải xoay bao nhiêu độ? (Ô có dấu ? trong khối "xoay")`, 360 / n, `Đi hết một vòng là quay 360 độ, chia đều cho ${n} góc: 360 : ${n} = ${360 / n} độ.`, { figure: script(bs).replace('>0</span>', '>?</span>'), star });
}

function timeTotal(r: Rng, kid: Kid): RmItem {
  const s1 = int(r, 1, 3), w = int(r, 1, 3), n = int(r, 2, kid === 'chau' ? 5 : 3), s2 = int(r, 1, 2);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'say', t: 'Xin chào!', s: s1 }, { k: 'wait', n: w }, { k: 'repeat', n, body: [{ k: 'say', t: 'Ha ha', s: s2 }] }];
  const st = run(bs);
  return num('Từ lúc bấm cờ xanh đến khi kịch bản chạy xong mất bao nhiêu giây?', st.time, `${s1} + ${w} + ${n} × ${s2} = ${st.time} giây.`, { figure: script(bs), unit: 'giây' });
}

function sayOrder(r: Rng): RmItem {
  const words = shuffle(r, ['Chào bạn', 'Mình là Mèo', 'Cùng chơi nhé']);
  const bs: Blk[] = [{ k: 'flag' }, ...words.map((t) => ({ k: 'say' as const, t, s: 1 }))];
  const right = words.join(' → ');
  return mc(r, 'Nhân vật nói theo thứ tự nào?', right, [[...words].reverse().join(' → '), [words[1], words[0], words[2]].join(' → '), [words[0], words[2], words[1]].join(' → ')], 'Máy chạy các khối từ trên xuống dưới, lần lượt từng khối.', { figure: script(bs) });
}

function varFinal(r: Rng, kid: Kid): RmItem {
  const s = int(r, 0, 5), n = int(r, 2, kid === 'chau' ? 8 : 5), k = int(r, 1, kid === 'chau' ? 10 : 3);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setVar', v: 'điểm', n: s }, { k: 'repeat', n, body: [{ k: 'chVar', v: 'điểm', n: k }] }];
  const st = run(bs);
  return num('Chạy xong thì biến "điểm" bằng bao nhiêu?', st.vars['điểm'], `Bắt đầu ${s}, cộng ${k} trong ${n} lần: ${s} + ${n} × ${k} = ${st.vars['điểm']}.`, { figure: script(bs) });
}

function ifCheck(r: Rng, kid: Kid): RmItem {
  const lim = int(r, 3, 10) * (kid === 'chau' ? 10 : 1), s = int(r, 0, 3) * (kid === 'chau' ? 10 : 1), k = kid === 'chau' ? int(r, 1, 3) * 10 : int(r, 1, 3), n = int(r, 2, 5);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setVar', v: 'điểm', n: s }, { k: 'repeat', n, body: [{ k: 'chVar', v: 'điểm', n: k }] }, { k: 'if', v: 'điểm', op: '>', n: lim, body: [{ k: 'say', t: 'Thắng rồi!', s: 2 }] }];
  const st = run(bs);
  const win = st.said.includes('Thắng rồi!');
  return yesNo('Chạy xong, nhân vật có nói "Thắng rồi!" không?', win, `"điểm" = ${s} + ${n} × ${k} = ${st.vars['điểm']}. ${st.vars['điểm']} ${win ? '>' : 'không lớn hơn'} ${lim}${win ? ', điều kiện đúng nên nhân vật nói.' : ', điều kiện sai nên nhân vật không nói.'}`, ['Có', 'Không']);
}

function debugSquare(r: Rng): RmItem {
  const wrong = [60, 45, 120][int(r, 0, 2)];
  const bs: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n: 4, body: [{ k: 'move', n: 100 }, { k: 'turnR', n: wrong }] }];
  return num(`Bạn Nam muốn vẽ hình vuông nhưng hình bị méo. Phải sửa số ${wrong} trong khối "xoay" thành số nào?`, 90, `Hình vuông có 4 góc vuông: mỗi lần xoay 90 độ (4 × 90 = 360).`, { figure: script(bs) });
}

function debugRepeat(r: Rng): RmItem {
  // Kịch bản lặp 3 lần: thiếu cạnh với hình 4, 5, 6 cạnh
  const n = [4, 5, 6][int(r, 0, 2)];
  const bs: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n: 3, body: [{ k: 'move', n: 100 }, { k: 'turnR', n: 360 / n }] }];
  return num(`Bạn Lan muốn vẽ ${SHAPE[n].toLowerCase()} nhưng hình chưa khép kín. Phải sửa số lần lặp thành bao nhiêu?`, n, `Xoay ${360 / n} độ mỗi lần thì cần ${n} lần để quay đủ 360 độ và khép kín ${n} cạnh.`, { figure: script(bs) });
}

function orderQ(r: Rng): RmItem {
  const right = 'khi bấm cờ xanh → đặt bút xuống → lặp lại 4 lần [di chuyển 100 bước, xoay 90 độ]';
  return mc(r, 'Muốn nhân vật vẽ một hình vuông khi bấm cờ xanh, kịch bản nào đúng?', right, ['đặt bút xuống → khi bấm cờ xanh → lặp lại 4 lần [di chuyển 100 bước]', 'khi bấm cờ xanh → lặp lại 4 lần [xoay 90 độ] → đặt bút xuống', 'khi bấm cờ xanh → đặt bút xuống → lặp lại 3 lần [di chuyển 100 bước, xoay 90 độ]'], 'Khối sự kiện luôn ở trên cùng; đặt bút trước khi đi; 4 cạnh, mỗi lần xoay 90 độ.');
}

function whyLoop(r: Rng): RmItem {
  return mc(r, 'Vì sao nên dùng "lặp lại 4 lần" thay vì kéo 4 lần cùng một khối?', 'Kịch bản ngắn hơn, dễ đọc và muốn đổi chỉ cần sửa một chỗ', ['Vì Scratch không cho kéo một khối nhiều lần', 'Vì vòng lặp làm nhân vật chạy chậm hơn', 'Vì khối lặp có màu đẹp hơn'], 'Vòng lặp giúp viết gọn: muốn đổi độ dài cạnh chỉ sửa một số, không phải sửa 4 chỗ.');
}

function whyEvent(r: Rng): RmItem {
  return mc(r, 'Kịch bản không có khối "khi bấm vào lá cờ xanh" ở trên cùng. Khi bấm cờ xanh thì điều gì xảy ra?', 'Kịch bản không chạy', ['Kịch bản chạy bình thường', 'Kịch bản chạy hai lần', 'Nhân vật biến mất'], 'Khối sự kiện (màu vàng) là "công tắc": không có nó, Scratch không biết khi nào bắt đầu chạy kịch bản.');
}

/* ---------- 6 bài, mỗi con một bộ ---------- */
const THEORY = {
  intro:
    '**Scratch** là cách lập trình bằng cách **kéo thả khối lệnh** như xếp Lego.\n' +
    '• **Sân khấu**: nơi nhân vật (ví dụ chú mèo) hoạt động. • **Nhân vật (sprite)**: thứ con điều khiển.\n' +
    '• Mỗi **nhóm khối có một màu**: Sự kiện (vàng), Chuyển động (xanh dương), Hiển thị (tím), Điều khiển (cam), Biến (cam đậm), Bút (xanh lá).\n' +
    '• Kịch bản bắt đầu bằng khối **sự kiện** như "khi bấm vào lá cờ xanh", rồi chạy **từ trên xuống dưới**.',
  move:
    'Sân khấu Scratch giống một tấm bản đồ: **x** là vị trí ngang (sang phải thì x tăng), **y** là vị trí dọc (lên trên thì y tăng). Giữa sân khấu là **x: 0, y: 0**.\n' +
    '• "hướng về 90" là quay mặt sang phải; khi đó "di chuyển 10 bước" làm x tăng 10.\n' +
    '• "thay đổi x một lượng 20" là sang phải 20; số âm (−20) là sang trái.',
  loop:
    'Khối **lặp lại n lần** chạy các khối bên trong n lần.\n' +
    'Kết hợp với **bút**: "đặt bút xuống" rồi đi và xoay, nhân vật sẽ **vẽ** đường đi của mình.\n' +
    'Vẽ hình đều n cạnh: lặp lại n lần [đi, xoay 360 : n độ]. Hình vuông: xoay 90 độ, tam giác đều: 120 độ.',
  time:
    'Khối **nói … trong 2 giây** làm nhân vật nói rồi đợi 2 giây mới chạy khối tiếp theo. Khối **đợi 1 giây** chỉ đợi.\n' +
    'Có nhiều **sự kiện**: "khi bấm lá cờ xanh", "khi bấm phím cách", "khi bấm vào nhân vật này".\n' +
    'Tính thời gian của kịch bản: **cộng** thời gian từng khối, nhớ nhân với số lần lặp.',
  vars:
    '**Biến** là một chiếc hộp có tên để **nhớ một số**, ví dụ "điểm" trong trò chơi.\n' +
    '• "đặt điểm thành 0": bỏ số cũ, cho số 0 vào hộp.\n' +
    '• "thay đổi điểm một lượng 1": lấy số trong hộp **cộng thêm 1**.',
  ifs:
    'Khối **nếu … thì** chỉ chạy các khối bên trong khi điều kiện **đúng**.\n' +
    'Ví dụ: nếu điểm > 10 thì nói "Thắng rồi!".\n' +
    '**Gỡ lỗi**: khi kịch bản chạy sai, con đọc lại từng khối, tự "chạy bằng tay" và xem số nào sai.',
};

const EX = {
  intro: { problem: 'Khi bấm cờ xanh, chú mèo làm gì?', solution: 'Chú mèo nói "Xin chào!" trong 2 giây rồi di chuyển 10 bước.', figure: script([{ k: 'flag' }, { k: 'say', t: 'Xin chào!', s: 2 }, { k: 'move', n: 10 }]) },
  move: { problem: 'Mèo ở x: 0, quay sang phải, di chuyển 30 bước rồi 20 bước. x bằng bao nhiêu?', solution: '0 + 30 + 20 = 50.', figure: script([{ k: 'flag' }, { k: 'setX', n: 0 }, { k: 'point', n: 90 }, { k: 'move', n: 30 }, { k: 'move', n: 20 }]) },
  loop: { problem: 'Kịch bản này vẽ hình gì?', solution: 'Lặp 4 lần [đi 100 bước, xoay 90 độ]: 4 cạnh bằng nhau, 4 góc vuông → hình vuông.', figure: script([{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n: 4, body: [{ k: 'move', n: 100 }, { k: 'turnR', n: 90 }] }]) },
  time: { problem: 'Kịch bản chạy hết bao nhiêu giây?', solution: '2 + 1 + 3 × 1 = 6 giây.', figure: script([{ k: 'flag' }, { k: 'say', t: 'Bắt đầu!', s: 2 }, { k: 'wait', n: 1 }, { k: 'repeat', n: 3, body: [{ k: 'say', t: 'Ha', s: 1 }] }]) },
  vars: { problem: '"điểm" cuối cùng bằng bao nhiêu?', solution: 'Đặt 0, lặp 5 lần mỗi lần cộng 2: 0 + 5 × 2 = 10.', figure: script([{ k: 'flag' }, { k: 'setVar', v: 'điểm', n: 0 }, { k: 'repeat', n: 5, body: [{ k: 'chVar', v: 'điểm', n: 2 }] }]) },
  ifs: { problem: 'Mèo có nói "Giỏi quá!" không?', solution: '"điểm" = 3 + 4 = 7. 7 > 5 đúng, nên mèo nói.', figure: script([{ k: 'flag' }, { k: 'setVar', v: 'điểm', n: 3 }, { k: 'chVar', v: 'điểm', n: 4 }, { k: 'if', v: 'điểm', op: '>', n: 5, body: [{ k: 'say', t: 'Giỏi quá!', s: 2 }] }]) },
};

/** Phần thực hành trên Scratch thật (làm cùng bố mẹ) cho từng bài */
const PRACTICE: Record<string, Record<Kid, string>> = {
  intro: {
    tu: 'Cùng bố mẹ mở Scratch, làm chú mèo nói tên con rồi đi 50 bước khi bấm cờ xanh. Viết lại các khối con đã dùng.',
    ha: 'Cùng bố mẹ mở Scratch, làm chú mèo chào và giới thiệu về con. Giải thích vì sao phải có khối "khi bấm vào lá cờ xanh".',
    chau: 'Cùng bố mẹ mở Scratch, chọn một nhân vật mới và một phông nền, làm nhân vật tự giới thiệu bằng 3 câu.',
  },
  move: {
    tu: 'Trên Scratch, làm mèo đi theo hình chữ L: sang phải 100, lên trên 100. Ghi lại x, y cuối cùng.',
    ha: 'Trên Scratch, đặt mèo ở 4 góc sân khấu bằng khối "đi tới x: y:". Viết 4 cặp số và giải thích cách con tìm ra.',
    chau: 'Trên Scratch, làm nhân vật đi qua các điểm (−100, 0), (0, 100), (100, 0) rồi về (0, 0). Viết kịch bản.',
  },
  loop: {
    tu: 'Trên Scratch, dùng bút vẽ hình vuông, tam giác, rồi thử vẽ hình sao. Ghi lại số lần lặp và góc xoay.',
    ha: 'Trên Scratch, vẽ một hình con thích bằng vòng lặp. Viết lại kịch bản và giải thích vì sao chọn số lần lặp đó.',
    chau: 'Trên Scratch, vẽ "bông hoa": lặp lại 12 lần [vẽ hình vuông, xoay 30 độ]. Chụp ảnh gửi bố mẹ.',
  },
  time: {
    tu: 'Trên Scratch, làm hai nhân vật nói chuyện với nhau (dùng "đợi" để chúng nói lần lượt).',
    ha: 'Trên Scratch, làm một đoạn hội thoại 4 câu giữa hai nhân vật. Giải thích con đã tính thời gian đợi thế nào.',
    chau: 'Trên Scratch, làm một đoạn hội thoại bằng tiếng Anh 4 câu giữa hai nhân vật (ôn từ vựng tuần này).',
  },
  vars: {
    tu: 'Trên Scratch, tạo biến "điểm": mỗi lần bấm vào mèo thì điểm cộng 1.',
    ha: 'Trên Scratch, tạo biến "điểm" và nghĩ một luật cộng điểm. Viết luật đó bằng lời.',
    chau: 'Trên Scratch, tạo trò "bấm mèo": mỗi lần bấm điểm cộng 1, mèo chạy tới chỗ ngẫu nhiên.',
  },
  ifs: {
    tu: 'Dự án nhỏ: mèo đuổi chuột. Nếu mèo chạm chuột thì điểm cộng 1 và nói "Bắt được rồi!".',
    ha: 'Dự án nhỏ: trò đố vui. Nhân vật hỏi một câu Toán, nếu trả lời đúng thì khen, nếu sai thì động viên.',
    chau: 'Dự án nhỏ: trò đố vui 3 câu. Mỗi câu đúng cộng 1 điểm; cuối trò nếu điểm = 3 thì nói "Xuất sắc!".',
  },
};

function lesson(kid: Kid, n: number, key: keyof typeof THEORY, title: string, goal: string, items: (r: Rng) => RmItem[]): RmLesson {
  return {
    id: `sc-${kid}-${n}`,
    week: 0,
    title,
    goal,
    minutes: kid === 'chau' ? 25 : 30,
    theory: THEORY[key],
    example: EX[key],
    items: (r) => {
      const all = items(r);
      return kid === 'chau' ? all.slice(0, 5) : all;
    },
    open: PRACTICE[key][kid] + ' (Bố mẹ mở Scratch cùng con.)',
  };
}

function build(kid: Kid): RmLesson[] {
  const tu = kid === 'tu', ha = kid === 'ha';
  return [
    lesson(kid, 1, 'intro', 'Làm quen Scratch', 'Biết sân khấu, nhân vật, nhóm khối theo màu và khối sự kiện bắt đầu kịch bản.', (r) => [
      ...categoryQs(r),
      sayOrder(r),
      whyEvent(r),
      moveX(r, kid),
      ...(ha ? [open('Giải thích cho em hoặc bạn: kịch bản trong Scratch chạy theo thứ tự nào? Vì sao?', 'Từ trên xuống dưới, từng khối một, bắt đầu từ khối sự kiện.')] : [repeatMove(r, kid, true)]),
    ]),
    lesson(kid, 2, 'move', 'Di chuyển và tọa độ x, y', 'Đọc được x, y; dự đoán vị trí nhân vật sau các khối chuyển động.', (r) => [
      moveX(r, kid),
      moveXY(r, kid),
      moveX(r, kid),
      moveXY(r, kid),
      ...(ha ? [mc(r, 'Nhân vật đang ở giữa sân khấu. Muốn nhân vật đi lên trên, con dùng khối nào?', 'thay đổi y một lượng 10', ['thay đổi x một lượng 10', 'thay đổi x một lượng −10', 'thay đổi y một lượng −10'], 'Lên trên là y tăng.'), open('Vì sao "thay đổi x một lượng −20" lại làm nhân vật sang trái?', 'Đi sang phải thì x tăng; số âm làm x giảm, nên nhân vật sang trái.')] : [moveXY(r, kid), { ...moveXY(r, kid), star: true, prompt: '⭐ Chạy xong, nhân vật ở vị trí nào?' }]),
    ]),
    lesson(kid, 3, 'loop', 'Vòng lặp và vẽ hình', 'Dùng "lặp lại" để viết gọn; vẽ hình đều bằng bút và góc xoay.', (r) => [
      repeatMove(r, kid),
      polygon(r),
      kid === 'chau' ? polygonAngle(r) : orderQ(r),
      ha ? whyLoop(r) : polygon(r),
      kid === 'chau' ? nestedRepeat(r) : repeatMove(r, kid),
      ...(tu ? [polygonAngle(r, true)] : ha ? [open('Con muốn vẽ hình 8 cạnh đều. Lặp mấy lần, xoay bao nhiêu độ? Giải thích cách con tìm.', '8 lần, xoay 360 : 8 = 45 độ.')] : []),
    ]),
    lesson(kid, 4, 'time', 'Sự kiện, nói và đợi', 'Hiểu thứ tự chạy, tính thời gian kịch bản, biết các loại sự kiện.', (r) => [
      sayOrder(r),
      timeTotal(r, kid),
      mc(r, 'Muốn nhân vật nhảy lên khi con bấm phím cách, con dùng khối sự kiện nào?', 'khi bấm phím [phím cách]', ['khi bấm vào lá cờ xanh', 'đợi 1 giây', 'lặp lại 10 lần'], 'Mỗi phím có thể là một sự kiện riêng.'),
      timeTotal(r, kid),
      whyEvent(r),
      ...(tu ? [{ ...timeTotal(r, 'chau'), star: true, prompt: '⭐ Kịch bản chạy hết bao nhiêu giây?' }] : ha ? [open('Hai nhân vật nói chuyện: vì sao nhân vật thứ hai phải "đợi" trước khi nói?', 'Để không nói đè lên nhau: đợi bằng đúng thời gian nhân vật thứ nhất nói.')] : []),
    ]),
    lesson(kid, 5, 'vars', 'Biến: đếm điểm', 'Dùng biến để nhớ và thay đổi một số (điểm, số lần).', (r) => [
      varFinal(r, kid),
      varFinal(r, kid),
      mc(r, 'Biến trong Scratch giống thứ gì nhất?', 'Một chiếc hộp có tên, đựng một số', ['Một nhân vật', 'Một phông nền', 'Một tiếng kêu'], 'Biến có tên (ví dụ "điểm") và giữ một giá trị, có thể đổi khi chạy.'),
      kid === 'chau' ? nestedRepeat(r) : varFinal(r, kid),
      ifCheck(r, kid),
      ...(tu ? [nestedRepeat(r)] : ha ? [open('Trong trò chơi, vì sao phải "đặt điểm thành 0" ở đầu kịch bản?', 'Để mỗi lần chơi lại, điểm bắt đầu từ 0, không cộng tiếp điểm của lần trước.')] : []),
    ]),
    lesson(kid, 6, 'ifs', 'Nếu … thì và gỡ lỗi', 'Dùng điều kiện để ra quyết định; tìm và sửa lỗi trong kịch bản.', (r) => [
      ifCheck(r, kid),
      debugSquare(r),
      ifCheck(r, kid),
      debugRepeat(r),
      kid === 'chau' ? polygonAngle(r) : ifCheck(r, kid),
      ...(tu ? [{ ...nestedRepeat(r) }] : ha ? [open('Con tìm lỗi trong kịch bản thế nào? Viết các bước con làm.', 'Ví dụ: đọc từng khối, tự chạy bằng tay, ghi lại x/y/điểm sau mỗi khối, so với điều mình muốn.')] : []),
    ]),
  ];
}

export const SCRATCH: Record<Kid, RmLesson[]> = { tu: build('tu'), ha: build('ha'), chau: build('chau') };
export const scratchLessons = (slug: string): RmLesson[] => SCRATCH[slug as Kid] ?? [];
export const isScratchLesson = (id: string) => id.startsWith('sc-');

/** Bài Scratch mở khi bố mẹ đã mở AI & TECHNOLOGY và con ở Chặng 2 trở đi (Chặng 3 vẫn xem lại được) */
export const scratchOpen = (s: { techOpen?: boolean; techStage?: string }) => !!s.techOpen && (s.techStage === 'scratch' || s.techStage === 'python');
