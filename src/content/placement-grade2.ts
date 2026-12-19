import type { PlacementTest, Question } from './types';
import { RECT_1, RECT_2, TRI_1, TRI_2 } from './figures';

/*
 * Bài đánh giá đầu vào lớp 2. Hai đề A và B cùng cấu trúc (7 nhóm x 4 cấp),
 * khác số liệu và tình huống. Đề A cho Minh Tú, đề B cho Minh Hà.
 * Phần 1: cấp 1–2. Phần 2: cấp 3–4 (chỉ những nhóm chưa dừng ở phần 1).
 */

const A: Question[] = [
  // Nhóm 1. Số học
  { id: 'g2a-1-1', group: 1, level: 1, kind: 'num', prompt: '36 + 27 = ?', answer: 63, explain: '36 + 27 = 63 (6 + 7 = 13, viết 3 nhớ 1).' },
  { id: 'g2a-1-2', group: 1, level: 2, kind: 'num', prompt: 'Tính nhanh: 18 + 25 + 2 + 5 = ?', answer: 50, explain: '(18 + 2) + (25 + 5) = 20 + 30 = 50.' },
  { id: 'g2a-1-3', group: 1, level: 3, kind: 'num', prompt: 'Tìm số lớn nhất có hai chữ số mà tổng hai chữ số của nó bằng 12.', answer: 93, explain: 'Chữ số hàng chục lớn nhất là 9, khi đó hàng đơn vị là 3: số 93.' },
  { id: 'g2a-1-4', group: 1, level: 4, kind: 'num', prompt: 'Tính nhanh: 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 + 11 + 12 + 13 = ?', answer: 91, explain: 'Ghép cặp (1 + 13), (2 + 12), … (6 + 8): 6 cặp, mỗi cặp 14, được 84, cộng thêm 7 là 91.' },
  // Nhóm 2. Logic
  { id: 'g2a-2-1', group: 2, level: 1, kind: 'num', prompt: 'Số nào điền vào ô trống?  ☐ + 8 = 15', answer: 7, explain: '15 − 8 = 7.' },
  { id: 'g2a-2-2', group: 2, level: 2, kind: 'num', prompt: '1 quả táo nặng bằng 2 quả mận. 1 quả lê nặng bằng 3 quả mận. Hỏi 2 quả táo và 1 quả lê nặng bằng bao nhiêu quả mận?', answer: 7, explain: '2 quả táo = 4 quả mận, 1 quả lê = 3 quả mận, tổng 7 quả mận.' },
  { id: 'g2a-2-3', group: 2, level: 3, kind: 'mc', prompt: 'An, Bình, Chi mỗi bạn mặc một áo khác màu: đỏ, xanh, vàng. An không mặc áo đỏ, cũng không mặc áo xanh. Bình không mặc áo đỏ. Chi mặc áo màu gì?', options: ['Đỏ', 'Xanh', 'Vàng'], answer: 'Đỏ', explain: 'An mặc vàng. Bình không đỏ nên mặc xanh. Còn lại Chi mặc đỏ.' },
  { id: 'g2a-2-4', group: 2, level: 4, kind: 'num', prompt: 'Mỗi hình giống nhau là cùng một số.\n▲ + ▲ = 12\n▲ + ■ = 10\n■ + ● = 9\nHỏi ● bằng bao nhiêu?', answer: 5, explain: '▲ = 6, nên ■ = 4, nên ● = 5.' },
  // Nhóm 3. Tổ hợp
  { id: 'g2a-3-1', group: 3, level: 1, kind: 'num', prompt: 'Bé có 2 áo (đỏ, xanh) và 2 quần (đen, trắng). Bé có bao nhiêu cách chọn 1 áo và 1 quần?', answer: 4, explain: 'Mỗi áo đi với 2 quần: 2 + 2 = 4 cách.' },
  { id: 'g2a-3-2', group: 3, level: 2, kind: 'num', prompt: 'Từ ba chữ số 1, 2, 3 lập được bao nhiêu số có hai chữ số khác nhau?', answer: 6, explain: '12, 13, 21, 23, 31, 32: 6 số.' },
  { id: 'g2a-3-3', group: 3, level: 3, kind: 'num', prompt: '4 bạn gặp nhau, cứ hai bạn bắt tay nhau một lần. Có tất cả bao nhiêu cái bắt tay?', answer: 6, explain: 'Bạn 1 bắt tay 3 bạn, bạn 2 thêm 2, bạn 3 thêm 1: 3 + 2 + 1 = 6.' },
  { id: 'g2a-3-4', group: 3, level: 4, kind: 'num', prompt: 'Có bao nhiêu số có hai chữ số mà tổng hai chữ số bằng 5?', answer: 5, explain: '14, 23, 32, 41, 50: 5 số.' },
  // Nhóm 4. Hình học
  { id: 'g2a-4-1', group: 4, level: 1, kind: 'num', prompt: 'Hình tứ giác có mấy cạnh?', answer: 4, explain: 'Tứ giác có 4 cạnh.' },
  { id: 'g2a-4-2', group: 4, level: 2, kind: 'num', prompt: 'Một đường gấp khúc gồm 3 đoạn dài 5 cm, 7 cm và 8 cm. Đường gấp khúc dài bao nhiêu xăng-ti-mét?', unit: 'cm', answer: 20, explain: '5 + 7 + 8 = 20 cm.' },
  { id: 'g2a-4-3', group: 4, level: 3, kind: 'num', prompt: 'Hình dưới đây có bao nhiêu hình tam giác?', figure: TRI_1, answer: 3, explain: '2 tam giác nhỏ và 1 tam giác lớn.' },
  { id: 'g2a-4-4', group: 4, level: 4, kind: 'num', prompt: 'Hình dưới đây có bao nhiêu hình tam giác?', figure: TRI_2, answer: 6, explain: '3 tam giác nhỏ, 2 tam giác ghép từ 2 hình, 1 tam giác lớn: 6.' },
  // Nhóm 5. Lời văn
  { id: 'g2a-5-1', group: 5, level: 1, kind: 'num', prompt: 'Lan có 25 cái kẹo. Lan cho em 8 cái. Lan còn lại bao nhiêu cái kẹo?', answer: 17, explain: '25 − 8 = 17.' },
  { id: 'g2a-5-2', group: 5, level: 2, kind: 'num', prompt: 'Lan có 15 cái kẹo. Lan cho bạn 4 cái, sau đó mẹ cho Lan thêm 6 cái. Lúc này Lan có bao nhiêu cái kẹo?', answer: 17, explain: '15 − 4 + 6 = 17.' },
  { id: 'g2a-5-3', group: 5, level: 3, kind: 'num', prompt: 'Năm nay mẹ 32 tuổi, con 7 tuổi. Khi con 15 tuổi thì mẹ bao nhiêu tuổi?', answer: 40, explain: 'Mẹ luôn hơn con 25 tuổi: 15 + 25 = 40.' },
  { id: 'g2a-5-4', group: 5, level: 4, kind: 'num', prompt: 'Bác thợ cưa một khúc gỗ thành 5 đoạn. Mỗi lần cưa mất 3 phút. Bác cưa hết bao nhiêu phút?', unit: 'phút', answer: 12, explain: '5 đoạn cần 4 lần cưa: 3 + 3 + 3 + 3 = 12 phút.' },
  // Nhóm 6. Olympic
  { id: 'g2a-6-1', group: 6, level: 1, kind: 'num', prompt: 'Số tiếp theo của dãy: 2, 4, 6, 8, …', answer: 10, explain: 'Mỗi số hơn số trước 2.' },
  { id: 'g2a-6-2', group: 6, level: 2, kind: 'num', prompt: 'Số tiếp theo của dãy: 3, 7, 11, 15, …', answer: 19, explain: 'Mỗi số hơn số trước 4.' },
  { id: 'g2a-6-3', group: 6, level: 3, kind: 'num', prompt: 'Số tiếp theo của dãy: 1, 2, 4, 7, 11, …', answer: 16, explain: 'Khoảng cách tăng dần 1, 2, 3, 4, rồi 5: 11 + 5 = 16.' },
  { id: 'g2a-6-4', group: 6, level: 4, kind: 'num', prompt: 'Một con ốc sên bò lên cột cao 10 m. Ban ngày bò lên được 3 m, ban đêm tụt xuống 2 m. Hỏi đến ngày thứ mấy thì ốc sên lên tới đỉnh cột?', answer: 8, explain: 'Sau 7 ngày đêm ốc ở độ cao 7 m. Ngày thứ 8 bò thêm 3 m là tới 10 m.' },
  // Nhóm 7. Ứng dụng
  { id: 'g2a-7-1', group: 7, level: 1, kind: 'num', prompt: 'Mẹ có 50 nghìn đồng, mua rau hết 20 nghìn đồng. Mẹ còn lại bao nhiêu nghìn đồng?', unit: 'nghìn đồng', answer: 30, explain: '50 − 20 = 30.' },
  { id: 'g2a-7-2', group: 7, level: 2, kind: 'num', prompt: 'Bây giờ là 8 giờ sáng. 3 giờ nữa là mấy giờ?', unit: 'giờ', answer: 11, explain: '8 + 3 = 11 giờ.' },
  { id: 'g2a-7-3', group: 7, level: 3, kind: 'num', prompt: 'Bé mua 1 quyển vở giá 8 nghìn đồng và 1 cái bút giá 7 nghìn đồng. Bé đưa cô bán hàng 20 nghìn đồng. Cô trả lại bé bao nhiêu nghìn đồng?', unit: 'nghìn đồng', answer: 5, explain: '8 + 7 = 15; 20 − 15 = 5.' },
  { id: 'g2a-7-4', group: 7, level: 4, kind: 'mc', prompt: 'Hôm nay là thứ Hai. 10 ngày nữa là thứ mấy?', options: ['Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu'], answer: 'Thứ Năm', explain: '7 ngày nữa lại là thứ Hai, thêm 3 ngày là thứ Năm.' },
];

