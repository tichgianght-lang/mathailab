import week1 from './week1.json';
import tv from './week-tv-giot-suong.json';
import topicsData from './topics.json';

/*
 * Nội dung ôn thi lớp 6 THCS Ngoại ngữ (UMS) của Minh Châu, chép từ app lớp 4 cũ
 * (typing-minh-minh/lop4) và thư mục minh-chau-lop4 ngày 19/12/2026. App cũ vẫn hoạt động.
 * Định dạng tuần giữ nguyên như app cũ để dán JSON tuần mới vẫn dùng được; thêm loại câu 'open'.
 */

export type UmsSubject = 'en' | 'math' | 'sci' | 'vn';
export interface UmsQuestion {
  type: 'mc' | 'tf' | 'fill' | 'open';
  question: string;
  options?: string[];
  answer?: number | boolean | string[];
  level: number;
  topics: string[];
  explain: string;
  passage?: boolean;
}
export interface UmsSession {
  id: string;
  day: number;
  subject: UmsSubject;
  title: string;
  minutes: number;
  goal: string;
  theory: string;
  passage?: string;
  questions: UmsQuestion[];
}
export interface UmsWeek {
  id: string;
  title: string;
  sessions: UmsSession[];
}

export const UMS_WEEKS: UmsWeek[] = [week1 as UmsWeek, tv as UmsWeek];

export const UMS_SUBJECTS: Record<UmsSubject, { name: string; color: string }> = {
  en: { name: 'Tiếng Anh', color: '#5b7cfa' },
  math: { name: 'Toán', color: '#5b4ef5' },
  sci: { name: 'Khoa học tự nhiên', color: '#2bb3a3' },
  vn: { name: 'Tiếng Việt – KHXH', color: '#f2994a' },
};

/** Khung chuyên đề PSA: [mã, tên, mức ưu tiên] theo nhóm môn */
export const UMS_TOPICS = topicsData.TOPICS as (string[])[];
export const UMS_TOPIC_NAME: Record<string, string> = Object.fromEntries(
  UMS_TOPICS.filter((t) => t.length > 1).map((t) => [t[0], t[1]]),
);

export const UMS_INFO = {
  goal: 'Thi vào lớp 6 THCS Ngoại ngữ (UMS, ĐHQGHN), dự kiến thi PSA tháng 4–5/2028 (cuối lớp 5).',
  exam: [
    'Xét tuyển = học bạ tiểu học (tối đa 20 điểm; 4 điểm/năm “Hoàn thành tốt”) + bài PSA (tối đa 100 điểm) trên máy tính.',
    'PSA: 60 câu / 70 phút. Tiếng Anh 30 câu = 50 điểm; KHTN & Toán 15 câu = 25 điểm; KHXH & Tiếng Việt 15 câu = 25 điểm.',
    'Thi được nhiều đợt (tháng 4 và tháng 5), lấy kết quả tốt nhất. Điểm chuẩn 2025 (diện PSA): 99 điểm.',
    'Thông tin tuyển sinh cần kiểm tra lại mỗi năm khi trường công bố.',
  ],
  phases: [
    { name: 'Xây nền & tạo hứng thú', time: '12/2026–5/2027 (lớp 4)', focus: 'Từ vựng + đọc tiếng Anh, phân số, đọc hiểu & từ loại Tiếng Việt' },
    { name: 'Mở rộng & nâng cao', time: '6/2027–12/2027', focus: 'Phủ đủ chuyên đề PSA, làm quen thi trên máy' },
    { name: 'Tổng ôn & luyện đề', time: '1/2028–5/2028', focus: 'Đề PSA đầy đủ mỗi 2 tuần, sửa lỗi, tâm lý' },
  ],
  notes: [
    'Điểm cần củng cố (từ kết quả thật 12/2026): nhân hóa (3 cách), từ loại theo ngữ cảnh, rút thông điệp; chọn đúng MỘT đáp án.',
    'Tiếng Anh: nắm kiến thức tốt; chú ý -s số nhiều, a/an, dấu câu, chính tả tên riêng, chữ viết. Thói quen “soát bài 1 phút”.',
    'Phong trào Năng lực số (IC3 Spark): Vòng 2 CN 01–07/3/2027, Vòng 3 CN 21–28/3/2027.',
  ],
};
