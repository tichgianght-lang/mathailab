/** Bảy nhóm kiến thức MATH ADVANCED */
export const MATH_GROUPS = [
  { id: 1, key: 'arithmetic', name: 'Số học và tư duy tính toán' },
  { id: 2, key: 'logic', name: 'Tư duy logic' },
  { id: 3, key: 'combinatorics', name: 'Tổ hợp và xác suất' },
  { id: 4, key: 'geometry', name: 'Hình học và tư duy không gian' },
  { id: 5, key: 'wordProblems', name: 'Toán có lời văn và giải quyết vấn đề' },
  { id: 6, key: 'olympiad', name: 'Tư duy toán học Olympic' },
  { id: 7, key: 'applied', name: 'Toán học ứng dụng' },
] as const;

export type GroupId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const LEVEL_NAMES = ['', 'Foundation', 'Application', 'Advanced', 'Challenge', 'Olympiad'] as const;

export type QuestionKind = 'num' | 'mc' | 'text' | 'open';

export interface Question {
  id: string;
  group: GroupId;
  level: 1 | 2 | 3 | 4 | 5;
  kind: QuestionKind;
  prompt: string;
  /** Đáp án đúng: số (num), đúng chuỗi lựa chọn (mc), chuỗi chuẩn hóa (text). Câu 'open' không có. */
  answer?: number | string;
  options?: string[];
  unit?: string;
  /** Hình minh họa (SVG dạng chuỗi) */
  figure?: string;
  /** Lời giải ngắn, chỉ hiện cho phụ huynh */
  explain: string;
}

export interface TestPart {
  id: string;
  title: string;
  minutes: number;
  intro: string;
  /** Câu hỏi theo thứ tự làm. Trong một nhóm, sai 2 câu liên tiếp thì dừng nhóm đó. */
  questions: Question[];
  /** Phần sau chỉ hỏi những nhóm chưa dừng ở phần trước */
  continuesFrom?: string;
}

export interface PlacementTest {
  id: string;
  grade: number;
  parts: TestPart[];
}
