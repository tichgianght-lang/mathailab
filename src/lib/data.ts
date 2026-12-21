import { createUserWithEmailAndPassword, signOut, updatePassword, signInWithEmailAndPassword } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { creatorAuth, db } from './firebase';
import { SEED_PROFILES, loginEmailFor, studentId, type AssessmentPart, type SessionLog, type Student } from './model';

/* ---------- Thông tin hồ sơ lưu trên máy (để trang chủ hiện 3 thẻ trước khi đăng nhập) ---------- */
export interface DeviceProfile {
  id: string;
  slug: string;
  displayName: string;
  grade: number;
  color: string;
  loginEmail: string;
  /** Mật khẩu nhớ trên máy để con vào không cần gõ (bố mẹ bật trong Parent Dashboard) */
  pw?: string;
  /** Bố mẹ đã tắt "vào không cần mật khẩu" cho con này trên máy này */
  noRemember?: boolean;
}
const DEVICE_KEY = 'minhailab-device-v1';
export function getDeviceProfiles(): DeviceProfile[] {
  try {
    return JSON.parse(localStorage.getItem(DEVICE_KEY) || '[]');
  } catch {
    return [];
  }
}
export function setDeviceProfiles(list: DeviceProfile[]) {
  localStorage.setItem(DEVICE_KEY, JSON.stringify(list));
}
/** Nhớ mật khẩu của con trên máy này (bật vào không cần mật khẩu). pw undefined + off: bố mẹ tắt hẳn */
export function rememberPassword(slug: string, pw: string | undefined, off = false) {
  setDeviceProfiles(getDeviceProfiles().map((d) => (d.slug === slug ? { ...d, pw, noRemember: off || undefined } : d)));
}
export const toDeviceProfile = (s: Student): DeviceProfile => ({
  id: s.id,
  slug: s.slug,
  displayName: s.displayName,
  grade: s.grade,
  color: s.color,
  loginEmail: s.loginEmail,
});

/* ---------- Gia đình (familyId = uid của phụ huynh tạo đầu tiên) ---------- */
export async function ensureFamily(uid: string) {
  const ref = doc(db, 'families', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) await setDoc(ref, { parents: [uid], createdAt: Date.now(), settings: { aiEnabled: false, aiDailyLimit: 20 } });
  return uid;
}

export async function listStudents(familyId: string): Promise<Student[]> {
  const q = query(collection(db, 'students'), where('familyId', '==', familyId));
  const snap = await getDocs(q);
  const order = SEED_PROFILES.map((p) => p.slug);
  return snap.docs
    .map((d) => d.data() as Student)
    .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
}

export async function getStudent(id: string): Promise<Student | null> {
  const s = await getDoc(doc(db, 'students', id));
  return s.exists() ? (s.data() as Student) : null;
}

/**
 * Tạo tài khoản đăng nhập cho một con (tên đăng nhập nội bộ, không dùng email thật)
 * và tạo hồ sơ học tập. Phụ huynh vẫn đăng nhập trong suốt quá trình.
 */
export async function createStudentAccount(familyId: string, slug: string, password: string): Promise<Student> {
  const seed = SEED_PROFILES.find((p) => p.slug === slug);
  if (!seed) throw new Error('Không có hồ sơ mẫu cho ' + slug);
  const email = loginEmailFor(familyId, slug);
  const a = creatorAuth();
  let uid: string;
  try {
    uid = (await createUserWithEmailAndPassword(a, email, password)).user.uid;
  } catch (e) {
    // Tài khoản đã có (ví dụ tạo lại hồ sơ): đăng nhập bằng mật khẩu cũ để lấy uid
    if ((e as { code?: string }).code === 'auth/email-already-in-use') uid = (await signInWithEmailAndPassword(a, email, password)).user.uid;
    else throw e;
  }
  await signOut(a);
  const s: Student = {
    ...seed,
    id: studentId(familyId, slug),
    familyId,
    authUid: uid,
    loginEmail: email,
    levels: {},
    techStage: 'unplugged',
    xp: 0,
    badges: [],
    createdAt: Date.now(),
  };
  await setDoc(doc(db, 'students', s.id), s);
  return s;
}

