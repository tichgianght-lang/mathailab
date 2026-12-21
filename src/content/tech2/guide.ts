/*
 * Hướng dẫn cho bố mẹ: dạy con Scratch trước khi con làm bài trên app (Chặng 2).
 * Viết cho bố mẹ chưa biết Scratch. Mỗi chủ đề: mục tiêu, chuẩn bị, làm cùng con từng bước (có hình khối),
 * mức riêng từng con, câu hỏi gợi mở, lỗi hay gặp, rồi mới sang bài trên app.
 * Không có đường link bấm được tới trang ngoài: bố mẹ tự mở Scratch.
 */
import { DIRS } from './scratch';

const C = { event: '#FFBF00', motion: '#4C97FF', looks: '#9966FF', control: '#FFAB19', sensing: '#5CB1D6', ops: '#59C059', vars: '#FF8C1A', pen: '#0FBD8C' };
const pill = (t: string) => `<span style="background:#fff;color:#333;border-radius:10px;padding:0 7px;margin:0 3px;font-weight:600">${t}</span>`;
const box = (c: string, t: string, hat = false) =>
  `<div><div style="background:${c};color:#fff;font:600 14px Arial;padding:7px 10px;border-radius:${hat ? '14px 14px 6px 6px' : '6px'};margin:2px 0;display:inline-block;min-width:150px">${t}</div></div>`;
const cblk = (c: string, head: string, inner: string, mid?: [string, string]) =>
  `<div style="border-left:14px solid ${c};border-radius:6px;margin:2px 0"><div style="background:${c};color:#fff;font:600 14px Arial;padding:7px 10px;margin-left:-14px;border-radius:6px 6px 0 0;display:inline-block;min-width:150px">${head}</div><div style="padding:2px 0 2px 6px">${inner}</div>${
    mid ? `<div style="background:${c};color:#fff;font:600 14px Arial;padding:5px 10px;margin-left:-14px;display:inline-block;min-width:150px">${mid[0]}</div><div style="padding:2px 0 2px 6px">${mid[1]}</div>` : ''
  }<div style="background:${c};height:12px;margin-left:-14px;width:60px;border-radius:0 0 6px 6px"></div></div>`;
const wrap = (...b: string[]) => `<div style="text-align:left;background:#f9f9fb;border:1px solid #e3e6ef;border-radius:12px;padding:12px 16px;display:inline-block">${b.join('')}</div>`;

const B = {
  flag: box(C.event, 'khi bấm vào 🏁', true),
  key: (k: string) => box(C.event, `khi bấm phím ${pill(k)}`, true),
  clickMe: box(C.event, 'khi bấm vào nhân vật này', true),
  move: (n: number) => box(C.motion, `di chuyển ${pill(String(n))} bước`),
  turn: (n: number) => box(C.motion, `xoay ↻ ${pill(String(n))} độ`),
  point: (n: number) => box(C.motion, `hướng về ${pill(String(n))}`),
  goto: (x: number, y: number) => box(C.motion, `đi tới x: ${pill(String(x))} y: ${pill(String(y))}`),
  gotoRandom: box(C.motion, `đi tới ${pill('vị trí ngẫu nhiên')}`),
  chX: (n: number) => box(C.motion, `thay đổi x một lượng ${pill(String(n))}`),
  chY: (n: number) => box(C.motion, `thay đổi y một lượng ${pill(String(n))}`),
  say: (t: string, s: number) => box(C.looks, `nói ${pill(t)} trong ${pill(String(s))} giây`),
  wait: (n: number) => box(C.control, `đợi ${pill(String(n))} giây`),
  repeat: (n: number, ...inner: string[]) => cblk(C.control, `lặp lại ${pill(String(n))}`, inner.join('')),
  ifElse: (cond: string, a: string, b: string) => cblk(C.control, `nếu ${cond} thì`, a, ['nếu không thì', b]),
  clear: box(C.pen, '✏️ xóa tất cả'),
  penDown: box(C.pen, '✏️ đặt bút xuống'),
  setVar: (v: string, n: number) => box(C.vars, `đặt ${pill(v)} thành ${pill(String(n))}`),
  chVar: (v: string, n: number) => box(C.vars, `thay đổi ${pill(v)} một lượng ${pill(String(n))}`),
  ask: (q: string) => box(C.sensing, `hỏi ${pill(q)} và đợi`),
};
const eq = (a: string, b: string) => `<span style="background:${C.ops};border-radius:12px;padding:2px 8px;margin:0 3px">${a} = ${b}</span>`;
const answerChip = `<span style="background:${C.sensing};border:1px solid #fff;border-radius:10px;padding:0 6px">trả lời</span>`;

