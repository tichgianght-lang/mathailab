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
/** Giải nghĩa ngắn từng loại khối, hiện dưới kịch bản để con không gặp khối lạ */
function meaning(b: Blk): string | null {
  switch (b.k) {
    case 'key':
      return `<b>khi bấm phím ${b.key}</b>: chạy kịch bản khi con bấm phím đó`;
    case 'move':
      return '<b>di chuyển … bước</b>: đi tới theo hướng nhân vật đang quay mặt';
    case 'turnR':
      return '<b>xoay ↻</b>: xoay theo chiều kim đồng hồ';
    case 'turnL':
      return '<b>xoay ↺</b>: xoay ngược chiều kim đồng hồ';
    case 'point':
      return '<b>hướng về</b>: quay mặt nhân vật. 90 → sang phải, −90 ← sang trái, 0 ↑ lên trên, 180 ↓ xuống dưới';
    case 'goto':
      return '<b>đi tới x: y:</b>: nhảy thẳng tới điểm đó (giữa sân khấu là x: 0, y: 0)';
    case 'setX':
      return '<b>đặt x thành</b>: đưa nhân vật tới vị trí ngang x đó, bỏ vị trí cũ';
    case 'setY':
      return '<b>đặt y thành</b>: đưa nhân vật tới vị trí dọc y đó, bỏ vị trí cũ';
    case 'chX':
      return '<b>thay đổi x một lượng</b>: số dương sang phải, số âm sang trái';
    case 'chY':
      return '<b>thay đổi y một lượng</b>: số dương lên trên, số âm xuống dưới';
    case 'say':
      return '<b>nói … trong … giây</b>: nói xong, đợi hết số giây rồi mới chạy khối sau';
    case 'wait':
      return '<b>đợi … giây</b>: dừng lại chừng đó giây';
    case 'penDown':
      return '<b>đặt bút xuống</b>: từ giờ nhân vật đi đến đâu vẽ đến đó';
    case 'repeat':
      return '<b>lặp lại … lần</b>: chạy các khối nằm bên trong đủ số lần';
    case 'setVar':
      return '<b>đặt … thành</b>: bỏ số cũ trong biến, cho số mới vào';
    case 'chVar':
      return '<b>thay đổi … một lượng</b>: cộng thêm số đó vào biến';
    case 'if':
      return '<b>nếu … thì</b>: chỉ chạy khối bên trong khi điều kiện đúng';
    default:
      return null;
  }
}
function kinds(bs: Blk[], out: Blk[] = []): Blk[] {
  for (const b of bs) {
    if (!out.some((o) => o.k === b.k)) out.push(b);
    if (b.k === 'repeat' || b.k === 'if') kinds(b.body, out);
  }
  return out;
}
export const script = (bs: Blk[], gloss = true) => {
  const notes = gloss ? kinds(bs).map(meaning).filter(Boolean) : [];
  const g = notes.length ? `<div style="margin-top:10px;font:13px Arial;color:#4a5578;line-height:1.5;max-width:460px">${notes.map((n) => `<div>• ${n}</div>`).join('')}</div>` : '';
  return `<div style="text-align:left;background:#f9f9fb;border:1px solid #e3e6ef;border-radius:12px;padding:12px 16px;display:inline-block">${bs.map(blockHtml).join('')}${g}</div>`;
};

/** Sân khấu và 4 hướng quay mặt */
export const DIRS = `<svg viewBox="0 0 300 200" width="300" height="200" xmlns="http://www.w3.org/2000/svg" font-family="Arial" font-size="14">
<rect x="1" y="1" width="298" height="198" rx="10" fill="#f4f8ff" stroke="#c9d6ee"/>
<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#4C97FF"/></marker></defs>
<g stroke="#4C97FF" stroke-width="3" marker-end="url(#ar)"><line x1="150" y1="100" x2="235" y2="100"/><line x1="150" y1="100" x2="65" y2="100"/><line x1="150" y1="100" x2="150" y2="35"/><line x1="150" y1="100" x2="150" y2="165"/></g>
<circle cx="150" cy="100" r="13" fill="#FFAB19"/><text x="150" y="105" text-anchor="middle" font-size="13">🐱</text>
<text x="242" y="96" fill="#1d2b53">90</text><text x="242" y="114" fill="#4a5578" font-size="12">phải</text>
<text x="12" y="96" fill="#1d2b53">−90</text><text x="12" y="114" fill="#4a5578" font-size="12">trái</text>
<text x="160" y="30" fill="#1d2b53">0 (lên)</text><text x="160" y="182" fill="#1d2b53">180 (xuống)</text>
<text x="160" y="125" fill="#4a5578" font-size="11">x: 0, y: 0</text></svg>`;

/** Bảng "khối lệnh → ý nghĩa" cho phần học */
export const legend = (rows: Array<[Blk, string]>) =>
  `<table style="border-collapse:separate;border-spacing:0 6px;text-align:left">${rows
    .map(([b, m]) => `<tr><td style="padding-right:14px;vertical-align:middle">${blockHtml(b)}</td><td style="font:15px Arial;color:#1d2b53;vertical-align:middle">${m}</td></tr>`)
    .join('')}</table>`;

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
/* Mỗi câu có: hint = hướng dẫn từng bước khi con chưa hiểu (không cho đáp án);
   explain = lời giải từng bước với đúng số của câu, hiện sau khi con bấm Kiểm tra. */

