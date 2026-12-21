import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where, deleteDoc } from 'firebase/firestore';

let env: RulesTestEnvironment;
const FID = 'parentA';
const OTHER = 'parentB';

const student = (slug: string, uid: string, fid = FID) => ({
  id: `${fid}_${slug}`, familyId: fid, slug, displayName: slug, grade: 2, authUid: uid, loginEmail: `${slug}@x.example`,
  color: '#000', learningProfile: {}, learningGoals: { weeklySessions: 4 }, levels: {}, techStage: 'unplugged',
  placementForm: 'x', xp: 0, badges: [], createdAt: 1,
});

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
    await setDoc(doc(db, 'students', `${FID}_tu`), student('tu', 'uidTu'));
    await setDoc(doc(db, 'students', `${FID}_ha`), student('ha', 'uidHa'));
    await setDoc(doc(db, 'students', `${FID}_chau`), student('chau', 'uidChau'));
    await setDoc(doc(db, 'students', `${FID}_ha`, 'assessments', 'a1'), { answers: [] });
  });
});

const as = (uid: string) => env.authenticatedContext(uid).firestore();

describe('Phụ huynh', () => {
  it('đọc được gia đình của mình kể cả khi chưa tạo', async () => {
    await assertSucceeds(getDoc(doc(as('brandNew'), 'families', 'brandNew')));
  });
  it('tạo được gia đình của chính mình, không tạo hộ người khác', async () => {
    await assertSucceeds(setDoc(doc(as('newParent'), 'families', 'newParent'), { parents: ['newParent'] }));
    await assertFails(setDoc(doc(as('newParent'), 'families', 'someoneElse'), { parents: ['newParent'] }));
  });
  it('đọc được danh sách con trong gia đình mình', async () => {
    await assertSucceeds(getDocs(query(collection(as(FID), 'students'), where('familyId', '==', FID))));
  });
  it('không đọc được con của gia đình khác', async () => {
    await assertFails(getDoc(doc(as(OTHER), 'students', `${FID}_tu`)));
    await assertFails(getDocs(query(collection(as(OTHER), 'students'), where('familyId', '==', FID))));
    await assertFails(getDoc(doc(as(OTHER), 'students', `${FID}_ha`, 'assessments', 'a1')));
  });
  it('đặt được cấp độ cho con, không đổi được chủ tài khoản', async () => {
    await assertSucceeds(updateDoc(doc(as(FID), 'students', `${FID}_tu`), { levels: { 1: 3 } }));
    await assertFails(updateDoc(doc(as(FID), 'students', `${FID}_tu`), { authUid: 'hacker' }));
  });
  it('cấp lại tài khoản cho con: đổi authUid kèm tên đăng nhập nội bộ mới của đúng con', async () => {
    const ref = (db: ReturnType<typeof as>) => doc(db, 'students', `${FID}_tu`);
    await assertFails(updateDoc(ref(as(FID)), { authUid: 'uidTu2', loginEmail: 'ha.abc.r1@students.minhailab.example' }));
    await assertFails(updateDoc(ref(as(FID)), { authUid: 'uidTu2', loginEmail: 'tu.abc.r1@gmail.com' }));
    await assertFails(updateDoc(ref(as(OTHER)), { authUid: 'uidTu2', loginEmail: 'tu.abc.r1@students.minhailab.example' }));
    await assertFails(updateDoc(ref(as('uidTu')), { authUid: 'uidTu2', loginEmail: 'tu.abc.r1@students.minhailab.example' }));
    await assertSucceeds(updateDoc(ref(as(FID)), { authUid: 'uidTu2', loginEmail: 'tu.parenta.r1x@students.minhailab.example' }));
    await assertSucceeds(getDoc(ref(as('uidTu2'))));
    await assertFails(getDoc(ref(as('uidTu'))));
  });
  it('tạo hồ sơ con chỉ trong gia đình mình', async () => {
    await assertSucceeds(setDoc(doc(as(FID), 'students', `${FID}_new`), student('new', 'uidNew')));
    await assertFails(setDoc(doc(as(OTHER), 'students', `${FID}_x`), student('x', 'uidX')));
  });
  it('không xóa được hồ sơ', async () => {
    await assertFails(deleteDoc(doc(as(FID), 'students', `${FID}_tu`)));
  });
});

describe('Học sinh', () => {
  it('đọc được hồ sơ của chính mình', async () => {
    await assertSucceeds(getDoc(doc(as('uidTu'), 'students', `${FID}_tu`)));
  });
  it('KHÔNG đọc được hồ sơ và bài làm của chị em', async () => {
    await assertFails(getDoc(doc(as('uidTu'), 'students', `${FID}_ha`)));
    await assertFails(getDoc(doc(as('uidChau'), 'students', `${FID}_ha`, 'assessments', 'a1')));
    await assertFails(getDocs(query(collection(as('uidTu'), 'students'), where('familyId', '==', FID))));
    await assertFails(getDoc(doc(as('uidTu'), 'families', FID)));
  });
  it('ghi được bài làm của mình, không ghi được vào hồ sơ chị em', async () => {
    await assertSucceeds(setDoc(doc(as('uidTu'), 'students', `${FID}_tu`, 'assessments', 'p1'), { answers: [] }));
    await assertSucceeds(setDoc(doc(as('uidTu'), 'students', `${FID}_tu`, 'sessions', 's1'), { at: 1 }));
    await assertFails(setDoc(doc(as('uidTu'), 'students', `${FID}_ha`, 'assessments', 'p1'), { answers: [] }));
  });
  it('chỉ cập nhật được XP (tăng hợp lý), huy hiệu, lần học gần nhất', async () => {
    await assertSucceeds(updateDoc(doc(as('uidTu'), 'students', `${FID}_tu`), { xp: 30, lastActiveAt: 5, badges: ['first-step'] }));
    await assertFails(updateDoc(doc(as('uidTu'), 'students', `${FID}_tu`), { levels: { 1: 5 } }));
    await assertFails(updateDoc(doc(as('uidTu'), 'students', `${FID}_tu`), { xp: 5000 }));
    await assertFails(updateDoc(doc(as('uidTu'), 'students', `${FID}_ha`), { xp: 1 }));
  });
  it('không xóa được bài làm', async () => {
    await assertFails(deleteDoc(doc(as('uidHa'), 'students', `${FID}_ha`, 'assessments', 'a1')));
  });
});