/** Sơ đồ màn hình Scratch: 4 vùng */
const SCREEN = `<svg viewBox="0 0 520 260" width="520" height="260" xmlns="http://www.w3.org/2000/svg" font-family="Arial" font-size="13">
<rect x="1" y="1" width="518" height="258" rx="10" fill="#fff" stroke="#c9d6ee"/>
<rect x="1" y="1" width="518" height="28" rx="10" fill="#855CD6"/><text x="12" y="20" fill="#fff">🌐 (đổi ngôn ngữ)   Tập tin   Chỉnh sửa</text>
<rect x="8" y="36" width="36" height="216" fill="#f3f3f8" stroke="#ddd"/>
<g font-size="10" text-anchor="middle"><circle cx="26" cy="54" r="8" fill="${C.motion}"/><circle cx="26" cy="80" r="8" fill="${C.looks}"/><circle cx="26" cy="106" r="8" fill="#CF63CF"/><circle cx="26" cy="132" r="8" fill="${C.event}"/><circle cx="26" cy="158" r="8" fill="${C.control}"/><circle cx="26" cy="184" r="8" fill="${C.sensing}"/><circle cx="26" cy="210" r="8" fill="${C.ops}"/><circle cx="26" cy="236" r="8" fill="${C.vars}"/></g>
<rect x="48" y="36" width="110" height="216" fill="#f9f9fb" stroke="#ddd"/><text x="56" y="56" fill="#1d2b53" font-weight="bold">① Bảng khối</text>
<rect x="58" y="66" width="90" height="18" rx="4" fill="${C.motion}"/><rect x="58" y="90" width="90" height="18" rx="4" fill="${C.motion}"/><rect x="58" y="114" width="90" height="18" rx="4" fill="${C.motion}"/>
<rect x="162" y="36" width="190" height="216" fill="#fbfbfe" stroke="#ddd"/><text x="172" y="56" fill="#1d2b53" font-weight="bold">② Vùng kịch bản</text>
<text x="172" y="74" fill="#4a5578" font-size="11">kéo khối thả vào đây</text>
<rect x="182" y="90" width="110" height="20" rx="8" fill="${C.event}"/><rect x="182" y="112" width="110" height="18" rx="4" fill="${C.looks}"/><rect x="182" y="132" width="110" height="18" rx="4" fill="${C.motion}"/>
<rect x="356" y="36" width="156" height="130" fill="#eef6ff" stroke="#ddd"/><text x="364" y="56" fill="#1d2b53" font-weight="bold">③ Sân khấu</text>
<text x="364" y="74" font-size="14">🏁 🛑</text><text x="420" y="118" font-size="26">🐱</text>
<rect x="356" y="170" width="156" height="82" fill="#f9f9fb" stroke="#ddd"/><text x="364" y="190" fill="#1d2b53" font-weight="bold">④ Nhân vật</text>
<text x="364" y="208" fill="#4a5578" font-size="11">ô x, y, hướng của nhân vật</text><text x="364" y="238" fill="#4a5578" font-size="11">nút 🐱+ để chọn nhân vật mới</text>
</svg>`;