const dirWord = (d: number) => (d === 90 ? 'sang phải →' : d === -90 ? 'sang trái ←' : d === 0 ? 'lên trên ↑' : d === 180 || d === -180 ? 'xuống dưới ↓' : `hướng ${d}`);
const pm = (a: number, d: number) => `${a} ${d < 0 ? '−' : '+'} ${Math.abs(d)}`;
const clone = (s: State): State => ({ ...s, vars: { ...s.vars }, said: [...s.said] });

/** Mô tả một khối đã chạy: trạng thái trước (b) và sau (a) */
function describe(k: Blk, b: State, a: State): string {
  switch (k.k) {
    case 'setX':
      return `"đặt x thành ${k.n}": x = ${a.x}.`;
    case 'setY':
      return `"đặt y thành ${k.n}": y = ${a.y}.`;
    case 'goto':
      return `"đi tới x: ${k.x} y: ${k.y}": nhân vật ở x = ${a.x}, y = ${a.y}.`;
    case 'point':
      return `"hướng về ${k.n}": nhân vật quay mặt ${dirWord(a.dir)}.`;
    case 'move':
      if (a.x !== b.x) return `"di chuyển ${k.n} bước" ${dirWord(b.dir)}: x = ${pm(b.x, a.x - b.x)} = ${a.x}.`;
      return `"di chuyển ${k.n} bước" ${dirWord(b.dir)}: y = ${pm(b.y, a.y - b.y)} = ${a.y}.`;
    case 'chX':
      return `"thay đổi x một lượng ${k.n}": x = ${pm(b.x, k.n)} = ${a.x}.`;
    case 'chY':
      return `"thay đổi y một lượng ${k.n}": y = ${pm(b.y, k.n)} = ${a.y}.`;
    case 'say':
      return `Nói "${k.t}" trong ${k.s} giây (tới lúc này đã chạy ${a.time} giây).`;
    case 'wait':
      return `Đợi ${k.n} giây (tới lúc này đã chạy ${a.time} giây).`;
    case 'penDown':
      return 'Đặt bút xuống: từ giờ đi đến đâu vẽ đến đó.';
    case 'turnR':
    case 'turnL':
      return `Xoay ${k.n} độ.`;
    case 'setVar':
      return `"đặt ${k.v} thành ${k.n}": ${k.v} = ${k.n}.`;
    case 'chVar':
      return `"thay đổi ${k.v} một lượng ${k.n}": ${k.v} = ${pm(b.vars[k.v] ?? 0, k.n)} = ${a.vars[k.v]}.`;
    case 'repeat': {
      const parts: string[] = [];
      if (a.x !== b.x) {
        const d = (a.x - b.x) / k.n;
        parts.push(`mỗi lần x thay đổi ${d}, ${k.n} lần là ${k.n} × ${d} = ${a.x - b.x}, nên x = ${pm(b.x, a.x - b.x)} = ${a.x}`);
      }
      if (a.y !== b.y) {
        const d = (a.y - b.y) / k.n;
        parts.push(`mỗi lần y thay đổi ${d}, nên y = ${pm(b.y, a.y - b.y)} = ${a.y}`);
      }
      for (const v of Object.keys(a.vars))
        if ((a.vars[v] ?? 0) !== (b.vars[v] ?? 0)) {
          const d = (a.vars[v] - (b.vars[v] ?? 0)) / k.n;
          parts.push(`mỗi lần ${v} cộng ${d}, ${k.n} lần là ${k.n} × ${d} = ${k.n * d}, nên ${v} = ${pm(b.vars[v] ?? 0, k.n * d)} = ${a.vars[v]}`);
        }
      if (a.time !== b.time) {
        const d = (a.time - b.time) / k.n;
        parts.push(`mỗi lần mất ${d} giây, ${k.n} lần là ${k.n} × ${d} = ${a.time - b.time} giây (tới lúc này đã chạy ${a.time} giây)`);
      }
      return `"lặp lại ${k.n} lần" [${plain(k.body)}]: ${parts.join('; ') || 'chạy các khối bên trong ' + k.n + ' lần'}.`;
    }
    case 'if': {
      const v = b.vars[k.v] ?? 0;
      const ok = k.op === '>' ? v > k.n : k.op === '<' ? v < k.n : v === k.n;
      return `"nếu ${k.v} ${k.op} ${k.n} thì": ${k.v} đang là ${v}. ${v} ${k.op} ${k.n} là ${ok ? 'ĐÚNG, nên chạy khối bên trong' : 'SAI, nên bỏ qua khối bên trong'}.`;
    }
    default:
      return '';
  }
}

/** Lời giải từng bước cho một kịch bản */
function steps(bs: Blk[], last: string): string {
  const st: State = { x: 0, y: 0, dir: 90, vars: {}, said: [], time: 0, lines: 0, pen: false };
  const out: string[] = ['Máy chạy từ trên xuống, từng khối một:'];
  let i = 1;
  for (const k of bs) {
    if (k.k === 'flag' || k.k === 'key') continue;
    const b = clone(st);
    run([k], st);
    out.push(`**Bước ${i++}.** ${describe(k, b, st)}`);
  }
  out.push(`**Vậy** ${last}`);
  return out.join('\n');
}

