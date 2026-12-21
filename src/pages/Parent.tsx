import { TechPanel } from '../components/TechParent';
import { collection, getDocs } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar, TopBar } from '../components/Brand';
import { LEVEL_NAMES, MATH_GROUPS, type GroupId } from '../content/types';
import { UMS_WEEKS } from '../content/ums';
import { emailLogin, logout, parentGoogleLogin, useAuth } from '../lib/auth';
import {
  createStudentAccount,
  ensureFamily,
  exportFamily,
  getDeviceProfiles,
  getStudent,
  listAssessments,
  listSessions,
  listStudents,
  rememberPassword,
  checkStudentPassword,
  reissueStudentAccount,
  reviewAssessment,
  setDeviceProfiles,
  toDeviceProfile,
  updateStudentByParent,
  weekStart,
} from '../lib/data';
import { db, USE_EMULATOR } from '../lib/firebase';
import { SEED_PROFILES, reasonLabel, type AssessmentPart, type SessionLog, type Student } from '../lib/model';
import { TESTS, findQuestion, suggestLevels } from '../lib/placement';
import { kindLabel, type Exam } from '../lib/calendar';
import { fmtVn } from '../lib/tasks';
import { RoadmapPanel, RoadmapResults, ScratchResults } from '../components/RoadmapParent';

/** Ô đăng nhập email cho tài khoản kiểm thử: chỉ hiện khi địa chỉ có ?test=1 */
const TEST_LOGIN = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test');

function ParentLogin() {
  const [err, setErr] = useState('');
  const [em, setEm] = useState('');
  const [pw, setPw] = useState('');
  return (
    <div className="card" style={{ maxWidth: 460, margin: '32px auto' }}>
      <h2>Khu vực của bố mẹ</h2>
      <p className="muted small">Đăng nhập bằng tài khoản Google của bố hoặc mẹ. Các con không vào được khu này.</p>
      <button className="btn" style={{ width: '100%' }} onClick={() => parentGoogleLogin().catch((e) => setErr(e.code || String(e)))}>
        Đăng nhập bằng Google
      </button>
      {(USE_EMULATOR || TEST_LOGIN) && (
        <form
          className="stack"
          style={{ marginTop: 16 }}
          onSubmit={(e) => {
            e.preventDefault();
            emailLogin(em, pw).catch((x) => setErr(x.code));
          }}
        >
          <div className="tiny">Đăng nhập bằng email, chỉ dùng cho kiểm thử</div>
          <input type="email" placeholder="email" value={em} onChange={(e) => setEm(e.target.value)} />
          <input type="password" placeholder="mật khẩu" value={pw} onChange={(e) => setPw(e.target.value)} />
          <button className="btn ghost">Đăng nhập thử</button>
        </form>
      )}
      {err && <p className="err">Chưa đăng nhập được ({err}).</p>}
    </div>
  );
}

export function ParentGate({ children }: { children: (familyId: string) => React.ReactNode }) {
  const { user, role, ready } = useAuth();
  const [fid, setFid] = useState<string | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (user && role === 'parent') ensureFamily(user.uid).then(setFid).catch((e) => setErr(e.code || String(e)));
    else setFid(null);
  }, [user, role]);
  return (
    <>
      <TopBar
        right={
          user && role === 'parent' ? (
            <div className="row">
              <span className="chip">{user.displayName || user.email}</span>
              <button className="btn ghost sm" onClick={() => logout()}>
                Đăng xuất
              </button>
            </div>
          ) : null
        }
      />
      <main className="wrap">
        {!ready ? null : !user || role !== 'parent' ? (
          <>
            {role === 'student' && <p className="note">Máy đang đăng nhập hồ sơ của con. Bố mẹ đăng nhập sẽ thoát hồ sơ của con.</p>}
            <ParentLogin />
          </>
        ) : err ? (
          <p className="err">Không mở được dữ liệu gia đình ({err}).</p>
        ) : !fid ? (
          <p className="muted">Đang mở…</p>
        ) : (
          children(fid)
        )}
      </main>
    </>
  );
}

/* ---------------- Tổng quan ---------------- */
export function ParentHome() {
  return <ParentGate>{(fid) => <Dashboard fid={fid} />}</ParentGate>;
}

