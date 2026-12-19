import type { PlacementTest, Question } from './types';
import { FRACTION_3_8 } from './figures';

/*
 * Bài đánh giá đầu vào lớp 4 (Minh Châu). Viết riêng cho lớp 4, không phải bài lớp 2 nâng độ khó.
 * Phần 1: kiến thức nền lớp 4 (bám chương trình Kết nối tri thức đến hết học kỳ I, thêm 1 câu phân số).
 * Phần 2: bài nhiều bước, logic, tổ hợp, Olympic (cấp 1–4, sai 2 câu liên tiếp thì dừng nhóm).
 * Phần 3: bài toán mở, con trình bày nhiều phương án; bố mẹ đọc và ghi nhận.
 */

const P1: Question[] = [
  { id: 'g4-n-01', group: 1, level: 1, kind: 'mc', prompt: 'Trong số 4 572 018, chữ số 5 thuộc hàng nào?', options: ['Hàng chục nghìn', 'Hàng trăm nghìn', 'Hàng triệu', 'Hàng nghìn'], answer: 'Hàng trăm nghìn', explain: '4 triệu, 5 trăm nghìn, 7 chục nghìn, 2 nghìn, 0 trăm, 1 chục, 8 đơn vị.' },
  { id: 'g4-n-02', group: 1, level: 1, kind: 'num', prompt: '52 714 + 28 396 = ?', answer: 81110, explain: '52 714 + 28 396 = 81 110.' },
  { id: 'g4-n-03', group: 1, level: 1, kind: 'num', prompt: '4 506 × 3 = ?', answer: 13518, explain: '4 506 × 3 = 13 518.' },
  { id: 'g4-n-04', group: 1, level: 2, kind: 'num', prompt: '9 648 : 4 = ?', answer: 2412, explain: '9 648 : 4 = 2 412.' },
  { id: 'g4-n-05', group: 5, level: 1, kind: 'num', prompt: 'Tìm trung bình cộng của ba số 36, 42 và 54.', answer: 44, explain: '(36 + 42 + 54) : 3 = 132 : 3 = 44.' },
  { id: 'g4-n-06', group: 4, level: 1, kind: 'mc', prompt: 'Góc tù là góc như thế nào?', options: ['Bé hơn góc vuông', 'Bằng góc vuông', 'Lớn hơn góc vuông và bé hơn góc bẹt', 'Bằng hai góc vuông'], answer: 'Lớn hơn góc vuông và bé hơn góc bẹt', explain: 'Góc tù lớn hơn góc vuông, bé hơn góc bẹt.' },
  { id: 'g4-n-07', group: 7, level: 1, kind: 'num', prompt: '3 tấn 25 kg = ? kg', unit: 'kg', answer: 3025, explain: '3 tấn = 3 000 kg; 3 000 + 25 = 3 025 kg.' },
  { id: 'g4-n-08', group: 7, level: 2, kind: 'num', prompt: '2 giờ 15 phút = ? phút', unit: 'phút', answer: 135, explain: '2 giờ = 120 phút; 120 + 15 = 135 phút.' },
  { id: 'g4-n-09', group: 4, level: 2, kind: 'num', prompt: 'Một hình chữ nhật có chiều dài 12 cm, chiều rộng 8 cm. Tính chu vi hình chữ nhật.', unit: 'cm', answer: 40, explain: '(12 + 8) × 2 = 40 cm.' },
  { id: 'g4-n-10', group: 1, level: 2, kind: 'text', prompt: 'Viết phân số chỉ phần đã tô màu của hình (viết dạng a/b, ví dụ 1/2). Nếu con chưa học phân số, bấm “Con chưa học phần này”.', figure: FRACTION_3_8, answer: '3/8', explain: 'Hình chia 8 phần bằng nhau, tô 3 phần: 3/8.' },
];