const HINT = {
  pos:
    'Con làm theo từng bước nhé:\n' +
    '**1.** Tìm chỗ nhân vật đứng lúc đầu: khối "đặt x thành" hoặc "đi tới x: y:". Ghi số đó ra giấy.\n' +
    '**2.** Xem khối "hướng về": 90 là quay mặt sang phải (đi thì x tăng), −90 là sang trái (x giảm).\n' +
    '**3.** Đọc từng khối từ trên xuống. Sau mỗi khối, viết x mới ra giấy.\n' +
    '**4.** Gặp "lặp lại n lần" thì nhân: n × số bước bên trong.',
  xy:
    'Con làm theo từng bước nhé:\n' +
    '**1.** Lúc đầu nhân vật ở giữa sân khấu: x = 0, y = 0.\n' +
    '**2.** "thay đổi x" chỉ đổi x: số dương sang phải, số âm sang trái.\n' +
    '**3.** "thay đổi y" chỉ đổi y: số dương lên trên, số âm xuống dưới.\n' +
    '**4.** Kẻ hai cột x và y trên giấy, đọc từng khối và cộng vào đúng cột.',
  time:
    'Con làm theo từng bước nhé:\n' +
    '**1.** Khối "nói … trong 2 giây" mất 2 giây, khối "đợi 1 giây" mất 1 giây.\n' +
    '**2.** Khối nằm trong "lặp lại 3 lần" chạy 3 lần, nên nhân thời gian của nó với 3.\n' +
    '**3.** Cộng tất cả lại.',
  vars:
    'Con làm theo từng bước nhé:\n' +
    '**1.** Biến giống một chiếc hộp đựng số. "đặt … thành 5" là bỏ số cũ, cho số 5 vào hộp.\n' +
    '**2.** "thay đổi … một lượng 2" là lấy số trong hộp cộng thêm 2.\n' +
    '**3.** Gặp "lặp lại n lần" thì cộng n lần (hoặc nhân n × số cộng mỗi lần).\n' +
    '**4.** Viết số trong hộp ra giấy sau mỗi khối.',
  ifs:
    'Con làm theo từng bước nhé:\n' +
    '**1.** Tính "điểm" trước, như bài biến: bắt đầu bằng số trong "đặt", cộng thêm số lần lặp × số cộng.\n' +
    '**2.** So sánh điểm với số trong khối "nếu": dấu > nghĩa là "lớn hơn".\n' +
    '**3.** Điều kiện đúng thì nhân vật nói, sai thì không nói. Bằng nhau thì KHÔNG phải "lớn hơn".',
  shape:
    'Con làm theo từng bước nhé:\n' +
    '**1.** Mỗi lần lặp, nhân vật vẽ một đoạn thẳng (một cạnh) rồi xoay.\n' +
    '**2.** Số lần lặp = số cạnh của hình.\n' +
    '**3.** Muốn hình khép kín thì tổng số độ đã xoay phải bằng 360 độ (một vòng).',
  cat:
    'Con nhìn màu của khối rồi so với bảng màu ở phần học:\n' +
    'vàng = Sự kiện · xanh dương = Chuyển động · tím = Hiển thị · cam = Điều khiển · cam đậm = Biến · xanh lá = Bút.\n' +
    'Con có thể bấm "Xem lại phần học" ở trên để xem bảng màu.',
  order: 'Máy chạy kịch bản từ trên xuống dưới, mỗi lần một khối. Con lấy ngón tay chỉ vào khối đầu tiên ngay dưới lá cờ, rồi đi dần xuống.',
};

const CATS: Array<[string, string, Blk]> = [
  ['di chuyển 10 bước', 'Chuyển động (xanh dương)', { k: 'move', n: 10 }],
  ['nói Xin chào trong 2 giây', 'Hiển thị (tím)', { k: 'say', t: 'Xin chào', s: 2 }],
  ['lặp lại 10 lần', 'Điều khiển (cam)', { k: 'repeat', n: 10, body: [] }],
  ['khi bấm vào lá cờ xanh', 'Sự kiện (vàng)', { k: 'flag' }],
  ['đặt điểm thành 0', 'Biến (cam đậm)', { k: 'setVar', v: 'điểm', n: 0 }],
];
/** Hai câu "khối này thuộc nhóm nào", hai khối khác nhau */
function categoryQs(r: Rng): RmItem[] {
  return shuffle(r, CATS)
    .slice(0, 2)
    .map(([blk, cat, b]) =>
      mc(r, `Nhìn màu của khối "${blk}" dưới đây. Khối này nằm trong nhóm khối nào?`, cat, CATS.map((a) => a[1]).filter((c) => c !== cat), `Khối "${blk}" có màu ${cat.replace(/.*\((.*)\)/, '$1')}.\nTrong bảng màu ở phần học, màu này là nhóm **${cat}**.`, { figure: script([b], false), hint: HINT.cat }),
    );
}

