/*
 * Lộ trình Toán 12 tuần của từng con. Tuần 1 = bài khám phá xuất phát (đã có), tuần 5 nghỉ Tết.
 * Tuần đã soạn nằm trong tu.ts / ha.ts / chau.ts. Tuần chưa soạn chỉ có tên chủ đề (PLAN) để bố mẹ và con xem trước.
 */
import { rngFrom, type RmItem, type RmLesson, type RmWeek } from './core';
import { CHAU_WEEKS } from './chau';
import { HA_WEEKS } from './ha';
import { TU_WEEKS } from './tu';
import { UNPLUGGED } from '../tech/unplugged';

export type { RmItem, RmLesson, RmWeek };

export const ROADMAP: Record<string, RmWeek[]> = { tu: TU_WEEKS, ha: HA_WEEKS, chau: CHAU_WEEKS };

/** Chủ đề 12 tuần theo báo cáo giai đoạn 1 (mục 5) */
export const PLAN: Record<string, Record<number, string>> = {
  tu: {
    1: 'Bài khám phá xuất phát',
    2: 'Tính nhẩm: gom tròn chục, bù số, 2 cách',
    3: 'Dãy số 2 tầng',
    4: 'Đếm hình có hệ thống',
    5: 'Nghỉ Tết',
    6: 'Đố vui Tết (tuần nhẹ)',
    7: 'Bài toán 3 bước, sơ đồ đoạn thẳng',
    8: 'Nhân chia bảng 2, 5; chia đều',
    9: 'Logic: cân thăng bằng, điền ô',
    10: 'Tổ hợp: liệt kê mọi cách',
    11: 'Olympic: chẵn lẻ, que diêm',
    12: 'Đánh giá lại',
  },
  ha: {
    1: 'Bài khám phá xuất phát',
    2: 'Tính nhẩm và giải thích vì sao',
    3: 'Bài mở: có bao nhiêu cách để được 20',
    4: 'Quy luật dãy hình, giải thích bằng lời',
    5: 'Nghỉ Tết',
    6: 'Đố vui Tết (tuần nhẹ)',
    7: 'Toán tuổi: hiệu không đổi, trình bày 3 dòng',
    8: 'Đếm hình và tự tạo hình đố',
    9: 'Logic "ai nói đúng" bằng bảng',
    10: 'Trồng cây, cắt khúc',
    11: 'Thử thách mở cấp 4, 3 cách giải',
    12: 'Đánh giá lại',
  },
  chau: {
    1: 'Bài khám phá xuất phát',
    2: 'Củng cố nền lớp 4',
    3: 'Tổng – hiệu, giả thiết tạm',
    4: 'Phân số: ý nghĩa, so sánh bằng hình',
    5: 'Nghỉ Tết',
    6: 'Ngân sách lì xì (tuần nhẹ)',
    7: 'Cộng trừ phân số cùng mẫu, tìm lỗi',
    8: 'Góc, chu vi hình ghép',
    9: 'Sơ đồ cây',
    10: 'Bài mở: thiết kế góc học tập theo diện tích',
    11: 'Nhân chia phân số cơ bản',
    12: 'Đánh giá lại nền',
  },
};

export const FIRST_WEEK = 2;
export const LAST_WEEK = 12;

export const weeksOf = (slug: string) => ROADMAP[slug] ?? [];
export const authoredWeeks = (slug: string) => weeksOf(slug).map((w) => w.week);

/** AI & TECHNOLOGY: bài theo chặng (week = 0). Chặng do bố mẹ chọn trong trang của từng con. */
export const TECH_STAGES: Array<{ id: 'unplugged' | 'scratch' | 'python'; name: string; lessons: RmLesson[] }> = [
  { id: 'unplugged', name: 'Chặng 1: Thuật toán không cần máy', lessons: UNPLUGGED },
  { id: 'scratch', name: 'Chặng 2: Scratch', lessons: [] },
  { id: 'python', name: 'Chặng 3: Python', lessons: [] },
];
export const isTechLesson = (l: RmLesson) => l.week === 0;
/** Bài công nghệ mở khi chặng của bài ≤ chặng hiện tại của con */
export function techLessonOpen(lessonId: string, techStage: string | undefined): boolean {
  const cur = TECH_STAGES.findIndex((s) => s.id === (techStage ?? 'unplugged'));
  const at = TECH_STAGES.findIndex((s) => s.lessons.some((l) => l.id === lessonId));
  return at >= 0 && at <= Math.max(0, cur);
}

export function findLesson(slug: string, id: string): RmLesson | undefined {
  for (const w of weeksOf(slug)) for (const l of w.lessons) if (l.id === id) return l;
  for (const st of TECH_STAGES) for (const l of st.lessons) if (l.id === id) return l;
  return undefined;
}

/** Các bài đã mở cho con: mọi tuần đã soạn có số tuần ≤ tuần bố mẹ mở */
export function openLessons(slug: string, openWeek: number | undefined): RmLesson[] {
  if (!openWeek) return [];
  return weeksOf(slug)
    .filter((w) => w.week <= openWeek)
    .flatMap((w) => w.lessons);
}

/** Câu hỏi của một lần làm: cố định theo con + bài + lần làm */
export function lessonItems(slug: string, lesson: RmLesson, attempt: number): RmItem[] {
  return lesson.items(rngFrom(`${slug}|${lesson.id}|${attempt}`));
}

/** Chuẩn hóa câu trả lời số: bỏ dấu cách, dấu chấm ngăn cách hàng nghìn */
export function parseNum(v: string): number | null {
  const t = v.trim().replace(/\s+/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

export function checkItem(it: RmItem, given: string): boolean | null {
  if (it.kind === 'open') return null;
  if (it.kind === 'mc') return given === it.answer;
  const n = parseNum(given);
  return n !== null && n === it.answer;
}