const P2: Question[] = [
  // Nhóm 5. Lời văn nhiều bước
  { id: 'g4-5-1', group: 5, level: 1, kind: 'num', prompt: 'Tổng của hai số là 80, hiệu của chúng là 20. Tìm số lớn.', answer: 50, explain: '(80 + 20) : 2 = 50.' },
  { id: 'g4-5-2', group: 5, level: 2, kind: 'num', prompt: 'Ngày thứ nhất cửa hàng bán được 120 kg gạo. Ngày thứ hai bán gấp đôi ngày thứ nhất. Ngày thứ ba bán ít hơn ngày thứ hai 30 kg. Trung bình mỗi ngày cửa hàng bán được bao nhiêu ki-lô-gam gạo?', unit: 'kg', answer: 190, explain: 'Ngày 2: 240 kg, ngày 3: 210 kg. (120 + 240 + 210) : 3 = 190 kg.' },
  { id: 'g4-5-3', group: 5, level: 3, kind: 'num', prompt: 'Bố hơn con 28 tuổi. 4 năm nữa, tổng số tuổi của hai bố con là 60 tuổi. Hiện nay con bao nhiêu tuổi?', unit: 'tuổi', answer: 12, explain: 'Tổng tuổi hiện nay: 60 − 8 = 52. Tuổi con: (52 − 28) : 2 = 12.' },
  { id: 'g4-5-4', group: 5, level: 4, kind: 'num', prompt: 'Một mảnh vườn hình chữ nhật có chu vi 64 m, chiều dài hơn chiều rộng 8 m. Tính diện tích mảnh vườn.', unit: 'm²', answer: 240, explain: 'Nửa chu vi 32 m. Dài (32 + 8) : 2 = 20 m, rộng 12 m. Diện tích 20 × 12 = 240 m².' },
  // Nhóm 2. Logic
  { id: 'g4-2-1', group: 2, level: 1, kind: 'num', prompt: 'Số nào điền vào ô trống?  125 × ☐ = 1 000', answer: 8, explain: '1 000 : 125 = 8.' },
  { id: 'g4-2-2', group: 2, level: 2, kind: 'mc', prompt: 'An, Bình, Cường cao khác nhau. An cao hơn Bình. Cường thấp hơn Bình. Ai thấp nhất?', options: ['An', 'Bình', 'Cường'], answer: 'Cường', explain: 'Thứ tự từ cao đến thấp: An, Bình, Cường.' },
  { id: 'g4-2-3', group: 2, level: 3, kind: 'mc', prompt: 'Bạn Nam giải bài: “Tổng hai số là 60, hiệu là 10. Số bé là (60 + 10) : 2 = 35.” Lời giải của Nam sai ở đâu?', options: ['Không sai, số bé là 35', 'Phải tính (60 − 10) : 2 thì mới ra số bé', 'Phải tính 60 : 2 − 10', 'Phải tính (60 + 10) × 2'], answer: 'Phải tính (60 − 10) : 2 thì mới ra số bé', explain: '(60 + 10) : 2 = 35 là số lớn. Số bé là (60 − 10) : 2 = 25.' },
  { id: 'g4-2-4', group: 2, level: 4, kind: 'mc', prompt: 'Có 3 hộp bi dán nhãn “Bi đỏ”, “Bi xanh”, “Bi đỏ và xanh”. Biết cả ba nhãn đều dán sai. Con chỉ được lấy ra 1 viên bi từ 1 hộp. Con nên lấy ở hộp nào để biết chắc chắn mỗi hộp đựng gì?', options: ['Hộp dán “Bi đỏ”', 'Hộp dán “Bi xanh”', 'Hộp dán “Bi đỏ và xanh”', 'Hộp nào cũng được'], answer: 'Hộp dán “Bi đỏ và xanh”', explain: 'Hộp dán “đỏ và xanh” chỉ đựng một màu. Lấy ra viên đỏ thì đó là hộp bi đỏ; hộp dán “Bi xanh” không thể là xanh nên là hộp trộn; hộp còn lại là bi xanh (tương tự nếu ra viên xanh).' },
  // Nhóm 3. Tổ hợp
  { id: 'g4-3-1', group: 3, level: 1, kind: 'num', prompt: 'Từ A đến B có 3 con đường, từ B đến C có 2 con đường. Có bao nhiêu cách đi từ A đến C, đi qua B?', answer: 6, explain: '3 × 2 = 6 cách.' },
  { id: 'g4-3-2', group: 3, level: 2, kind: 'num', prompt: 'Từ bốn chữ số 1, 2, 3, 4 lập được bao nhiêu số có ba chữ số khác nhau?', answer: 24, explain: '4 cách chọn hàng trăm, 3 cách hàng chục, 2 cách hàng đơn vị: 4 × 3 × 2 = 24.' },
  { id: 'g4-3-3', group: 3, level: 3, kind: 'num', prompt: '6 bạn gặp nhau, cứ hai bạn bắt tay nhau một lần. Có tất cả bao nhiêu cái bắt tay?', answer: 15, explain: '5 + 4 + 3 + 2 + 1 = 15.' },
  { id: 'g4-3-4', group: 3, level: 4, kind: 'num', prompt: 'Trong hộp có 5 viên bi đỏ và 7 viên bi xanh. Không nhìn vào hộp, con phải lấy ra ít nhất bao nhiêu viên để chắc chắn có ít nhất 3 viên bi đỏ?', answer: 10, explain: 'Trường hợp xấu nhất lấy hết 7 viên xanh trước, cần thêm 3 viên đỏ: 7 + 3 = 10.' },
  // Nhóm 6. Olympic
  { id: 'g4-6-1', group: 6, level: 1, kind: 'num', prompt: 'Số tiếp theo của dãy: 2, 6, 18, 54, …', answer: 162, explain: 'Mỗi số gấp 3 lần số trước: 54 × 3 = 162.' },
  { id: 'g4-6-2', group: 6, level: 2, kind: 'num', prompt: 'Tính nhanh: 25 × 37 × 4 = ?', answer: 3700, explain: '(25 × 4) × 37 = 100 × 37 = 3 700.' },
  { id: 'g4-6-3', group: 6, level: 3, kind: 'num', prompt: 'Tính: 1 + 3 + 5 + 7 + … + 39 (tổng các số lẻ từ 1 đến 39).', answer: 400, explain: 'Có 20 số lẻ, ghép (1 + 39), (3 + 37), … được 10 cặp, mỗi cặp 40: 400.' },
  { id: 'g4-6-4', group: 6, level: 4, kind: 'num', prompt: 'Tìm số có hai chữ số, biết rằng khi viết thêm chữ số 2 vào bên trái số đó thì được số mới gấp 9 lần số ban đầu.', answer: 25, explain: 'Số mới = 200 + số ban đầu = 9 lần số ban đầu, nên 8 lần số ban đầu = 200, số ban đầu là 25. Thử lại: 225 = 9 × 25.' },
];