function moveX(r: Rng, kid: Kid): RmItem {
  const x0 = kid === 'chau' ? int(r, -100, 100) : int(r, 0, 5) * 10;
  const a = int(r, 2, 6) * 10, b = int(r, 1, 5) * 10;
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setX', n: x0 }, { k: 'point', n: 90 }, { k: 'move', n: a }, { k: 'move', n: b }];
  if (kid === 'chau') bs.push({ k: 'chX', n: -int(r, 1, 4) * 10 });
  const st = run(bs);
  return num('Khi bấm cờ xanh, chạy xong kịch bản này thì x của nhân vật bằng bao nhiêu?', st.x, steps(bs, `x = ${st.x}.`), { figure: script(bs), hint: HINT.pos });
}

function moveXY(r: Rng, kid: Kid): RmItem {
  const bs: Blk[] = [{ k: 'flag' }, { k: 'goto', x: 0, y: 0 }];
  const n = kid === 'chau' ? 4 : 3;
  for (let i = 0; i < n; i++) {
    const t = int(r, 0, 1);
    bs.push(t === 0 ? { k: 'chX', n: int(r, 1, 5) * 10 * (kid === 'chau' && r() < 0.4 ? -1 : 1) } : { k: 'chY', n: int(r, 1, 5) * 10 * (kid === 'chau' && r() < 0.4 ? -1 : 1) });
  }
  const st = run(bs);
  const ans = `x: ${st.x}, y: ${st.y}`;
  return mc(r, 'Chạy xong, nhân vật ở vị trí nào?', ans, [`x: ${st.y}, y: ${st.x}`, `x: ${st.x + 10}, y: ${st.y}`, `x: ${st.x}, y: ${st.y - 10}`, `x: 0, y: 0`], steps(bs, `nhân vật ở ${ans}.`), { figure: script(bs), hint: HINT.xy });
}

function repeatMove(r: Rng, kid: Kid, star = false): RmItem {
  const n = int(r, 3, kid === 'chau' ? 10 : 6), k = int(r, 1, 5) * 10, x0 = kid === 'chau' ? -200 : 0;
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setX', n: x0 }, { k: 'point', n: 90 }, { k: 'repeat', n, body: [{ k: 'move', n: k }] }];
  const st = run(bs);
  return num('Chạy xong thì x bằng bao nhiêu?', st.x, steps(bs, `x = ${st.x}.`), { figure: script(bs), star, hint: HINT.pos });
}

function nestedRepeat(r: Rng): RmItem {
  const a = int(r, 2, 4), b = int(r, 2, 4), k = int(r, 1, 3);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setVar', v: 'đếm', n: 0 }, { k: 'repeat', n: a, body: [{ k: 'repeat', n: b, body: [{ k: 'chVar', v: 'đếm', n: k }] }] }];
  const st = run(bs);
  return num(
    '⭐ Vòng lặp lồng nhau: chạy xong thì biến "đếm" bằng bao nhiêu?',
    st.vars['đếm'],
    `**Bước 1.** "đặt đếm thành 0": đếm = 0.\n**Bước 2.** Vòng trong: lặp ${b} lần, mỗi lần cộng ${k}, tức là cộng ${b} × ${k} = ${b * k}.\n**Bước 3.** Vòng ngoài chạy vòng trong ${a} lần: ${a} × ${b * k} = ${st.vars['đếm']}.\n**Vậy** đếm = ${st.vars['đếm']}.`,
    { figure: script(bs), star: true, hint: 'Con làm theo từng bước nhé:\n**1.** Tính vòng TRONG trước: một lần chạy vòng trong thì "đếm" tăng bao nhiêu?\n**2.** Vòng NGOÀI chạy vòng trong mấy lần? Nhân hai số lại.' },
  );
}

function polygon(r: Rng): RmItem {
  const n = int(r, 3, 6);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n, body: [{ k: 'move', n: 100 }, { k: 'turnR', n: 360 / n }] }];
  return mc(r, 'Nhân vật đặt bút xuống rồi chạy kịch bản này. Nhân vật vẽ ra hình gì?', SHAPE[n], Object.values(SHAPE).filter((s) => s !== SHAPE[n]), `**Bước 1.** Lặp ${n} lần, mỗi lần vẽ một cạnh dài 100 bước, nên hình có ${n} cạnh.\n**Bước 2.** Mỗi lần xoay ${360 / n} độ, tất cả ${n} × ${360 / n} = 360 độ: quay đủ một vòng nên hình khép kín.\n**Vậy** nhân vật vẽ ${SHAPE[n].toLowerCase()}.`, { figure: script(bs), hint: HINT.shape });
}

function polygonAngle(r: Rng, star = false): RmItem {
  const n = [3, 4, 5, 6][int(r, 0, 3)];
  const bs: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n, body: [{ k: 'move', n: 80 }, { k: 'turnR', n: 0 }] }];
  return num(`Để vẽ ${n === 4 ? 'hình vuông' : SHAPE[n].toLowerCase() + ' đều'}, mỗi lần phải xoay bao nhiêu độ? (Ô có dấu ? trong khối "xoay")`, 360 / n, `**Bước 1.** Vẽ xong hình và quay về hướng cũ là xoay đủ một vòng: 360 độ.\n**Bước 2.** Hình có ${n} góc bằng nhau, nên chia đều: 360 : ${n} = ${360 / n}.\n**Vậy** mỗi lần xoay ${360 / n} độ.`, { figure: script(bs).replace('>0</span>', '>?</span>'), star, hint: HINT.shape });
}

