import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc, writeBatch, type Firestore } from 'firebase/firestore';

let env: RulesTestEnvironment;
const FID = 'parentA';
const OTHER = 'parentB';
const TU = `${FID}_tu`;
const HA = `${FID}_ha`;

const student = (slug: string, uid: string) => ({ id: `${FID}_${slug}`, familyId: FID, slug, authUid: uid, xp: 0, badges: [] });
const task = (sid: string, extra: Record<string, unknown> = {}) => ({
  familyId: FID, sid, assignmentId: 'as1', title: 'Bài 1', content: 'Làm trang 12', studentNote: '', status: 'assigned',
  deadline: 1_900_000_000_000, assignDate: '2027-01-04', priority: 'normal', needsReview: true, rev: 1, ...extra,
});
const hist = (by: 'parent' | 'student', action: string) => ({ familyId: FID, by, action, at: 1 });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-minhailab',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
afterAll(async () => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'families', FID), { parents: [FID] });
    await setDoc(doc(db, 'families', OTHER), { parents: [OTHER] });
    await setDoc(doc(db, 'students', TU), student('tu', 'uidTu'));
    await setDoc(doc(db, 'students', HA), student('ha', 'uidHa'));
    await setDoc(doc(db, 'students', TU, 'tasks', 't1'), task(TU));
    await setDoc(doc(db, 'students', TU, 'tasks', 't1', 'history', 'r1'), hist('parent', 'assign'));
    await setDoc(doc(db, 'students', HA, 'tasks', 't1'), task(HA));
    await setDoc(doc(db, 'families', FID, 'subjects', 'toan'), { name: 'Toán', category: 'chinh-khoa', color: '#f00', active: true, students: ['tu'] });
  });
});
const as = (uid: string) => env.authenticatedContext(uid).firestore();

/** Ghi nhiệm vụ kèm dòng lịch sử đúng phiên bản, như ứng dụng làm */
async function writeWithHistory(db: Firestore, sid: string, tid: string, data: Record<string, unknown>, h: Record<string, unknown>, create = false) {
  const b = writeBatch(db);
  const ref = doc(db, 'students', sid, 'tasks', tid);
  if (create) b.set(ref, data);
  else b.update(ref, data);
  b.set(doc(db, 'students', sid, 'tasks', tid, 'history', 'r' + data.rev), h);
  await b.commit();
}

describe('Bố mẹ và nhiệm vụ', () => {
  it('giao bài mới kèm lịch sử', async () => {
    await assertSucceeds(writeWithHistory(as(FID), HA, 't2', task(HA), hist('parent', 'assign'), true));
  });
  it('không giao được nếu thiếu dòng lịch sử', async () => {
    await assertFails(setDoc(doc(as(FID), 'students', HA, 'tasks', 't3'), task(HA)));
  });
  it('không giao được bài ở trạng thái khác "assigned" hoặc sai sid', async () => {
    await assertFails(writeWithHistory(as(FID), HA, 't4', task(HA, { status: 'completed' }), hist('parent', 'assign'), true));
    await assertFails(writeWithHistory(as(FID), HA, 't5', task(TU), hist('parent', 'assign'), true));
  });
  it('sửa deadline kèm lịch sử', async () => {
    await assertSucceeds(writeWithHistory(as(FID), TU, 't1', { deadline: 1_900_000_100_000, rev: 2 }, hist('parent', 'edit')));
  });
  it('sửa mà không tăng phiên bản / không ghi lịch sử bị từ chối', async () => {
    await assertFails(updateDoc(doc(as(FID), 'students', TU, 'tasks', 't1'), { deadline: 5 }));
    await assertFails(updateDoc(doc(as(FID), 'students', TU, 'tasks', 't1'), { deadline: 5, rev: 2 }));
  });
  it('hủy được, không xóa được', async () => {
    await assertSucceeds(writeWithHistory(as(FID), TU, 't1', { status: 'cancelled', rev: 2 }, hist('parent', 'cancel')));
    await assertFails(deleteDoc(doc(as(FID), 'students', TU, 'tasks', 't1')));
  });
  it('gia đình khác không đọc/ghi được', async () => {
    await assertFails(getDoc(doc(as(OTHER), 'students', TU, 'tasks', 't1')));
    await assertFails(writeWithHistory(as(OTHER), TU, 't1', { deadline: 1, rev: 2 }, hist('parent', 'edit')));
  });
  it('không sửa hay xóa được dòng lịch sử', async () => {
    await assertFails(setDoc(doc(as(FID), 'students', TU, 'tasks', 't1', 'history', 'r1'), hist('parent', 'xxx')));
    await assertFails(deleteDoc(doc(as(FID), 'students', TU, 'tasks', 't1', 'history', 'r1')));
  });
  it('quản lý môn học; không xóa môn', async () => {
    await assertSucceeds(setDoc(doc(as(FID), 'families', FID, 'subjects', 'ta'), { name: 'Tiếng Anh', category: 'ngoai-khoa', color: '#00f', active: true, students: ['ha'] }));
    await assertSucceeds(updateDoc(doc(as(FID), 'families', FID, 'subjects', 'toan'), { active: false }));
    await assertFails(setDoc(doc(as(FID), 'families', FID, 'subjects', 'x'), { name: '', category: 'khac', color: '#00f', active: true, students: [] }));
    await assertFails(deleteDoc(doc(as(FID), 'families', FID, 'subjects', 'toan')));
    await assertFails(getDoc(doc(as(OTHER), 'families', FID, 'subjects', 'toan')));
  });
  it('lưu bản nháp lần giao', async () => {
    await assertSucceeds(setDoc(doc(as(FID), 'families', FID, 'assignments', 'a1'), { familyId: FID, status: 'draft', title: 'x' }));
  });
});