const P3: Question[] = [
  { id: 'g4-o-1', group: 5, level: 3, kind: 'open', prompt: 'Có 24 cái bánh. Con cần xếp bánh vào các hộp sao cho hộp nào cũng có số bánh bằng nhau. Con tìm được những cách xếp nào? Nếu mang bánh đi dã ngoại cùng gia đình, con chọn cách nào và vì sao?', explain: 'Các cách: 1, 2, 3, 4, 6, 8, 12, 24 hộp (hoặc 24, 12, 8, 6, 4, 3, 2, 1 bánh mỗi hộp). Ghi nhận: số cách tìm được, có tìm có hệ thống không, lý do chọn có hợp lý không.' },
  { id: 'g4-o-2', group: 4, level: 3, kind: 'open', prompt: 'Bạn Lan nói: “Hình chữ nhật nào có chu vi lớn hơn thì diện tích cũng lớn hơn.” Con có đồng ý không? Con hãy thử với vài hình chữ nhật để kiểm tra rồi giải thích.', explain: 'Lan sai. Ví dụ hình 1 cm × 10 cm có chu vi 22 cm, diện tích 10 cm²; hình 5 cm × 5 cm có chu vi 20 cm nhưng diện tích 25 cm². Ghi nhận: con có tự thử ví dụ không, có tìm ra phản ví dụ không.' },
  { id: 'g4-o-3', group: 7, level: 3, kind: 'open', prompt: 'Con hãy nghĩ ra một trò chơi Toán thật ngắn để chơi cùng hai em lớp 2. Viết: tên trò chơi, cách chơi, cách tính điểm, làm sao để em nào cũng thấy vui.', explain: 'Không có đáp án đúng. Ghi nhận: ý tưởng có rõ ràng không, có nghĩ đến người chơi không, có nhiều phương án không.' },
];

export const PLACEMENT_G4: PlacementTest = {
  id: 'placement-g4',
  grade: 4,
  parts: [
    { id: 'p1', title: 'Phần 1: Kiến thức nền lớp 4', minutes: 20, intro: '10 câu ngắn về những gì con đã học ở lớp 4. Không tính giờ. Câu nào chưa học thì con bấm “Con chưa học phần này”.', questions: P1 },
    { id: 'p2', title: 'Phần 2: Suy luận nhiều bước', minutes: 20, intro: 'Các câu cần suy nghĩ nhiều bước. Con có thể nháp ra giấy. Mỗi câu chỉ chọn MỘT đáp án.', questions: P2 },
    { id: 'p3', title: 'Phần 3: Bài toán mở', minutes: 20, intro: 'Ba câu không có một đáp án duy nhất. Con viết càng nhiều ý tưởng càng tốt, sai cũng không sao. Bố mẹ sẽ đọc ý tưởng của con.', questions: P3 },
  ],
};