export interface GuideTopic {
  n: number;
  title: string;
  goal: string;
  minutes: string;
  prep: string[];
  steps: Array<{ t: string; fig?: string }>;
  levels: { chau: string; tu: string; ha: string };
  ask: string[];
  mistakes: string[];
  then: string;
}

export const GUIDE_INTRO = {
  tips: [
    'Mỗi chủ đề: **10–15 phút làm trên Scratch thật cùng bố mẹ trước**, rồi con mới làm bài trên app (20–30 phút). Hôm nào con mệt, chỉ làm phần Scratch thật là đủ.',
    '**Con cầm chuột, bố mẹ chỉ hỏi và gợi ý.** Bố mẹ không cần biết Scratch trước: cứ làm theo từng bước trong tài liệu này cùng con.',
    'Khi con làm sai, hỏi "Mình thử bấm lá cờ xem mèo làm gì nhé?" thay vì sửa hộ. Sai là cách học lập trình bình thường nhất.',
    'Khen cách con nghĩ và sự cố gắng, không so sánh giữa ba chị em.',
  ],
  open: [
    'Bố mẹ mở Scratch trên máy: trang web **scratch.mit.edu** rồi bấm **"Tạo"** (Create), hoặc ứng dụng **Scratch** cài sẵn trên máy (chạy được cả khi không có mạng). Không cần đăng nhập, không cần tạo tài khoản cho con.',
    'Đổi sang tiếng Việt: bấm biểu tượng **quả địa cầu 🌐** ở góc trên bên trái, chọn **Tiếng Việt**.',
    'Tên khối trên Scratch có thể hơi khác chữ trong tài liệu một chút tùy phiên bản. Bố mẹ nhìn **màu và hình** của khối là nhận ra.',
    'Không chia sẻ dự án của con lên mạng.',
  ],
  screen: SCREEN,
};