describe('Con và nhiệm vụ', () => {
  it('đọc được bài của mình, không đọc được bài của chị em', async () => {
    await assertSucceeds(getDocs(collection(as('uidTu'), 'students', TU, 'tasks')));
    await assertFails(getDocs(collection(as('uidTu'), 'students', HA, 'tasks')));
    await assertFails(getDoc(doc(as('uidHa'), 'students', TU, 'tasks', 't1', 'history', 'r1')));
  });
  it('không đọc được môn học, bản nháp, hộp thư của gia đình', async () => {
    await assertFails(getDocs(collection(as('uidTu'), 'families', FID, 'subjects')));
    await assertFails(getDocs(collection(as('uidTu'), 'families', FID, 'assignments')));
    await assertFails(getDocs(collection(as('uidTu'), 'families', FID, 'inbox')));
  });
  it('bắt đầu rồi nộp bài (chờ bố mẹ kiểm tra)', async () => {
    const db = as('uidTu');
    await assertSucceeds(writeWithHistory(db, TU, 't1', { status: 'in_progress', startedAt: 1, rev: 2 }, hist('student', 'start')));
    await assertSucceeds(writeWithHistory(db, TU, 't1', { status: 'review', submittedAt: 2, studentNote: 'Con làm xong', rev: 3 }, hist('student', 'submit')));
  });
  it('bài không cần kiểm tra thì nộp thành "submitted", không được tự chọn sai', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => updateDoc(doc(ctx.firestore(), 'students', TU, 'tasks', 't1'), { needsReview: false }));
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { status: 'review', rev: 2 }, hist('student', 'submit')));
    await assertSucceeds(writeWithHistory(as('uidTu'), TU, 't1', { status: 'submitted', rev: 2 }, hist('student', 'submit')));
  });
  it('không tự đánh dấu hoàn thành / hủy', async () => {
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { status: 'completed', rev: 2 }, hist('student', 'submit')));
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { status: 'cancelled', rev: 2 }, hist('student', 'submit')));
  });
  it('KHÔNG sửa được deadline, nội dung, ưu tiên', async () => {
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { deadline: 2_000_000_000_000, rev: 2 }, hist('student', 'note')));
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { content: 'bỏ bài', rev: 2 }, hist('student', 'note')));
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { priority: 'low', rev: 2 }, hist('student', 'note')));
  });
  it('không ghi được vào bài của chị em, không tự tạo bài', async () => {
    await assertFails(writeWithHistory(as('uidTu'), HA, 't1', { status: 'in_progress', rev: 2 }, hist('student', 'start')));
    await assertFails(writeWithHistory(as('uidTu'), TU, 'tNew', task(TU), hist('student', 'start'), true));
  });
  it('ghi chú quá dài bị từ chối; lịch sử phải ghi đúng là của con', async () => {
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { studentNote: 'a'.repeat(1001), rev: 2 }, hist('student', 'note')));
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { status: 'in_progress', rev: 2 }, hist('parent', 'start')));
  });
  it('sau khi nộp thì con không đổi được nữa', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => updateDoc(doc(ctx.firestore(), 'students', TU, 'tasks', 't1'), { status: 'review' }));
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { status: 'in_progress', rev: 2 }, hist('student', 'start')));
    await assertFails(writeWithHistory(as('uidTu'), TU, 't1', { studentNote: 'sửa', rev: 2 }, hist('student', 'note')));
  });
});