const B: Question[] = [
  { id: 'g2b-1-1', group: 1, level: 1, kind: 'num', prompt: '48 + 35 = ?', answer: 83, explain: '48 + 35 = 83.' },
  { id: 'g2b-1-2', group: 1, level: 2, kind: 'num', prompt: 'Tính nhanh: 17 + 26 + 3 + 4 = ?', answer: 50, explain: '(17 + 3) + (26 + 4) = 20 + 30 = 50.' },
  { id: 'g2b-1-3', group: 1, level: 3, kind: 'num', prompt: 'Tìm số bé nhất có hai chữ số mà tổng hai chữ số của nó bằng 11.', answer: 29, explain: 'Hàng chục bé nhất có thể là 2 (vì hàng đơn vị tối đa là 9): số 29.' },
  { id: 'g2b-1-4', group: 1, level: 4, kind: 'num', prompt: 'Tính nhanh: 2 + 4 + 6 + 8 + 10 + 12 + 14 + 16 = ?', answer: 72, explain: 'Ghép (2 + 16), (4 + 14), (6 + 12), (8 + 10): 4 cặp, mỗi cặp 18, được 72.' },
  { id: 'g2b-2-1', group: 2, level: 1, kind: 'num', prompt: 'Số nào điền vào ô trống?  ☐ − 9 = 6', answer: 15, explain: '6 + 9 = 15.' },
  { id: 'g2b-2-2', group: 2, level: 2, kind: 'num', prompt: '1 hộp bút nặng bằng 2 hộp phấn. 1 hộp màu nặng bằng 4 hộp phấn. Hỏi 1 hộp bút và 2 hộp màu nặng bằng bao nhiêu hộp phấn?', answer: 10, explain: '2 + 4 + 4 = 10 hộp phấn.' },
  { id: 'g2b-2-3', group: 2, level: 3, kind: 'mc', prompt: 'Mai, Nam, Hoa mỗi bạn nuôi một con vật khác nhau: mèo, chó, cá. Hoa nuôi mèo. Nam không nuôi cá. Ai nuôi cá?', options: ['Mai', 'Nam', 'Hoa'], answer: 'Mai', explain: 'Hoa nuôi mèo, Nam không nuôi cá nên nuôi chó, Mai nuôi cá.' },
  { id: 'g2b-2-4', group: 2, level: 4, kind: 'num', prompt: 'Mỗi hình giống nhau là cùng một số.\n★ + ★ + ★ = 15\n★ + ◆ = 12\n◆ − ● = 3\nHỏi ● bằng bao nhiêu?', answer: 4, explain: '★ = 5, nên ◆ = 7, nên ● = 4.' },
  { id: 'g2b-3-1', group: 3, level: 1, kind: 'num', prompt: 'Cửa hàng có 3 loại kem và 2 loại bánh. Bé chọn 1 kem và 1 bánh. Bé có bao nhiêu cách chọn?', answer: 6, explain: 'Mỗi loại kem đi với 2 loại bánh: 2 + 2 + 2 = 6.' },
  { id: 'g2b-3-2', group: 3, level: 2, kind: 'num', prompt: 'Từ ba chữ số 0, 3, 5 lập được bao nhiêu số có hai chữ số khác nhau?', answer: 4, explain: '30, 35, 50, 53 (số 0 không đứng đầu): 4 số.' },
  { id: 'g2b-3-3', group: 3, level: 3, kind: 'num', prompt: '5 đội bóng thi đấu, cứ hai đội gặp nhau một trận. Có tất cả bao nhiêu trận đấu?', answer: 10, explain: '4 + 3 + 2 + 1 = 10 trận.' },
  { id: 'g2b-3-4', group: 3, level: 4, kind: 'num', prompt: 'Có bao nhiêu số có hai chữ số mà tổng hai chữ số bằng 4?', answer: 4, explain: '13, 22, 31, 40: 4 số.' },
  { id: 'g2b-4-1', group: 4, level: 1, kind: 'num', prompt: 'Hình tam giác có mấy cạnh?', answer: 3, explain: 'Tam giác có 3 cạnh.' },
  { id: 'g2b-4-2', group: 4, level: 2, kind: 'num', prompt: 'Một đường gấp khúc gồm 4 đoạn, mỗi đoạn dài 6 cm. Đường gấp khúc dài bao nhiêu xăng-ti-mét?', unit: 'cm', answer: 24, explain: '6 + 6 + 6 + 6 = 24 cm.' },
  { id: 'g2b-4-3', group: 4, level: 3, kind: 'num', prompt: 'Hình dưới đây có bao nhiêu hình chữ nhật?', figure: RECT_1, answer: 3, explain: '2 hình nhỏ và 1 hình lớn.' },
  { id: 'g2b-4-4', group: 4, level: 4, kind: 'num', prompt: 'Hình dưới đây có bao nhiêu hình chữ nhật?', figure: RECT_2, answer: 6, explain: '3 hình nhỏ, 2 hình ghép từ 2 ô, 1 hình lớn: 6.' },
  { id: 'g2b-5-1', group: 5, level: 1, kind: 'num', prompt: 'Vườn nhà bác có 42 cây cam và 18 cây bưởi. Vườn có tất cả bao nhiêu cây?', answer: 60, explain: '42 + 18 = 60.' },
  { id: 'g2b-5-2', group: 5, level: 2, kind: 'num', prompt: 'Bình có 30 viên bi. Bình cho An 12 viên, sau đó chị cho Bình thêm 5 viên. Lúc này Bình có bao nhiêu viên bi?', answer: 23, explain: '30 − 12 + 5 = 23.' },
  { id: 'g2b-5-3', group: 5, level: 3, kind: 'num', prompt: 'Năm nay anh hơn em 6 tuổi. Hỏi 5 năm nữa anh hơn em bao nhiêu tuổi?', unit: 'tuổi', answer: 6, explain: 'Hiệu số tuổi không thay đổi theo thời gian.' },
  { id: 'g2b-5-4', group: 5, level: 4, kind: 'num', prompt: 'Người ta trồng 6 cây thẳng hàng, hai cây cạnh nhau cách nhau 2 m. Cây đầu tiên cách cây cuối cùng bao nhiêu mét?', unit: 'm', answer: 10, explain: '6 cây có 5 khoảng, mỗi khoảng 2 m: 10 m.' },
  { id: 'g2b-6-1', group: 6, level: 1, kind: 'num', prompt: 'Số tiếp theo của dãy: 5, 10, 15, 20, …', answer: 25, explain: 'Mỗi số hơn số trước 5.' },
  { id: 'g2b-6-2', group: 6, level: 2, kind: 'num', prompt: 'Số tiếp theo của dãy: 30, 27, 24, 21, …', answer: 18, explain: 'Mỗi số kém số trước 3.' },
  { id: 'g2b-6-3', group: 6, level: 3, kind: 'num', prompt: 'Số tiếp theo của dãy: 1, 3, 6, 10, 15, …', answer: 21, explain: 'Khoảng cách tăng dần 2, 3, 4, 5, rồi 6: 15 + 6 = 21.' },
  { id: 'g2b-6-4', group: 6, level: 4, kind: 'num', prompt: 'Một chú ếch ở đáy giếng sâu 12 m. Ban ngày ếch nhảy lên được 4 m, ban đêm tụt xuống 3 m. Hỏi đến ngày thứ mấy thì ếch lên tới miệng giếng?', answer: 9, explain: 'Sau 8 ngày đêm ếch ở độ cao 8 m. Ngày thứ 9 nhảy thêm 4 m là tới 12 m.' },
  { id: 'g2b-7-1', group: 7, level: 1, kind: 'num', prompt: 'Một cái bút giá 6 nghìn đồng. Mua 2 cái bút như thế hết bao nhiêu nghìn đồng?', unit: 'nghìn đồng', answer: 12, explain: '6 + 6 = 12.' },
  { id: 'g2b-7-2', group: 7, level: 2, kind: 'num', prompt: 'Bé bắt đầu học lúc 7 giờ sáng, học 4 giờ thì nghỉ trưa. Bé nghỉ trưa lúc mấy giờ?', unit: 'giờ', answer: 11, explain: '7 + 4 = 11 giờ.' },
  { id: 'g2b-7-3', group: 7, level: 3, kind: 'num', prompt: 'Mẹ mua bánh hết 12 nghìn đồng và sữa hết 9 nghìn đồng. Mẹ đưa 50 nghìn đồng. Mẹ được trả lại bao nhiêu nghìn đồng?', unit: 'nghìn đồng', answer: 29, explain: '12 + 9 = 21; 50 − 21 = 29.' },
  { id: 'g2b-7-4', group: 7, level: 4, kind: 'mc', prompt: 'Hôm nay là thứ Sáu. 9 ngày nữa là thứ mấy?', options: ['Thứ Bảy', 'Chủ nhật', 'Thứ Hai', 'Thứ Ba'], answer: 'Chủ nhật', explain: '7 ngày nữa lại là thứ Sáu, thêm 2 ngày là Chủ nhật.' },
];

const build = (id: string, qs: Question[]): PlacementTest => ({
  id,
  grade: 2,
  parts: [
    {
      id: 'p1',
      title: 'Phần 1: Khởi động',
      minutes: 30,
      intro: 'Có 14 câu ở 7 chủ đề. Con làm chậm rãi, cẩn thận. Câu nào chưa biết thì bấm “Con chưa làm được”, không sao cả.',
      questions: qs.filter((q) => q.level <= 2).sort((a, b) => a.group - b.group || a.level - b.level),
    },
    {
      id: 'p2',
      title: 'Phần 2: Thử thách',
      minutes: 30,
      continuesFrom: 'p1',
      intro: 'Các câu khó hơn. Con có thể nháp ra giấy. Mỗi câu con thử suy nghĩ ít nhất một lần trước khi bỏ qua nhé.',
      questions: qs.filter((q) => q.level >= 3).sort((a, b) => a.group - b.group || a.level - b.level),
    },
  ],
});

export const PLACEMENT_G2_A = build('placement-g2-A', A);
export const PLACEMENT_G2_B = build('placement-g2-B', B);