function Dashboard({ fid }: { fid: string }) {
  const [students, setStudents] = useState<Student[] | null>(null);
  const [sessions, setSessions] = useState<Record<string, SessionLog[]>>({});
  const [assess, setAssess] = useState<Record<string, AssessmentPart[]>>({});
  const [nextExam, setNextExam] = useState<Record<string, Exam | undefined>>({});
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const list = await listStudents(fid);
    setStudents(list);
    // Tải song song cho cả ba con để trang mở nhanh
    const rows = await Promise.all(
      list.map(async (s) => {
        const [ss, aa, snap] = await Promise.all([
          listSessions(s.id),
          listAssessments(s.id),
          getDocs(collection(db, 'students', s.id, 'exams')).catch(() => null),
        ]);
        const ex = snap?.docs
          .map((d) => ({ ...(d.data() as Exam), id: d.id }))
          .filter((e) => !e.cancelled && e.at > Date.now())
          .sort((a, b) => a.at - b.at)[0];
        return [s.id, ss, aa, ex] as const;
      }),
    );
    setSessions(Object.fromEntries(rows.map((r) => [r[0], r[1]])));
    setAssess(Object.fromEntries(rows.map((r) => [r[0], r[2]])));
    setNextExam(Object.fromEntries(rows.map((r) => [r[0], r[3]])));
  }, [fid]);
  useEffect(() => {
    load().catch((e) => setMsg('Lỗi tải dữ liệu: ' + (e.code || e)));
  }, [load]);

  const missing = SEED_PROFILES.filter((p) => !students?.some((s) => s.slug === p.slug));
  const deviceOk = students && students.length > 0 && getDeviceProfiles().length === students.length;
  const ws = weekStart();

  const backup = async () => {
    const data = await exportFamily(fid);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    a.download = `mathailab-sao-luu-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <>
      <section className="hero">
        <h1>Parent Dashboard</h1>
        <p className="muted">Mỗi con được nhìn theo tiến bộ của chính mình. Trang này không xếp hạng các con với nhau.</p>
        <Link className="btn" to="/parent/center" style={{ marginTop: 8 }}>
          Mở Parent Control Center: giao và theo dõi nhiệm vụ
        </Link>
      </section>
      {msg && <p className="err">{msg}</p>}

      {students && (
        <div className="grid g3">
          {students.map((s) => {
            const wk = (sessions[s.id] ?? []).filter((x) => x.at >= ws);
            const test = TESTS[s.placementForm];
            const done = new Set((assess[s.id] ?? []).filter((a) => a.testId === test.id).map((a) => a.partId));
            return (
              <Link key={s.id} to={'/parent/s/' + s.id} className="card click stack">
                <div className="profile">
                  <Avatar name={s.displayName} color={s.color} size={52} />
                  <div>
                    <div className="name">{s.displayName.toUpperCase()}</div>
                    <div className="grade">GRADE {s.grade}</div>
                  </div>
                </div>
                <div>
                  <div className="small">
                    Tuần này: <b>{wk.length}</b>/{s.learningGoals.weeklySessions} buổi
                  </div>
                  <div className="bar">
                    <i style={{ width: `${Math.min(100, (wk.length / s.learningGoals.weeklySessions) * 100)}%` }} />
                  </div>
                </div>
                <div className="small">
                  Bài khám phá xuất phát: <b>{done.size}</b>/{test.parts.length} phần
                </div>
                {nextExam[s.id] && (
                  <div className="small">
                    📝 Sắp thi: <b>{kindLabel(nextExam[s.id]!.kind)} {nextExam[s.id]!.subjectName}</b> · {fmtVn(nextExam[s.id]!.at)}
                  </div>
                )}
                <div className="tiny">
                  {s.lastActiveAt ? 'Học gần nhất: ' + new Date(s.lastActiveAt).toLocaleString('vi-VN') : 'Chưa có buổi học nào'}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {students && students.length > 0 && <RoadmapPanel students={students} onChange={() => load().catch(() => {})} />}
      {students && students.length > 0 && <TechPanel students={students} onChange={() => load().catch(() => {})} />}

      {students && missing.length > 0 && (
        <section className="section">
          <h2>Tạo tài khoản cho các con</h2>
          <p className="muted small">
            Mỗi con một tài khoản riêng nên các con không xem được dữ liệu của nhau. Không cần email hay thông tin cá nhân của con. Mật khẩu ít nhất 6 ký tự; bố mẹ ghi lại để nhớ.
          </p>
          <div className="grid g3">
            {missing.map((p) => (
              <CreateAccount key={p.slug} fid={fid} slug={p.slug} name={p.displayName} color={p.color} onDone={load} />
            ))}
          </div>
        </section>
      )}

      {students && students.length > 0 && (
        <section className="section">
          <h2>Máy này và sao lưu</h2>
          <div className="grid g2">
            <div className="card stack">
              <h3>Thiết lập máy này</h3>
              <p className="small muted">Lưu ba hồ sơ lên máy để trang chủ hiện thẻ của các con. Làm một lần trên mỗi máy tính, tablet hoặc điện thoại các con dùng.</p>
              <button
                className="btn soft"
                onClick={() => {
                  const old = getDeviceProfiles();
                  setDeviceProfiles(students.map((s) => ({ ...toDeviceProfile(s), pw: old.find((o) => o.slug === s.slug)?.pw })));
                  setMsg('');
                  load();
                }}
              >
                {deviceOk ? 'Đã thiết lập, cập nhật lại' : 'Thiết lập máy này'}
              </button>
            </div>
            {deviceOk && <QuickEntry students={students} onDone={() => (setMsg(''), load())} />}
          </div>
          <div className="grid g2" style={{ marginTop: 16 }}>
            <Reissue students={students} onDone={() => (setMsg(''), load())} />
            <div className="card stack">
              <h3>Sao lưu dữ liệu</h3>
              <p className="small muted">Tải toàn bộ hồ sơ, bài đánh giá và buổi học của cả ba con về máy (file JSON).</p>
              <button className="btn ghost" onClick={backup}>
                Tải file sao lưu
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/** Cho con vào không cần gõ mật khẩu trên máy này: máy nhớ mật khẩu của từng con */
function QuickEntry({ students, onDone }: { students: Student[]; onDone: () => void }) {
  const dev = getDeviceProfiles();
  const [pws, setPws] = useState<Record<string, string>>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="card stack">
      <h3>Vào không cần mật khẩu trên máy này</h3>
      <p className="small muted">
        Đang bật sẵn: con gõ đúng mật khẩu một lần trên máy này, từ lần sau chỉ cần bấm vào thẻ của mình là vào. Bố mẹ cũng có thể nhập mật khẩu của con ở đây để bật ngay. Lưu ý: trên máy dùng chung, ai bấm thẻ nào cũng vào được hồ sơ đó.
      </p>
      {students.map((s) => {
        const on = !!dev.find((d) => d.slug === s.slug)?.pw;
        return (
          <div key={s.slug} className="row">
            <b style={{ minWidth: 90 }}>{s.displayName}</b>
            {on ? (
              <>
                <span className="badge good">Đang bật</span>
                <button className="btn ghost sm" onClick={() => (rememberPassword(s.slug, undefined, true), onDone())}>
                  Tắt
                </button>
              </>
            ) : (
              <input type="text" placeholder="mật khẩu của con" value={pws[s.slug] ?? ''} onChange={(e) => setPws({ ...pws, [s.slug]: e.target.value })} style={{ flex: 1, minWidth: 140 }} autoComplete="off" />
            )}
          </div>
        );
      })}
      {err && <div className="err">{err}</div>}
      <button
        className="btn sm"
        disabled={busy || !Object.values(pws).some((x) => x.length >= 6)}
        onClick={async () => {
          setBusy(true);
          setErr('');
          for (const [slug, pw] of Object.entries(pws)) {
            if (pw.length < 6) continue;
            const s = students.find((x) => x.slug === slug)!;
            try {
              await checkStudentPassword(s.loginEmail, pw);
              rememberPassword(slug, pw);
            } catch {
              setErr(`Mật khẩu của ${s.displayName} chưa đúng.`);
            }
          }
          setPws({});
          setBusy(false);
          onDone();
        }}
      >
        Lưu
      </button>
    </div>
  );
}

/** Cấp lại tài khoản khi con quên mật khẩu hoặc tài khoản bị xóa: hồ sơ học tập giữ nguyên */
function Reissue({ students, onDone }: { students: Student[]; onDone: () => void }) {
  const [slug, setSlug] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const s = students.find((x) => x.slug === slug);
  return (
    <div className="card stack" data-testid="reissue">
      <h3>Con quên mật khẩu? Cấp lại tài khoản</h3>
      <p className="small muted">
        Bố mẹ đặt mật khẩu mới, app tạo tài khoản đăng nhập mới và nối vào hồ sơ cũ: bài làm, XP, nhiệm vụ của con vẫn giữ nguyên. Máy này nhớ luôn mật khẩu mới nên con vào không cần gõ. Máy khác: bố mẹ bấm “Đã thiết lập, cập nhật lại” rồi nhập mật khẩu mới ở ô “Vào không cần mật khẩu”.
      </p>
      <div className="row">
        <select value={slug} onChange={(e) => (setSlug(e.target.value), setMsg(''))} aria-label="Chọn con">
          <option value="">Chọn con…</option>
          {students.map((x) => (
            <option key={x.slug} value={x.slug}>
              {x.displayName}
            </option>
          ))}
        </select>
        <input type="text" placeholder="Mật khẩu mới (≥ 6 ký tự)" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" style={{ flex: 1, minWidth: 140 }} />
      </div>
      <button
        className="btn sm"
        disabled={busy || !s || pw.length < 6}
        onClick={async () => {
          if (!s) return;
          setBusy(true);
          setMsg('');
          try {
            await reissueStudentAccount(s, pw);
            setMsg(`Đã cấp lại tài khoản cho ${s.displayName}. Bố mẹ ghi lại mật khẩu mới nhé.`);
            setPw('');
            onDone();
          } catch (x) {
            const code = (x as { code?: string }).code || String(x);
            setMsg('Chưa cấp lại được (' + code + ').' + (code.includes('permission') ? ' Bố mẹ cần dán quy tắc bảo mật mới vào Firebase rồi thử lại.' : ''));
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? 'Đang cấp lại…' : 'Cấp lại tài khoản'}
      </button>
      {msg && <p className="small">{msg}</p>}
    </div>
  );
}

function CreateAccount({ fid, slug, name, color, onDone }: { fid: string; slug: string; name: string; color: string; onDone: () => void }) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <form
      className="card stack"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr('');
        try {
          await createStudentAccount(fid, slug, pw);
          onDone();
        } catch (x) {
          setErr((x as { code?: string }).code || String(x));
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="profile">
        <Avatar name={name} color={color} size={44} />
        <b>{name}</b>
      </div>
      <input type="text" placeholder="Mật khẩu cho con (≥ 6 ký tự)" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" />
      {err && <div className="err">{err === 'auth/email-already-in-use' ? 'Tài khoản đã có, nhập đúng mật khẩu cũ.' : err}</div>}
      <button className="btn" disabled={busy || pw.length < 6}>
        {busy ? 'Đang tạo…' : 'Tạo tài khoản'}
      </button>
    </form>
  );
}

/* ---------------- Hồ sơ từng con ---------------- */
export function ParentStudent() {
  return <ParentGate>{() => <StudentDetail />}</ParentGate>;
}

function StudentDetail() {
  const { sid = '' } = useParams();
  const nav = useNavigate();
  const [s, setS] = useState<Student | null>(null);
  const [assess, setAssess] = useState<AssessmentPart[]>([]);
  const [sessions, setSessions] = useState<SessionLog[]>([]);
  const [ums, setUms] = useState<Array<{ id: string; correct: number; total: number; at: number }>>([]);
  const [goal, setGoal] = useState(0);
  const [saved, setSaved] = useState('');
  const load = useCallback(async () => {
    const st = await getStudent(sid);
    setS(st);
    if (st) setGoal(st.learningGoals.weeklySessions);
    setAssess(await listAssessments(sid));
    setSessions(await listSessions(sid));
    const u = await getDocs(collection(db, 'students', sid, 'ums'));
    setUms(u.docs.map((d) => ({ id: d.id, ...(d.data() as { correct: number; total: number; at: number }) })));
  }, [sid]);
  useEffect(() => {
    load();
  }, [load]);
  if (!s) return <p className="muted">Đang mở hồ sơ…</p>;

  const test = TESTS[s.placementForm];
  const parts = assess.filter((a) => a.testId === test.id);
  const sugg = suggestLevels(parts);
  const flash = (m: string) => (setSaved(m), setTimeout(() => setSaved(''), 2500));

  return (
    <>
      <section className="hero">
        <button className="btn ghost sm" onClick={() => nav('/parent')}>
          ← Tổng quan
        </button>
        <div className="profile" style={{ marginTop: 14 }}>
          <Avatar name={s.displayName} color={s.color} size={64} />
          <div>
            <h1 style={{ marginBottom: 0 }}>{s.displayName}</h1>
            <div className="grade tiny">GRADE {s.grade} · {s.xp} XP</div>
          </div>
        </div>
      </section>
      {saved && <p className="note">{saved}</p>}

      <RoadmapResults s={s} onChange={() => load()} />
      <ScratchResults s={s} />

      <div className="grid g2 section">
        <div className="card">
          <h3>Hồ sơ năng lực</h3>
          <p className="small"><b>Thế mạnh:</b> {s.learningProfile.strengths.join('; ')}</p>
          <p className="small"><b>Cần phát triển:</b> {s.learningProfile.developmentAreas.join('; ')}</p>
          <p className="small"><b>Phương pháp:</b> {s.learningProfile.methods.join('; ')}</p>
          <p className="small"><b>Phong cách MING AI Guide:</b> {s.learningProfile.aiGuideStyle}</p>
        </div>
        <div className="card stack">
          <h3>Mục tiêu tuần và chặng lập trình</h3>
          <div className="row">
            <label style={{ margin: 0 }}>Số buổi/tuần</label>
            <input type="number" min={1} max={7} value={goal} onChange={(e) => setGoal(Number(e.target.value))} style={{ width: 90 }} />
            <button className="btn sm" onClick={() => updateStudentByParent(s.id, { learningGoals: { ...s.learningGoals, weeklySessions: goal } }).then(() => (flash('Đã lưu mục tiêu tuần.'), load()))}>
              Lưu
            </button>
          </div>
          <div className="row">
            <label style={{ margin: 0 }}>Chặng lập trình</label>
            <select value={s.techStage} onChange={(e) => updateStudentByParent(s.id, { techStage: e.target.value as Student['techStage'] }).then(() => (flash('Đã đổi chặng lập trình.'), load()))} style={{ width: 'auto' }}>
              <option value="unplugged">Thuật toán không cần máy</option>
              <option value="scratch">Scratch</option>
              <option value="python">Python</option>
            </select>
          </div>
          <p className="tiny">Chỉ chuyển chặng khi con đã vững chặng trước.</p>
        </div>
      </div>

      <section className="section">
        <h2>Cấp độ Toán theo 7 nhóm</h2>
        <div className="card">
          <table className="t">
            <thead>
              <tr>
                <th>Nhóm</th>
                <th>Cấp hiện tại</th>
                <th>Gợi ý từ bài khám phá</th>
              </tr>
            </thead>
            <tbody>
              {MATH_GROUPS.map((g) => {
                const cur = s.levels[g.id as GroupId];
                const sg = sugg[g.id as GroupId];
                return (
                  <tr key={g.id}>
                    <td>{g.name}</td>
                    <td>{cur ? `${cur} · ${LEVEL_NAMES[cur]}` : <span className="tiny">chưa đặt</span>}</td>
                    <td>{sg ? `${sg} · ${LEVEL_NAMES[sg]}` : <span className="tiny">chưa có dữ liệu</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn sm" disabled={Object.keys(sugg).length === 0} onClick={() => updateStudentByParent(s.id, { levels: { ...s.levels, ...sugg } }).then(() => (flash('Đã áp dụng cấp độ gợi ý.'), load()))}>
              Áp dụng cấp gợi ý
            </button>
            <span className="tiny">Gợi ý = cấp cao nhất con làm đúng trong nhóm. Bố mẹ có thể chỉnh lại sau khi trò chuyện với con.</span>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Bài khám phá xuất phát</h2>
        {parts.length === 0 && <p className="muted">Con chưa làm phần nào.</p>}
        {parts.map((p) => (
          <PartReview key={p.partId} sid={s.id} part={p} title={test.parts.find((x) => x.id === p.partId)?.title ?? p.partId} onSaved={load} />
        ))}
      </section>

      {s.slug === 'chau' && (
        <section className="section">
          <h2>UMS – kết quả các buổi</h2>
          <div className="card">
            {ums.length === 0 ? (
              <p className="muted small">Chưa có buổi UMS nào làm trên MING LAB.</p>
            ) : (
              <table className="t">
                <tbody>
                  {ums.map((u) => {
                    const [w, ss] = u.id.split('_');
                    const sess = UMS_WEEKS.find((x) => x.id === w)?.sessions.find((x) => x.id === ss);
                    return (
                      <tr key={u.id}>
                        <td>{sess?.title ?? u.id}</td>
                        <td>
                          {u.correct}/{u.total}
                        </td>
                        <td className="tiny">{new Date(u.at).toLocaleString('vi-VN')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      <section className="section">
        <h2>Nhật ký buổi học</h2>
        <div className="card">
          {sessions.length === 0 ? (
            <p className="muted small">Chưa có buổi học nào.</p>
          ) : (
            <table className="t">
              <tbody>
                {sessions.map((x, i) => (
                  <tr key={i}>
                    <td className="tiny">{new Date(x.at).toLocaleString('vi-VN')}</td>
                    <td>{x.title}</td>
                    <td>{x.minutes} phút</td>
                    <td>+{x.xp} XP</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <p className="tiny" style={{ marginTop: 8 }}>Báo cáo tuần 7 câu hỏi sẽ có từ tuần 2, khi đã có bài học hằng ngày.</p>
      </section>
    </>
  );
}

function PartReview({ sid, part, title, onSaved }: { sid: string; part: AssessmentPart; title: string; onSaved: () => void }) {
  const [notes, setNotes] = useState(part.parentReview?.notes ?? '');
  const right = part.answers.filter((a) => a.correct === true).length;
  const graded = part.answers.filter((a) => a.correct !== null).length;
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>{title}</h3>
        <span className="tiny">
          {new Date(part.finishedAt).toLocaleString('vi-VN')} · {Math.round((part.finishedAt - part.startedAt) / 60000)} phút · đúng {right}/{graded}
        </span>
      </div>
      <table className="t" style={{ marginTop: 10 }}>
        <thead>
          <tr>
            <th>Câu</th>
            <th>Con trả lời</th>
            <th>Kết quả</th>
          </tr>
        </thead>
        <tbody>
          {part.answers.map((a) => {
            const q = findQuestion(a.qid);
            return (
              <tr key={a.qid}>
                <td style={{ maxWidth: 380 }}>
                  <div className="tiny">
                    Nhóm {a.group} · cấp {a.level}
                  </div>
                  <div className="small" style={{ whiteSpace: 'pre-line' }}>{q?.prompt}</div>
                  {q && <div className="tiny">Lời giải: {q.explain}</div>}
                </td>
                <td className="small" style={{ whiteSpace: 'pre-line' }}>
                  {a.skipped ? <i className="tiny">chưa làm</i> : a.given}
                  {a.reason && <div className="tiny">Lý do con chọn: {reasonLabel(a.reason)}</div>}
                </td>
                <td>{a.correct === true ? <span className="badge good">Đúng</span> : a.correct === false ? <span className="badge bad">Chưa đúng</span> : <span className="badge">Bố mẹ đọc</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {part.stoppedGroups.length > 0 && <p className="tiny" style={{ marginTop: 8 }}>Dừng sớm ở nhóm: {part.stoppedGroups.join(', ')} (sai 2 câu liên tiếp).</p>}
      <div className="stack" style={{ marginTop: 10 }}>
        <label>Ghi chú của bố mẹ (con chưa hiểu đề, cách nghĩ khác, mệt…)</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} style={{ minHeight: 80 }} />
        <button className="btn sm ghost" onClick={() => reviewAssessment(sid, part, { at: Date.now(), notes }).then(onSaved)}>
          Lưu ghi chú
        </button>
      </div>
    </div>
  );
}