function timeTotal(r: Rng, kid: Kid): RmItem {
  const s1 = int(r, 1, 3), w = int(r, 1, 3), n = int(r, 2, kid === 'chau' ? 5 : 3), s2 = int(r, 1, 2);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'say', t: 'Xin chào!', s: s1 }, { k: 'wait', n: w }, { k: 'repeat', n, body: [{ k: 'say', t: 'Ha ha', s: s2 }] }];
  const st = run(bs);
  return num('Từ lúc bấm cờ xanh đến khi kịch bản chạy xong mất bao nhiêu giây?', st.time, steps(bs, `${s1} + ${w} + ${n} × ${s2} = ${st.time} giây.`), { figure: script(bs), unit: 'giây', hint: HINT.time });
}

function sayOrder(r: Rng): RmItem {
  const words = shuffle(r, ['Chào bạn', 'Mình là Mèo', 'Cùng chơi nhé']);
  const bs: Blk[] = [{ k: 'flag' }, ...words.map((t) => ({ k: 'say' as const, t, s: 1 }))];
  const right = words.join(' → ');
  return mc(r, 'Nhân vật nói theo thứ tự nào?', right, [[...words].reverse().join(' → '), [words[1], words[0], words[2]].join(' → '), [words[0], words[2], words[1]].join(' → ')], `Máy chạy từ trên xuống: khối nói thứ nhất là "${words[0]}", thứ hai "${words[1]}", thứ ba "${words[2]}".\n**Vậy** thứ tự là ${right}.`, { figure: script(bs), hint: HINT.order });
}

function varFinal(r: Rng, kid: Kid): RmItem {
  const s = int(r, 0, 5), n = int(r, 2, kid === 'chau' ? 8 : 5), k = int(r, 1, kid === 'chau' ? 10 : 3);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setVar', v: 'điểm', n: s }, { k: 'repeat', n, body: [{ k: 'chVar', v: 'điểm', n: k }] }];
  const st = run(bs);
  return num('Chạy xong thì biến "điểm" bằng bao nhiêu?', st.vars['điểm'], steps(bs, `điểm = ${st.vars['điểm']}.`), { figure: script(bs), hint: HINT.vars });
}

function ifCheck(r: Rng, kid: Kid): RmItem {
  const lim = int(r, 3, 10) * (kid === 'chau' ? 10 : 1), s = int(r, 0, 3) * (kid === 'chau' ? 10 : 1), k = kid === 'chau' ? int(r, 1, 3) * 10 : int(r, 1, 3), n = int(r, 2, 5);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setVar', v: 'điểm', n: s }, { k: 'repeat', n, body: [{ k: 'chVar', v: 'điểm', n: k }] }, { k: 'if', v: 'điểm', op: '>', n: lim, body: [{ k: 'say', t: 'Thắng rồi!', s: 2 }] }];
  const st = run(bs);
  const win = st.said.includes('Thắng rồi!');
  return { ...yesNo('Chạy xong, nhân vật có nói "Thắng rồi!" không?', win, steps(bs, win ? 'nhân vật CÓ nói "Thắng rồi!".' : 'nhân vật KHÔNG nói "Thắng rồi!".'), ['Có', 'Không']), figure: script(bs), hint: HINT.ifs };
}

function debugSquare(r: Rng): RmItem {
  const wrong = [60, 45, 120][int(r, 0, 2)];
  const bs: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n: 4, body: [{ k: 'move', n: 100 }, { k: 'turnR', n: wrong }] }];
  return num(`Bạn Nam muốn vẽ hình vuông nhưng hình bị méo. Phải sửa số ${wrong} trong khối "xoay" thành số nào?`, 90, `**Bước 1.** Hình vuông có 4 góc vuông. Một góc vuông là 90 độ.\n**Bước 2.** Kiểm tra: 4 lần × 90 độ = 360 độ, quay đủ một vòng nên hình khép kín. Còn 4 × ${wrong} = ${4 * wrong} độ, không bằng 360 nên hình méo.\n**Vậy** sửa ${wrong} thành 90.`, { figure: script(bs), hint: HINT.shape });
}

function debugRepeat(r: Rng): RmItem {
  // Kịch bản lặp 3 lần: thiếu cạnh với hình 4, 5, 6 cạnh
  const n = [4, 5, 6][int(r, 0, 2)];
  const bs: Blk[] = [{ k: 'flag' }, { k: 'penDown' }, { k: 'repeat', n: 3, body: [{ k: 'move', n: 100 }, { k: 'turnR', n: 360 / n }] }];
  return num(`Bạn Lan muốn vẽ ${SHAPE[n].toLowerCase()} nhưng hình chưa khép kín. Phải sửa số lần lặp thành bao nhiêu?`, n, `**Bước 1.** ${SHAPE[n]} có ${n} cạnh, mỗi lần lặp vẽ một cạnh, nên cần ${n} lần.\n**Bước 2.** Kiểm tra: ${n} × ${360 / n} = 360 độ, quay đủ một vòng nên hình khép kín. Lặp 3 lần chỉ vẽ được 3 cạnh.\n**Vậy** sửa số lần lặp thành ${n}.`, { figure: script(bs), hint: HINT.shape });
}