describe('Lịch thi và ghi chú theo ngày', () => {
  const exam = (sid: string, x: Record<string, unknown> = {}) => ({ familyId: FID, sid, subjectName: 'Toán', kind: 'cuoi-ky', at: 1_900_000_000_000, note: 'Chương 1–3', cancelled: false, ...x });
  const cn = (sid: string, x: Record<string, unknown> = {}) => ({ familyId: FID, sid, date: '2027-01-09', text: 'Học cờ 8h', cancelled: false, ...x });
  it('bố mẹ thêm, sửa, hủy lịch thi và ghi chú; không xóa', async () => {
    await assertSucceeds(setDoc(doc(as(FID), 'students', TU, 'exams', 'e1'), exam(TU)));
    await assertSucceeds(updateDoc(doc(as(FID), 'students', TU, 'exams', 'e1'), { score: '9', cancelled: false }));
    await assertSucceeds(updateDoc(doc(as(FID), 'students', TU, 'exams', 'e1'), { cancelled: true }));
    await assertFails(deleteDoc(doc(as(FID), 'students', TU, 'exams', 'e1')));
    await assertSucceeds(setDoc(doc(as(FID), 'students', TU, 'calnotes', 'n1'), cn(TU)));
    await assertFails(setDoc(doc(as(FID), 'students', TU, 'calnotes', 'n2'), cn(TU, { text: '' })));
    await assertFails(setDoc(doc(as(FID), 'students', TU, 'exams', 'e2'), exam(HA)));
  });
  it('con xem được lịch của mình, không xem được của chị em, không tự sửa', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'students', TU, 'exams', 'e1'), exam(TU));
      await setDoc(doc(ctx.firestore(), 'students', HA, 'calnotes', 'n1'), cn(HA));
    });
    await assertSucceeds(getDocs(collection(as('uidTu'), 'students', TU, 'exams')));
    await assertFails(getDocs(collection(as('uidTu'), 'students', HA, 'calnotes')));
    await assertFails(updateDoc(doc(as('uidTu'), 'students', TU, 'exams', 'e1'), { at: 2_000_000_000_000 }));
    await assertFails(setDoc(doc(as('uidTu'), 'students', TU, 'calnotes', 'x'), cn(TU)));
    await assertFails(getDoc(doc(as(OTHER), 'students', TU, 'exams', 'e1')));
  });
});

describe('Bài làm đính kèm', () => {
  const img = (by: 'student' | 'parent' = 'student', extra: Record<string, unknown> = {}) => ({
    familyId: FID, sid: TU, taskId: 't1', kind: 'image', name: 'bai.jpg', mime: 'image/jpeg', size: 30,
    data: 'data:image/jpeg;base64,AAAA', at: 1, by, ...extra,
  });
  const link = { familyId: FID, sid: TU, taskId: 't1', kind: 'link', name: 'x', mime: 'text/uri-list', size: 20, url: 'https://scratch.mit.edu/projects/1', at: 1, by: 'student' };
  const att = (db: Firestore, sid = TU, id = 'a1') => doc(db, 'students', sid, 'attachments', id);

  it('con gửi ảnh, link cho nhiệm vụ đang làm; bố mẹ và con xem được', async () => {
    await assertSucceeds(setDoc(att(as('uidTu')), img()));
    await assertSucceeds(setDoc(att(as('uidTu'), TU, 'a2'), link));
    await assertSucceeds(getDoc(att(as(FID))));
    await assertSucceeds(getDoc(att(as('uidTu'))));
  });
  it('con khác, gia đình khác không xem, không gửi được', async () => {
    await assertSucceeds(setDoc(att(as('uidTu')), img()));
    await assertFails(getDoc(att(as('uidHa'))));
    await assertFails(getDoc(att(as(OTHER))));
    await assertFails(setDoc(att(as('uidHa'), TU, 'a3'), img()));
  });
  it('sai dữ liệu: link không phải http, ảnh quá lớn, trường lạ, mạo danh bố mẹ', async () => {
    await assertFails(setDoc(att(as('uidTu')), { ...link, url: 'javascript:alert(1)' }));
    await assertFails(setDoc(att(as('uidTu')), img('student', { data: 'data:' + 'A'.repeat(960000) })));
    await assertFails(setDoc(att(as('uidTu')), img('student', { extra: 1 })));
    await assertFails(setDoc(att(as('uidTu')), img('parent')));
  });
  it('nhiệm vụ đã nộp: con không gửi thêm, không bỏ được; không ai sửa', async () => {
    await assertSucceeds(setDoc(att(as('uidTu')), img()));
    await env.withSecurityRulesDisabled(async (ctx) => updateDoc(doc(ctx.firestore(), 'students', TU, 'tasks', 't1'), { status: 'review' }));
    await assertFails(setDoc(att(as('uidTu'), TU, 'a2'), img()));
    await assertFails(deleteDoc(att(as('uidTu'))));
    await assertFails(updateDoc(att(as(FID)), { name: 'khac.jpg' }));
    await assertFails(deleteDoc(att(as(FID))));
  });
  it('con bỏ được ảnh của mình khi còn đang làm', async () => {
    await assertSucceeds(setDoc(att(as('uidTu')), img()));
    await assertSucceeds(deleteDoc(att(as('uidTu'))));
  });
});
