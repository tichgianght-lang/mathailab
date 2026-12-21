import type { GroupId } from '../content/types';

export type Slug = string;

export interface LearningProfile {
  strengths: string[];
  developmentAreas: string[];
  methods: string[];
  aiGuideStyle: string;
}

export interface Student {
  id: string; // `${familyId}_${slug}`
  familyId: string;
  slug: Slug;
  displayName: string;
  grade: number;
  authUid: string;
  loginEmail: string;
  color: string;
  learningProfile: LearningProfile;
  learningGoals: { weeklySessions: number; minutesPerSession: [number, number]; note?: string };
  /** Cấp độ 1–5 theo 7 nhóm To\u00e1n; chỉ phụ huynh ghi (sau khi xem kết quả đánh giá) */
  levels: Partial<Record<GroupId, number>>;
  techStage: 'unplugged' | 'scratch' | 'python';
  /** AI & TECHNOLOGY: bố mẹ mở cho con vào làm bài chặng hiện tại */
  techOpen?: boolean;
  /** Lộ trình Toán: bố mẹ mở đến tuần này (2–12). Chưa có = chưa mở */
  roadmapWeek?: number;
  placementForm: string;
  xp: number;
  badges: string[];
  createdAt: number;
  lastActiveAt?: number;
}

export interface AnswerRecord {
  qid: string;
  group: GroupId;
  level: number;
  given: string;
  correct: boolean | null; // null: câu mở, chờ bố mẹ ghi nhận
  skipped?: boolean;
  /** Lý do khi chưa làm được: phân biệt chưa hiểu / chưa học / quá khó / nghĩ khác / vội / mệt */
  reason?: string;
  ms: number;
}

export interface AssessmentPart {
  testId: string;
  partId: string;
  kind: 'placement';
  startedAt: number;
  finishedAt: number;
  answers: AnswerRecord[];
  stoppedGroups: GroupId[];
  /** Ghi chú và chấm câu mở của bố mẹ */
  parentReview?: { at: number; notes: string; openScores?: Record<string, { ideas: number; quality: number }> };
}

export interface SessionLog {
  at: number;
  type: 'placement' | 'lesson' | 'project';
  title: string;
  minutes: number;
  xp: number;
}

/** Hồ sơ khởi đầu của ba con, viết theo mô tả của bố mẹ (báo cáo giai đoạn 1, mục 3). Cấp độ để trống đến khi có đánh giá. */
export const SEED_PROFILES: Array<Pick<Student, 'slug' | 'displayName' | 'grade' | 'color' | 'learningProfile' | 'learningGoals' | 'placementForm'>> = [
  {
    slug: 'chau',
    displayName: 'Minh Châu',
    grade: 4,
    color: '#f2994a',
    placementForm: 'placement-g4',
    learningGoals: { weeklySessions: 3, minutesPerSession: [20, 35] },
    learningProfile: {
      strengths: ['Quyết đoán', 'Tư duy đa chiều, nhìn vấn đề từ nhiều góc', 'Học tốt cấp trường', 'Tố chất tiếng Anh'],
      developmentAreas: ['Tính đều đặn', 'Chú ý chi tiết nhỏ', 'Chọn đúng một đáp án', 'Xác định lại kiến thức nền lớp 4'],
      methods: ['Bài ngắn, mục tiêu rõ', 'Tối đa 5 bài chất lượng, giải thích và tìm thêm 1 cách', 'Có sản phẩm sau mỗi buổi', 'Khen nỗ lực và tiến bộ'],
      aiGuideStyle: 'Nghe ý tưởng của con trước, hỏi phản biện, chia nhỏ nhiệm vụ, gợi ý nhiều phương án',
    },
  },
  {
    slug: 'tu',
    displayName: 'Minh Tú',
    grade: 2,
    color: '#2bb3a3',
    placementForm: 'placement-g2-A',
    learningGoals: { weeklySessions: 4, minutesPerSession: [30, 45] },
    learningProfile: {
      strengths: ['Chăm chỉ, tỉ mỉ', 'Tập trung cao', 'Kiên trì', 'Toán nổi trội, có giải cấp thành phố'],
      developmentAreas: ['Giải thích bằng lời', 'Kiên nhẫn với bài chưa ra ngay'],
      methods: ['Bài cần tập trung và suy luận sâu', 'Tăng dần độ khó', 'Tìm nhiều cách giải', 'Dự án dài hơi'],
      aiGuideStyle: 'Ít gợi ý, để con tự suy nghĩ lâu hơn, hỏi “còn cách nào khác?”, giao thêm thử thách',
    },
  },
  {
    slug: 'ha',
    displayName: 'Minh Hà',
    grade: 2,
    color: '#5b7cfa',
    placementForm: 'placement-g2-B',
    learningGoals: { weeklySessions: 4, minutesPerSession: [30, 45] },
    learningProfile: {
      strengths: ['Chăm chỉ, tỉ mỉ', 'Tập trung cao', 'Kiên trì', 'Toán nổi trội, có giải cấp thành phố'],
      developmentAreas: ['Sẽ xác định qua bài đánh giá đầu vào'],
      methods: ['Suy luận độc lập', 'Tăng dần độ khó theo năng lực', 'Trình bày lời giải', 'Bài toán mở và thử thách'],
      aiGuideStyle: 'Hỏi “vì sao?”, yêu cầu trình bày từng bước, đặt câu hỏi để con giải thích',
    },
  },
];

export const REASONS = [
  { id: 'not-understood', label: 'Con chưa hiểu đề' },
  { id: 'not-learned', label: 'Con chưa học phần này' },
  { id: 'too-hard', label: 'Bài khó quá' },
  { id: 'other-way', label: 'Con nghĩ theo cách khác' },
  { id: 'hurry', label: 'Con làm vội, nhầm' },
  { id: 'tired', label: 'Con mệt / chưa muốn làm' },
] as const;

export const reasonLabel = (id?: string) => REASONS.find((r) => r.id === id)?.label ?? '';

export const studentId = (familyId: string, slug: string) => `${familyId}_${slug}`;
export const loginEmailFor = (familyId: string, slug: string) =>
  `${slug}.${familyId.slice(0, 10).toLowerCase()}@students.minhailab.example`;