function orderQ(r: Rng): RmItem {
  const right = 'khi bấm cờ xanh → đặt bút xuống → lặp lại 4 lần [di chuyển 100 bước, xoay 90 độ]';
  return mc(r, 'Muốn nhân vật vẽ một hình vuông khi bấm cờ xanh, kịch bản nào đúng?', right, ['đặt bút xuống → khi bấm cờ xanh → lặp lại 4 lần [di chuyển 100 bước]', 'khi bấm cờ xanh → lặp lại 4 lần [xoay 90 độ] → đặt bút xuống', 'khi bấm cờ xanh → đặt bút xuống → lặp lại 3 lần [di chuyển 100 bước, xoay 90 độ]'], '**1.** Khối sự kiện "khi bấm cờ xanh" luôn ở trên cùng.\n**2.** Phải đặt bút xuống TRƯỚC khi đi thì mới vẽ được.\n**3.** Hình vuông có 4 cạnh: lặp 4 lần, mỗi lần đi rồi xoay 90 độ.', { hint: 'Con kiểm tra từng kịch bản bằng 3 câu hỏi: Khối lá cờ có ở trên cùng không? Bút được đặt xuống trước khi đi chưa? Có đủ 4 cạnh và mỗi lần xoay 90 độ không?' });
}

function whyLoop(r: Rng): RmItem {
  return mc(r, 'Vì sao nên dùng "lặp lại 4 lần" thay vì kéo 4 lần cùng một khối?', 'Kịch bản ngắn hơn, dễ đọc và muốn đổi chỉ cần sửa một chỗ', ['Vì Scratch không cho kéo một khối nhiều lần', 'Vì vòng lặp làm nhân vật chạy chậm hơn', 'Vì khối lặp có màu đẹp hơn'], 'Hai cách đều chạy giống nhau. Nhưng dùng vòng lặp thì kịch bản ngắn hơn, và muốn đổi độ dài cạnh chỉ cần sửa một số, không phải sửa 4 chỗ.', { hint: 'Con thử tưởng tượng: viết 4 khối giống hệt nhau, rồi muốn đổi 100 bước thành 50 bước thì phải sửa mấy chỗ? Còn dùng "lặp lại" thì sửa mấy chỗ?' });
}

function whyEvent(r: Rng): RmItem {
  return mc(r, 'Kịch bản không có khối "khi bấm vào lá cờ xanh" ở trên cùng. Khi bấm cờ xanh thì điều gì xảy ra?', 'Kịch bản không chạy', ['Kịch bản chạy bình thường', 'Kịch bản chạy hai lần', 'Nhân vật biến mất'], 'Khối sự kiện (màu vàng) giống công tắc: bấm cờ xanh thì chỉ những kịch bản có khối "khi bấm vào lá cờ xanh" ở trên cùng mới chạy.\n**Vậy** không có khối đó thì kịch bản không chạy.', { hint: 'Khối "khi bấm vào lá cờ xanh" giống công tắc đèn. Không có công tắc thì bấm cờ xanh, máy có biết phải chạy kịch bản đó không?' });
}

function totalSteps(r: Rng, star = false): RmItem {
  const a = int(r, 1, 5) * 10, b = int(r, 1, 5) * 10;
  const bs: Blk[] = [{ k: 'flag' }, { k: 'move', n: a }, { k: 'say', t: 'Xong!', s: 1 }, { k: 'move', n: b }];
  return num('Khi bấm cờ xanh, nhân vật đi tất cả bao nhiêu bước?', a + b, `**Bước 1.** Đi ${a} bước.\n**Bước 2.** Nói "Xong!" (không đi).\n**Bước 3.** Đi tiếp ${b} bước.\n**Vậy** tất cả ${a} + ${b} = ${a + b} bước.`, { figure: script(bs), unit: 'bước', star, hint: 'Con tìm các khối "di chuyển … bước" (màu xanh dương) rồi cộng các số bước lại. Khối "nói" không làm nhân vật đi.' });
}

function firstBlock(r: Rng): RmItem {
  const words = shuffle(r, ['Chào bạn', 'Mình là Mèo', 'Cùng chơi nhé']);
  const bs: Blk[] = [{ k: 'flag' }, ...words.map((t) => ({ k: 'say' as const, t, s: 1 }))];
  return mc(r, 'Khi bấm cờ xanh, nhân vật nói câu nào ĐẦU TIÊN?', words[0], words.slice(1), `Kịch bản chạy từ trên xuống. Khối nằm ngay dưới khối lá cờ là "nói ${words[0]}".\n**Vậy** câu đầu tiên là "${words[0]}".`, { figure: script(bs), hint: HINT.order });
}

/** Lặp lồng nhau với chuyển động (chưa cần biến) */
function nestedMove(r: Rng): RmItem {
  const a = int(r, 2, 4), b = int(r, 2, 3), k = int(r, 1, 3) * 10;
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setX', n: 0 }, { k: 'point', n: 90 }, { k: 'repeat', n: a, body: [{ k: 'repeat', n: b, body: [{ k: 'move', n: k }] }] }];
  const st = run(bs);
  return num(
    '⭐ Vòng lặp lồng nhau: chạy xong thì x bằng bao nhiêu?',
    st.x,
    `**Bước 1.** x = 0, quay mặt sang phải.\n**Bước 2.** Vòng trong: lặp ${b} lần, mỗi lần đi ${k} bước, tức là ${b} × ${k} = ${b * k} bước.\n**Bước 3.** Vòng ngoài chạy vòng trong ${a} lần: ${a} × ${b * k} = ${st.x}.\n**Vậy** x = ${st.x}.`,
    { figure: script(bs), star: true, hint: 'Con làm theo từng bước nhé:\n**1.** Tính vòng TRONG trước: chạy một lần vòng trong thì đi bao nhiêu bước?\n**2.** Vòng NGOÀI chạy vòng trong mấy lần? Nhân hai số lại.' },
  );
}