export const GUIDE: GuideTopic[] = [
  {
    n: 1,
    title: 'Làm quen Scratch',
    goal: 'Con biết màn hình Scratch có 4 vùng, biết kéo khối, biết khối lá cờ là "công tắc" bắt đầu kịch bản và kịch bản chạy từ trên xuống.',
    minutes: '15 phút',
    prep: ['Mở Scratch, đổi tiếng Việt (xem phần chung ở trên).'],
    steps: [
      { t: 'Chỉ cho con 4 vùng trên màn hình: **① Bảng khối** (bên trái, các chấm màu là các nhóm khối), **② Vùng kịch bản** (giữa, nơi xếp khối), **③ Sân khấu** (trên bên phải, chú mèo đứng ở đây), **④ Nhân vật** (dưới bên phải).', fig: SCREEN },
      { t: 'Bấm chấm **vàng "Sự kiện"** ở bên trái. Kéo khối **"khi bấm vào 🏁"** thả vào vùng giữa.' },
      { t: 'Bấm chấm **tím "Hiển thị"**. Kéo khối **"nói Xin chào! trong 2 giây"**, đưa sát ngay dưới khối lá cờ. Khi thấy bóng xám hiện ra thì thả tay: hai khối dính vào nhau.' },
      { t: 'Bấm vào chữ "Xin chào!" trong khối, gõ tên con.' },
      { t: 'Bấm chấm **xanh dương "Chuyển động"**. Kéo khối **"di chuyển 10 bước"** gắn tiếp bên dưới, sửa số 10 thành 50.', fig: wrap(B.flag, B.say('Tên của con', 2), B.move(50)) },
      { t: 'Bấm **lá cờ xanh 🏁** ở trên sân khấu. Mèo nói tên con, rồi đi sang phải. Bấm lá cờ thêm vài lần nữa xem mèo đi tiếp.' },
      { t: '**Thử nghiệm quan trọng:** kéo khối "nói" và "di chuyển" tách ra khỏi khối lá cờ (để riêng một chỗ), rồi bấm lá cờ. Mèo không làm gì cả! Hỏi con vì sao. Rồi gắn lại.' },
      { t: 'Đổi chỗ: để "di chuyển" lên trên "nói". Bấm cờ. Mèo đi trước rồi mới nói. Kịch bản chạy **từ trên xuống dưới**.' },
      { t: 'Đưa mèo về giữa: dùng chuột kéo mèo trên sân khấu về chỗ cũ.' },
    ],
    levels: {
      chau: 'Thêm: bấm nút 🐱+ ở góc dưới bên phải để chọn một nhân vật khác, và nút ở góc dưới cùng bên phải để chọn phông nền. Cho nhân vật tự giới thiệu 3 câu.',
      tu: 'Thêm: đổi 50 thành 100, rồi 200, đoán trước mèo sẽ đi tới đâu rồi mới bấm cờ.',
      ha: 'Thêm: nhờ con giải thích bằng lời cho bố mẹ: "Vì sao phải có khối lá cờ?" và "Máy đọc khối theo thứ tự nào?"',
    },
    ask: ['Khối di chuyển màu gì? Khối nói màu gì?', 'Nếu bỏ khối lá cờ đi thì sao?', 'Muốn mèo đi trước rồi mới nói thì làm thế nào?'],
    mistakes: [
      'Khối không dính vào nhau vì thả hơi xa: kéo lại cho tới khi thấy bóng xám.',
      'Mèo chạy ra sát mép sân khấu: dùng chuột kéo mèo về giữa.',
      'Lỡ xóa mất khối: bấm Chỉnh sửa → Khôi phục, hoặc kéo khối mới ra.',
    ],
    then: 'Con làm **Bài 1: Làm quen Scratch** trên app. Bài hỏi nhóm khối theo màu, thứ tự chạy và khối lá cờ.',
  },
  {
    n: 2,
    title: 'Di chuyển và tọa độ x, y',
    goal: 'Con hiểu sân khấu như một tấm bản đồ có x (ngang) và y (dọc), biết "hướng về 90" là quay mặt sang phải, và đoán được nhân vật sẽ đứng ở đâu.',
    minutes: '15 phút',
    prep: ['Mở Scratch, có sẵn chú mèo.'],
    steps: [
      { t: 'Chỉ cho con ô **x** và **y** ở vùng ④ dưới sân khấu. Cho con dùng chuột kéo mèo đi khắp sân khấu và nhìn hai số thay đổi: **sang phải x tăng, sang trái x giảm (thành số âm); lên trên y tăng, xuống dưới y giảm.** Giữa sân khấu là x: 0, y: 0.' },
      { t: '**Trò chơi tìm chỗ** (3 phút): bố mẹ đọc "x: 100, y: 0", con kéo mèo tới gần đúng chỗ đó. Đổi vài lần: "x: 0, y: 100", "x: −100, y: 0".' },
      { t: 'Kéo khối **"đi tới x: 0 y: 0"** ra vùng giữa, bấm thẳng vào khối: mèo nhảy về giữa sân khấu. Sửa thành x: 100, y: 50 rồi bấm lại.' },
      { t: 'Kéo khối **"hướng về 90"**. Bấm vào ô số: một vòng tròn hiện ra để chọn hướng. Thử lần lượt 90, −90, 0, 180, mỗi lần bấm khối "di chuyển 10 bước" xem mèo đi đâu.', fig: DIRS },
      { t: 'Ghép kịch bản **chữ L** rồi bấm cờ. Hỏi con trước: "Chạy xong mèo ở đâu?" Rồi nhìn ô x, y để kiểm tra (x: 100, y: 100).', fig: wrap(B.flag, B.goto(0, 0), B.point(90), B.move(100), B.point(0), B.move(100)) },
      { t: 'Thử khối **"thay đổi x một lượng 10"** và **"thay đổi y một lượng 10"**. Sửa thành −50 xem mèo đi về đâu (số âm là sang trái hoặc xuống dưới).', fig: wrap(B.chX(-50), B.chY(30)) },
    ],
    levels: {
      chau: 'Thêm: cho con viết kịch bản đưa mèo đi qua các điểm (−100, 0), (0, 100), (100, 0) rồi về (0, 0) bằng khối "đi tới", có "đợi 1 giây" giữa các bước để nhìn rõ.',
      tu: 'Thêm: con tự ra đề "x, y" cho bố mẹ kéo mèo, rồi kiểm tra bố mẹ làm đúng chưa.',
      ha: 'Thêm: hỏi con "Vì sao thay đổi x một lượng −20 lại làm mèo sang trái?" và để con giải thích bằng lời.',
    },
    ask: ['Mèo đang ở x: 50, quay sang phải, đi 30 bước thì x bằng mấy?', 'Muốn mèo đi xuống dưới thì "hướng về" số mấy?', 'x là hướng ngang hay dọc?'],
    mistakes: [
      'Quên khối "hướng về": mèo đi theo hướng cũ của lần trước. Luôn đặt "hướng về 90" ở đầu kịch bản.',
      'Nhầm x với y: nhắc con "x nằm ngang như mặt bàn, y đứng thẳng như cái cột".',
      'Khi hướng về −90 mèo bị lộn ngược: không sao, đó là cách Scratch xoay nhân vật.',
    ],
    then: 'Con làm **Bài 2: Di chuyển và tọa độ x, y** trên app.',
  },
  {
    n: 3,
    title: 'Vòng lặp và vẽ hình',
    goal: 'Con dùng bút để vẽ, hiểu "lặp lại" giúp viết gọn, và biết vẽ hình đều n cạnh thì xoay 360 : n độ.',
    minutes: '15 phút',
    prep: ['Thêm nhóm Bút vẽ: bấm nút **"Thêm tiện ích mở rộng"** ở góc dưới cùng bên trái, chọn **"Bút vẽ"**. Bảng khối có thêm nhóm màu xanh lá.'],
    steps: [
      { t: 'Ghép kịch bản vẽ hình vuông **không dùng lặp**: đi 100 bước, xoay 90 độ, lặp lại bằng tay 4 lần (8 khối). Bấm cờ, xem mèo vẽ.' },
      { t: 'Hỏi con: "Con thấy khối nào lặp đi lặp lại?" Rồi lấy khối **"lặp lại 10"** (nhóm cam Điều khiển), sửa thành 4, bỏ bớt khối thừa, chỉ để một cặp "di chuyển, xoay" bên trong.', fig: wrap(B.flag, B.clear, B.penDown, B.repeat(4, B.move(100), B.turn(90))) },
      { t: 'Hỏi: "Xoay 4 lần, mỗi lần 90 độ, tất cả bao nhiêu độ?" (360 độ = một vòng). Thử vẽ **tam giác**: lặp 3 lần, xoay 120 độ (360 : 3).' },
      { t: 'Cho con đoán rồi thử: hình 5 cạnh (xoay 72), 6 cạnh (xoay 60). Thêm khối "đợi 0.5 giây" trong vòng lặp nếu mèo vẽ nhanh quá.' },
    ],
    levels: {
      chau: 'Thêm: vẽ "bông hoa": lặp lại 12 lần [vẽ một hình vuông, xoay 30 độ]. Đây là vòng lặp lồng trong vòng lặp.',
      tu: 'Thêm ⭐: vẽ ngôi sao 5 cánh: lặp lại 5 lần [di chuyển 100 bước, xoay 144 độ].',
      ha: 'Thêm: con tự chọn một hình muốn vẽ, giải thích vì sao chọn số lần lặp và góc xoay đó.',
    },
    ask: ['Vẽ hình 8 cạnh đều thì lặp mấy lần, xoay bao nhiêu độ?', 'Vì sao dùng "lặp lại" tốt hơn kéo 4 lần cùng một khối?'],
    mistakes: ['Quên "đặt bút xuống": mèo đi nhưng không vẽ.', 'Quên "xóa tất cả": hình mới vẽ chồng lên hình cũ.', 'Đặt khối xoay ra ngoài vòng lặp: chỉ xoay một lần.'],
    then: 'Con làm **Bài 3: Vòng lặp và vẽ hình** trên app.',
  },
  {
    n: 4,
    title: 'Sự kiện, nói và đợi',
    goal: 'Con biết nhiều kiểu sự kiện (lá cờ, phím, bấm vào nhân vật), dùng "đợi" để hai nhân vật nói lần lượt, và tính được thời gian kịch bản chạy.',
    minutes: '15 phút',
    prep: ['Thêm nhân vật thứ hai bằng nút 🐱+ (ví dụ một chú chó).'],
    steps: [
      { t: 'Chọn mèo (bấm vào mèo ở vùng ④). Ghép: lá cờ → nói "Chào bạn!" trong 2 giây.' },
      { t: 'Chọn chó. Ghép: lá cờ → **đợi 2 giây** → nói "Chào mèo!" trong 2 giây. Bấm cờ: hai bạn nói lần lượt. Hỏi con vì sao chó phải đợi 2 giây.', fig: wrap(B.flag, B.wait(2), B.say('Chào mèo!', 2)) },
      { t: 'Thử bỏ khối "đợi": hai bạn nói cùng lúc, đè lên nhau.' },
      { t: 'Thêm sự kiện khác cho mèo: **"khi bấm phím phím trắng (space)"** → di chuyển 10 bước. **"khi bấm vào nhân vật này"** → nói "Ui!". Con bấm phím cách và bấm chuột vào mèo để thử.', fig: wrap(B.key('phím trắng'), B.move(10)) + ' ' + wrap(B.clickMe, B.say('Ui!', 1)) },
      { t: 'Dùng đồng hồ đếm: kịch bản "nói 2 giây, đợi 1 giây, lặp 3 lần nói 1 giây" chạy mất bao lâu? (2 + 1 + 3 = 6 giây) Bấm cờ và đếm cùng con.' },
    ],
    levels: {
      chau: 'Thêm: làm đoạn hội thoại 4 câu bằng tiếng Anh giữa hai nhân vật, ôn từ vựng tuần này.',
      tu: 'Thêm: làm hội thoại 3 lượt, tự tính số giây mỗi nhân vật phải đợi.',
      ha: 'Thêm: con giải thích cách con tính thời gian đợi.',
    },
    ask: ['Nhân vật thứ hai phải đợi bao lâu thì không nói đè?', 'Muốn bấm phím mũi tên thì mèo đi, con dùng khối gì?'],
    mistakes: ['Kéo khối khi đang chọn nhầm nhân vật: khối thuộc nhân vật đang được chọn ở vùng ④.', 'Quên khối sự kiện ở trên cùng.'],
    then: 'Con làm **Bài 4: Sự kiện, nói và đợi** trên app.',
  },
  {
    n: 5,
    title: 'Biến: đếm điểm',
    goal: 'Con hiểu biến là "chiếc hộp có tên nhớ một con số", biết "đặt" (bỏ số cũ) và "thay đổi" (cộng thêm).',
    minutes: '15 phút',
    prep: ['Bấm nhóm cam đậm **"Các biến"**, bấm **"Tạo một biến"**, đặt tên **điểm**, bấm OK. Trên sân khấu hiện ô "điểm".'],
    steps: [
      { t: 'Ghép hai kịch bản cho mèo. Bấm cờ để bắt đầu (điểm về 0), rồi bấm vào mèo nhiều lần: điểm tăng dần.', fig: wrap(B.flag, B.setVar('điểm', 0)) + ' ' + wrap(B.clickMe, B.chVar('điểm', 1)) },
      { t: 'Hỏi: "Nếu bỏ khối đặt điểm thành 0 thì bấm cờ lần sau điểm bắt đầu từ đâu?" Thử bỏ đi để thấy điểm cộng dồn.' },
      { t: 'Đổi "một lượng 1" thành 5, hoặc −1. Hỏi con điểm sẽ thay đổi thế nào.' },
      { t: 'Đố nhanh trên giấy: đặt điểm thành 3, lặp 4 lần thay đổi điểm một lượng 2. Điểm cuối? (3 + 4 × 2 = 11) Ghép lại trên Scratch để kiểm tra.', fig: wrap(B.flag, B.setVar('điểm', 3), B.repeat(4, B.chVar('điểm', 2))) },
    ],
    levels: {
      chau: 'Thêm: trò "bấm mèo": mỗi lần bấm, điểm cộng 1 và mèo nhảy tới vị trí ngẫu nhiên (khối "đi tới vị trí ngẫu nhiên").',
      tu: 'Thêm: mỗi lần bấm cộng 2, ai đoán đúng điểm sau 5 lần bấm?',
      ha: 'Thêm: con tự nghĩ một luật cộng điểm và viết luật đó bằng lời.',
    },
    ask: ['"đặt điểm thành 5" và "thay đổi điểm một lượng 5" khác nhau thế nào?', 'Vì sao phải đặt điểm về 0 khi bắt đầu chơi?'],
    mistakes: ['Quên đặt điểm về 0: điểm cộng tiếp từ lần chơi trước.', 'Tạo trùng nhiều biến tên giống nhau: xóa bớt bằng cách bấm chuột phải vào biến.'],
    then: 'Con làm **Bài 5: Biến: đếm điểm** trên app.',
  },
  {
    n: 6,
    title: 'Nếu … thì, và gỡ lỗi',
    goal: 'Con dùng "nếu … thì" để máy ra quyết định, và biết cách tìm lỗi: đọc từng khối, bấm thử từng phần.',
    minutes: '15 phút',
    prep: ['Dùng nhóm xanh nhạt **"Cảm biến"** (khối "hỏi … và đợi", "trả lời") và nhóm xanh lá **"Các phép toán"** (khối "… = …").'],
    steps: [
      { t: 'Ghép trò đố vui: mèo hỏi một phép tính, kiểm tra câu trả lời của con. Khối "nếu … thì … nếu không thì" ở nhóm cam Điều khiển.', fig: wrap(B.flag, B.ask('3 + 4 = ?'), B.ifElse(eq(answerChip, '7'), B.say('Đúng rồi!', 2), B.say('Thử lại nhé!', 2))) },
      { t: 'Bấm cờ, con gõ câu trả lời vào ô hiện ra dưới sân khấu. Thử trả lời đúng và sai.' },
      { t: '**Gỡ lỗi:** bố mẹ cố tình làm sai một chỗ (ví dụ sửa 7 thành 8) rồi nhờ con tìm lỗi. Dạy con 3 bước: đọc từng khối từ trên xuống; tự "chạy bằng tay" trên giấy; bấm thử từng khối riêng để xem nó làm gì.' },
      { t: 'Quay lại hình vuông ở chủ đề 3, bố mẹ đổi góc 90 thành 60, nhờ con tìm và sửa.' },
    ],
    levels: {
      chau: 'Thêm: đố vui 3 câu, mỗi câu đúng cộng 1 điểm; cuối trò nếu điểm = 3 thì nói "Xuất sắc!".',
      tu: 'Thêm ⭐: thêm biến điểm, đúng thì cộng 1, rồi thêm câu hỏi thứ hai.',
      ha: 'Thêm: con tự ra câu đố cho bố mẹ chơi, rồi viết các bước con dùng để tìm lỗi.',
    },
    ask: ['Khi nào khối bên trong "nếu" chạy, khi nào không?', 'Con tìm lỗi bằng cách nào?'],
    mistakes: ['Gõ câu trả lời có dấu cách thừa: máy coi là khác nhau.', 'Đặt khối "nói" ra ngoài khối "nếu": luôn nói dù đúng hay sai.'],
    then: 'Con làm **Bài 6: Nếu … thì và gỡ lỗi** trên app.',
  },
];