describe('Lộ trình Toán', () => {
  const rm = { kind: 'roadmap', lessonId: 'tu-w2-1', week: 2, title: 't', attempt: 0, startedAt: 1, finishedAt: 2, correct: 1, total: 2, answers: [], openAnswer: '' };
  it('bố mẹ mở tuần cho con; con không tự mở tuần', async () => {
    await assertSucceeds(updateDoc(doc(as(FID), 'students', `${FID}_tu`), { roadmapWeek: 3 }));
    await assertFails(updateDoc(doc(as('uidTu'), 'students', `${FID}_tu`), { roadmapWeek: 4 }));
  });
  it('con lưu và đọc bài làm lộ trình của mình, không đọc/ghi được của chị em', async () => {
    await assertSucceeds(setDoc(doc(as('uidTu'), 'students', `${FID}_tu`, 'progress', 'rm_tu-w2-1_0'), rm));
    await assertSucceeds(getDocs(collection(as('uidTu'), 'students', `${FID}_tu`, 'progress')));
    await assertFails(getDocs(collection(as('uidHa'), 'students', `${FID}_tu`, 'progress')));
    await assertFails(setDoc(doc(as('uidHa'), 'students', `${FID}_tu`, 'progress', 'rm_x_0'), rm));
    await assertSucceeds(getDocs(collection(as(FID), 'students', `${FID}_tu`, 'progress')));
    await assertFails(getDocs(collection(as(OTHER), 'students', `${FID}_tu`, 'progress')));
  });
});

describe('Tài khoản chỉ đọc (tổng kết hằng tháng)', () => {
  const READER = 'readerBot';
  const withReader = () => env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'families', FID), { parents: [FID], readers: [READER] });
    await setDoc(doc(ctx.firestore(), 'families', FID, 'subjects', 's1'), { name: 'Toán' });
    await setDoc(doc(ctx.firestore(), 'students', `${FID}_tu`, 'tasks', 't1', 'history', 'r1'), { by: 'parent' });
  });
  it('bố mẹ thêm/gỡ được tài khoản đọc', async () => {
    await assertSucceeds(updateDoc(doc(as(FID), 'families', FID), { readers: [READER] }));
    await assertSucceeds(updateDoc(doc(as(FID), 'families', FID), { readers: [] }));
  });
  it('chưa được thêm thì không đọc được gì', async () => {
    await assertFails(getDoc(doc(as(READER), 'students', `${FID}_tu`)));
    await assertFails(getDocs(collection(as(READER), 'families', FID, 'subjects')));
  });
  it('được thêm: đọc hồ sơ, bài làm, môn học, lần giao của gia đình đó', async () => {
    await withReader();
    const r = as(READER);
    await assertSucceeds(getDoc(doc(r, 'families', FID)));
    await assertSucceeds(getDocs(query(collection(r, 'students'), where('familyId', '==', FID))));
    await assertSucceeds(getDocs(collection(r, 'students', `${FID}_ha`, 'assessments')));
    await assertSucceeds(getDocs(collection(r, 'students', `${FID}_tu`, 'progress')));
    await assertSucceeds(getDocs(collection(r, 'students', `${FID}_tu`, 'tasks', 't1', 'history')));
    await assertSucceeds(getDocs(collection(r, 'families', FID, 'subjects')));
    await assertSucceeds(getDocs(collection(r, 'families', FID, 'assignments')));
  });
  it('không ghi, không xóa được gì; không đọc được gia đình khác, hộp thư, nhật ký', async () => {
    await withReader();
    const r = as(READER);
    await assertFails(updateDoc(doc(r, 'students', `${FID}_tu`), { xp: 1 }));
    await assertFails(setDoc(doc(r, 'students', `${FID}_tu`, 'progress', 'x'), { a: 1 }));
    await assertFails(deleteDoc(doc(r, 'students', `${FID}_ha`, 'assessments', 'a1')));
    await assertFails(setDoc(doc(r, 'families', FID, 'subjects', 's2'), { name: 'x', category: 'minglab', color: '#000', active: true, students: [] }));
    await assertFails(updateDoc(doc(r, 'families', FID), { readers: [READER, 'x'] }));
    await assertFails(getDocs(collection(r, 'families', FID, 'audit')));
    await assertFails(getDoc(doc(r, 'families', OTHER)));
  });
});

describe('Chưa đăng nhập', () => {
  it('không đọc được gì', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, 'students', `${FID}_tu`)));
    await assertFails(getDoc(doc(db, 'families', FID)));
  });
});