/** "đặt" bỏ số cũ, "thay đổi" cộng thêm */
function setVsChange(r: Rng, kid: Kid): RmItem {
  const a = int(r, 2, 9), b = int(r, 1, 5), c = int(r, 0, kid === 'chau' ? 20 : 5), d = int(r, 1, 5);
  const bs: Blk[] = [{ k: 'flag' }, { k: 'setVar', v: 'điểm', n: a }, { k: 'chVar', v: 'điểm', n: b }, { k: 'setVar', v: 'điểm', n: c }, { k: 'chVar', v: 'điểm', n: d }];
  const st = run(bs);
  return num('Chạy xong thì biến "điểm" bằng bao nhiêu?', st.vars['điểm'], steps(bs, `điểm = ${st.vars['điểm']}. Chú ý: "đặt" bỏ hẳn số cũ, còn "thay đổi" cộng thêm.`), { figure: script(bs), hint: HINT.vars });
}

/* ---------- 6 bài, mỗi con một bộ ---------- */
const THEORY = {
  intro:
    '**Scratch** là cách lập trình bằng cách **kéo thả khối lệnh** như xếp Lego.\n' +
    '• **Sân khấu**: nơi nhân vật (ví dụ chú mèo) hoạt động. • **Nhân vật (sprite)**: thứ con điều khiển.\n' +
    '• Mỗi **nhóm khối có một màu**: Sự kiện (vàng), Chuyển động (xanh dương), Hiển thị (tím), Điều khiển (cam), Biến (cam đậm), Bút (xanh lá).\n' +
    '• Kịch bản bắt đầu bằng khối **sự kiện** như "khi bấm vào lá cờ xanh", rồi chạy **từ trên xuống dưới**.\n' +
    'Con nhìn bảng màu bên dưới thật kỹ: câu hỏi sẽ hỏi khối nào thuộc nhóm nào.',
  move:
    'Sân khấu Scratch giống một tấm bản đồ: **x** là vị trí ngang (sang phải thì x tăng), **y** là vị trí dọc (lên trên thì y tăng). Giữa sân khấu là **x: 0, y: 0**.\n' +
    '• "hướng về" là quay mặt nhân vật: **90 sang phải, −90 sang trái, 0 lên trên, 180 xuống dưới** (xem hình). Quay mặt sang phải (90) rồi "di chuyển 10 bước" làm x tăng 10.\n' +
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

const FIG: Record<keyof typeof THEORY, string> = {
  intro: legend([
    [{ k: 'flag' }, '<b>Sự kiện</b> (vàng): khi nào thì bắt đầu chạy'],
    [{ k: 'move', n: 10 }, '<b>Chuyển động</b> (xanh dương): đi, xoay, đổi vị trí'],
    [{ k: 'say', t: 'Xin chào', s: 2 }, '<b>Hiển thị</b> (tím): nói, đổi trang phục'],
    [{ k: 'wait', n: 1 }, '<b>Điều khiển</b> (cam): đợi, lặp lại, nếu … thì'],
    [{ k: 'setVar', v: 'điểm', n: 0 }, '<b>Biến</b> (cam đậm): nhớ một con số'],
    [{ k: 'penDown' }, '<b>Bút</b> (xanh lá): vẽ đường đi'],
  ]),
  move: DIRS + legend([
    [{ k: 'setX', n: 50 }, 'đưa nhân vật tới chỗ x = 50 (bỏ vị trí cũ)'],
    [{ k: 'goto', x: 0, y: 0 }, 'đi tới giữa sân khấu'],
    [{ k: 'point', n: 90 }, 'quay mặt sang phải'],
    [{ k: 'move', n: 10 }, 'đi 10 bước theo hướng đang quay mặt'],
    [{ k: 'chX', n: 20 }, 'sang phải 20 (x cộng 20)'],
    [{ k: 'chY', n: -20 }, 'xuống dưới 20 (y trừ 20)'],
  ]),
  loop: DIRS + legend([
    [{ k: 'repeat', n: 4, body: [{ k: 'move', n: 100 }] }, 'chạy khối bên trong 4 lần'],
    [{ k: 'penDown' }, 'hạ bút: từ giờ đi đến đâu vẽ đến đó'],
    [{ k: 'turnR', n: 90 }, 'xoay theo chiều kim đồng hồ 90 độ (một góc vuông)'],
  ]),
  time: legend([
    [{ k: 'flag' }, 'chạy khi bấm lá cờ xanh'],
    [{ k: 'key', key: 'phím cách' }, 'chạy khi bấm phím cách'],
    [{ k: 'say', t: 'Chào', s: 2 }, 'nói "Chào", đợi 2 giây rồi mới chạy khối sau'],
    [{ k: 'wait', n: 1 }, 'chỉ đợi 1 giây'],
  ]),
  vars: legend([
    [{ k: 'setVar', v: 'điểm', n: 0 }, 'bỏ số cũ, cho số 0 vào hộp "điểm"'],
    [{ k: 'chVar', v: 'điểm', n: 1 }, 'lấy số trong hộp cộng thêm 1'],
  ]),
  ifs: legend([[{ k: 'if', v: 'điểm', op: '>', n: 10, body: [{ k: 'say', t: 'Thắng rồi!', s: 2 }] }, 'chỉ nói "Thắng rồi!" khi điểm lớn hơn 10']]),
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
    theoryFigure: FIG[key],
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
      firstBlock(r),
      whyEvent(r),
      totalSteps(r),
      ...(ha ? [open('Giải thích cho em hoặc bạn: kịch bản trong Scratch chạy theo thứ tự nào? Vì sao?', 'Từ trên xuống dưới, từng khối một, bắt đầu từ khối sự kiện.', { hint: 'Con có thể viết: "Máy chạy từ … xuống …, bắt đầu từ khối …"' })] : [sayOrder(r)]),
    ]),
    lesson(kid, 2, 'move', 'Di chuyển và tọa độ x, y', 'Đọc được x, y; dự đoán vị trí nhân vật sau các khối chuyển động.', (r) => [
      moveX(r, kid),
      moveXY(r, kid),
      moveX(r, kid),
      moveXY(r, kid),
      ...(ha ? [mc(r, 'Nhân vật đang ở giữa sân khấu. Muốn nhân vật đi lên trên, con dùng khối nào?', 'thay đổi y một lượng 10', ['thay đổi x một lượng 10', 'thay đổi x một lượng −10', 'thay đổi y một lượng −10'], 'Lên trên là y tăng, nên dùng "thay đổi y" với số dương.', { hint: 'Con nhớ: x là đi ngang (trái, phải), y là đi dọc (lên, xuống). Số dương là phải hoặc lên.' }), open('Vì sao "thay đổi x một lượng −20" lại làm nhân vật sang trái?', 'Đi sang phải thì x tăng; số âm làm x giảm, nên nhân vật sang trái.')] : [moveXY(r, kid), { ...moveXY(r, kid), star: true, prompt: '⭐ Chạy xong, nhân vật ở vị trí nào?' }]),
    ]),
    lesson(kid, 3, 'loop', 'Vòng lặp và vẽ hình', 'Dùng "lặp lại" để viết gọn; vẽ hình đều bằng bút và góc xoay.', (r) => [
      repeatMove(r, kid),
      polygon(r),
      kid === 'chau' ? polygonAngle(r) : orderQ(r),
      ha ? whyLoop(r) : polygon(r),
      kid === 'chau' ? nestedMove(r) : repeatMove(r, kid),
      ...(tu ? [polygonAngle(r, true)] : ha ? [open('Con muốn vẽ hình 8 cạnh đều. Lặp mấy lần, xoay bao nhiêu độ? Giải thích cách con tìm.', '8 lần, xoay 360 : 8 = 45 độ.')] : []),
    ]),
    lesson(kid, 4, 'time', 'Sự kiện, nói và đợi', 'Hiểu thứ tự chạy, tính thời gian kịch bản, biết các loại sự kiện.', (r) => [
      sayOrder(r),
      timeTotal(r, kid),
      mc(r, 'Muốn nhân vật nhảy lên khi con bấm phím cách, con dùng khối sự kiện nào?', 'khi bấm phím [phím cách]', ['khi bấm vào lá cờ xanh', 'đợi 1 giây', 'lặp lại 10 lần'], 'Khối sự kiện "khi bấm phím …" chạy kịch bản khi con bấm đúng phím đó. Lá cờ xanh chỉ dành cho lúc bấm cờ.', { hint: 'Khối sự kiện là khối màu vàng nằm trên cùng. Con tìm khối nói về "phím".' }),
      timeTotal(r, kid),
      whyEvent(r),
      ...(tu ? [{ ...timeTotal(r, 'chau'), star: true, prompt: '⭐ Kịch bản chạy hết bao nhiêu giây?' }] : ha ? [open('Hai nhân vật nói chuyện: vì sao nhân vật thứ hai phải "đợi" trước khi nói?', 'Để không nói đè lên nhau: đợi bằng đúng thời gian nhân vật thứ nhất nói.')] : []),
    ]),
    lesson(kid, 5, 'vars', 'Biến: đếm điểm', 'Dùng biến để nhớ và thay đổi một số (điểm, số lần).', (r) => [
      varFinal(r, kid),
      varFinal(r, kid),
      mc(r, 'Biến trong Scratch giống thứ gì nhất?', 'Một chiếc hộp có tên, đựng một số', ['Một nhân vật', 'Một phông nền', 'Một tiếng kêu'], 'Biến có tên (ví dụ "điểm") và giữ một con số, số đó đổi được khi chương trình chạy, giống chiếc hộp có dán nhãn.', { hint: 'Con xem lại phần học: biến dùng để làm gì?' }),
      kid === 'chau' ? nestedRepeat(r) : varFinal(r, kid),
      setVsChange(r, kid),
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