/** Kiểm tra mật khẩu của con bằng app phụ (không đăng xuất phụ huynh) */
export async function checkStudentPassword(email: string, pw: string) {
  const a = creatorAuth();
  await signInWithEmailAndPassword(a, email, pw);
  await signOut(a);
}

/**
 * Cấp lại tài khoản cho con (con quên mật khẩu, hoặc tài khoản bị xóa trong Firebase):
 * tạo tài khoản đăng nhập mới với mật khẩu bố mẹ đặt, nối vào hồ sơ học tập cũ (giữ nguyên bài làm, XP).
 * Tài khoản cũ không dùng nữa (bố mẹ có thể xóa trong Firebase console nếu muốn).
 */
export async function reissueStudentAccount(s: Student, password: string): Promise<Student> {
  const base = loginEmailFor(s.familyId, s.slug);
  const email = base.replace('@', '.r' + Date.now().toString(36) + '@');
  const a = creatorAuth();
  const uid = (await createUserWithEmailAndPassword(a, email, password)).user.uid;
  await signOut(a);
  await updateDoc(doc(db, 'students', s.id), { authUid: uid, loginEmail: email });
  const next = { ...s, authUid: uid, loginEmail: email };
  // Máy này: cập nhật tên đăng nhập mới và nhớ mật khẩu để con vào không cần gõ
  setDeviceProfiles(getDeviceProfiles().map((d) => (d.slug === s.slug ? { ...toDeviceProfile(next), pw: password } : d)));
  return next;
}

/** Đổi mật khẩu của con: cần mật khẩu cũ (Firebase không cho đổi hộ khi không có máy chủ quản trị) */
export async function changeStudentPassword(email: string, oldPw: string, newPw: string) {
  const a = creatorAuth();
  const cred = await signInWithEmailAndPassword(a, email, oldPw);
  await updatePassword(cred.user, newPw);
  await signOut(a);
}

export async function updateStudentByParent(id: string, patch: Partial<Student>) {
  await updateDoc(doc(db, 'students', id), patch as Record<string, unknown>);
}

/* ---------- Đánh giá và buổi học ---------- */
export async function saveAssessmentPart(sid: string, part: AssessmentPart) {
  await setDoc(doc(db, 'students', sid, 'assessments', `${part.testId}_${part.partId}`), part);
}

export async function listAssessments(sid: string): Promise<AssessmentPart[]> {
  const snap = await getDocs(collection(db, 'students', sid, 'assessments'));
  return snap.docs.map((d) => d.data() as AssessmentPart).sort((a, b) => a.startedAt - b.startedAt);
}

export async function reviewAssessment(sid: string, part: AssessmentPart, review: NonNullable<AssessmentPart['parentReview']>) {
  await updateDoc(doc(db, 'students', sid, 'assessments', `${part.testId}_${part.partId}`), { parentReview: review });
}

export async function logSession(sid: string, s: SessionLog) {
  await addDoc(collection(db, 'students', sid, 'sessions'), { ...s, serverAt: serverTimestamp() });
  // Con chỉ được cập nhật XP và thời điểm hoạt động của chính mình (xem firestore.rules)
  await updateDoc(doc(db, 'students', sid), { xp: increment(s.xp), lastActiveAt: Date.now() });
}

export async function listSessions(sid: string): Promise<SessionLog[]> {
  const snap = await getDocs(query(collection(db, 'students', sid, 'sessions'), orderBy('at', 'desc')));
  return snap.docs.map((d) => d.data() as SessionLog);
}

/** Đầu tuần (thứ Hai 00:00, giờ máy) */
export function weekStart(t = Date.now()) {
  const d = new Date(t);
  const day = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d.getTime();
}

/** Sao lưu toàn bộ dữ liệu của gia đình thành một file JSON (chỉ phụ huynh) */
export async function exportFamily(familyId: string) {
  const students = await listStudents(familyId);
  const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), familyId, students: [] as unknown[] };
  for (const s of students) {
    (out.students as unknown[]).push({ profile: s, assessments: await listAssessments(s.id), sessions: await listSessions(s.id) });
  }
  return out;
}
