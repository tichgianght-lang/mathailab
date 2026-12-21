import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar, ModuleIcon, TopBar } from '../components/Brand';
import { LEVEL_NAMES, MATH_GROUPS, type GroupId } from '../content/types';
import { UMS_INFO, UMS_SUBJECTS, UMS_WEEKS } from '../content/ums';
import { logout } from '../lib/auth';
import { listAssessments, listSessions, weekStart } from '../lib/data';
import type { AssessmentPart, SessionLog, Student } from '../lib/model';
import { TESTS } from '../lib/placement';
import { useStudent } from '../lib/useStudent';
import { KidCalendar, MyDaily, useKidData } from './MyDaily';
import { RoadmapCard } from './Roadmap';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

export function StudentShell({ children, back }: { children: (s: Student) => React.ReactNode; back?: boolean }) {
  const { student, error } = useStudent();
  const nav = useNavigate();
  return (
    <>
      <TopBar
        right={
          <div className="row">
            {student && (
              <span className="chip">
                <b>{student.xp}</b> XP
              </span>
            )}
            {back && (
              <Link className="btn ghost sm" to="/s">
                Về trang của con
              </Link>
            )}
            <button className="btn ghost sm" onClick={() => logout().then(() => nav('/'))}>
              Đăng xuất
            </button>
          </div>
        }
      />
      <main className="wrap">
        {error && <div className="err">Không tải được hồ sơ ({error}).</div>}
        {!student && !error && <p className="muted">Đang mở hồ sơ…</p>}
        {student && children(student)}
      </main>
    </>
  );
}

/** Đếm số buổi trong tuần này */
export function useWeekSessions(sid?: string) {
  const [list, setList] = useState<SessionLog[] | null>(null);
  useEffect(() => {
    if (sid) listSessions(sid).then(setList).catch(() => setList([]));
  }, [sid]);
  const ws = weekStart();
  return { all: list, thisWeek: list?.filter((x) => x.at >= ws) ?? [] };
}

export function useAssessments(sid?: string) {
  const [a, setA] = useState<AssessmentPart[] | null>(null);
  useEffect(() => {
    if (sid) listAssessments(sid).then(setA).catch(() => setA([]));
  }, [sid]);
  return a;
}

const BADGES: Record<string, string> = {
  'first-step': 'Bước đầu tiên',
  'week-goal': 'Hoàn thành mục tiêu tuần',
  'steady-4': '4 tuần đều đặn',
  'new-way': 'Người tìm cách mới',
  'bug-fixer': 'Thám tử sửa lỗi',
  'idea-speaker': 'Diễn giả ý tưởng',
};

function Hub({ s }: { s: Student }) {
  const nav = useNavigate();
  const data = useKidData(s.id);
  const { thisWeek } = useWeekSessions(s.id);
  const assessments = useAssessments(s.id);
  const test = TESTS[s.placementForm];
  const goal = s.learningGoals.weeklySessions;
  const doneParts = new Set((assessments ?? []).filter((a) => a.testId === test.id).map((a) => a.partId));
  const nextPart = test.parts.find((p) => !doneParts.has(p.id));
  const modules = [
    { to: '/s/math', kind: 'math' as const, t: 'MATH ADVANCED', d: 'Toán nâng cao theo cấp độ của con' },
    { to: '/s/tech', kind: 'ai' as const, t: 'AI & TECHNOLOGY', d: 'Thuật toán, lập trình, trí tuệ nhân tạo' },
    { to: '/s/challenge', kind: 'challenge' as const, t: 'CHALLENGE', d: 'Thử thách và dự án cùng các chị em' },
    ...(s.slug === 'chau' ? [{ to: '/s/ums', kind: 'ums' as const, t: 'UMS – LỚP 6', d: 'Ôn thi lớp 6 THCS Ngoại ngữ' }] : []),
  ];
  return (
    <>
      <section className="hero">
        <div className="profile">
          <Avatar name={s.displayName} color={s.color} size={72} />
          <div>
            <h1 style={{ marginBottom: 2 }}>Chào {s.displayName}!</h1>
            <div className="muted">Hôm nay con muốn khám phá điều gì?</div>
          </div>
        </div>
      </section>

      <div className="kid-cols">
        <div className="kid-col" data-testid="col-calendar">
          <KidCalendar data={data} />
        </div>
        <div className="kid-col" data-testid="col-daily">
          <RoadmapCard s={s} />
          <MyDaily s={s} data={data} />
        </div>
        <div className="kid-col" data-testid="col-other">

      <div className="grid g2 section">
        <div className="card">
          <h3>Mục tiêu tuần này</h3>
          <p className="small muted">
            {Math.min(thisWeek.length, goal)}/{goal} buổi học
          </p>
          <div className="bar">
            <i style={{ width: `${Math.min(100, (thisWeek.length / goal) * 100)}%` }} />
          </div>
          <p className="tiny" style={{ marginTop: 8 }}>
            Bỏ lỡ một ngày cũng không sao. Mục tiêu tính theo cả tuần.
          </p>
        </div>
        <div className="card">
          <h3>Huy hiệu của con</h3>
          {s.badges.length === 0 ? (
            <p className="small muted">Chưa có huy hiệu nào. Hoàn thành buổi đầu tiên để nhận huy hiệu “Bước đầu tiên”.</p>
          ) : (
            <div className="row">
              {s.badges.map((b) => (
                <span key={b} className="badge brand">
                  {BADGES[b] ?? b}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {assessments && nextPart && (
        <section className="section">
          <div className="card" style={{ borderColor: '#cfc8ff' }}>
            <span className="badge brand">Nhiệm vụ đầu tiên</span>
            <h2 style={{ marginTop: 8 }}>Bài khám phá xuất phát</h2>
            <p className="muted">
              Bài này giúp con và bố mẹ biết con đang ở đâu để chọn bài phù hợp. Không tính điểm, không bấm giờ. {test.parts.length} phần, mỗi phần khoảng{' '}
              {nextPart.minutes} phút.
            </p>
            <div className="row" style={{ margin: '10px 0' }}>
              {test.parts.map((p) => (
                <span key={p.id} className={'badge ' + (doneParts.has(p.id) ? 'good' : '')}>
                  {doneParts.has(p.id) ? '✓ ' : ''}
                  {p.title}
                </span>
              ))}
            </div>
            <button className="btn" onClick={() => nav('/s/test/' + nextPart.id)}>
              Bắt đầu {nextPart.title}
            </button>
          </div>
        </section>
      )}

      <section className="section">
        <h2>Phân hệ học tập</h2>
        <div className="grid g4">
          {modules.map((m) => (
            <Link key={m.to} to={m.to} className="card click module">
              <ModuleIcon kind={m.kind} />
              <div className="t">{m.t}</div>
              <p className="small muted">{m.d}</p>
            </Link>
          ))}
        </div>
      </section>
        </div>
      </div>
    </>
  );
}

export function StudentHub() {
  return <StudentShell>{(s) => <Hub s={s} />}</StudentShell>;
}

export function MathPage() {
  return (
    <StudentShell back>
      {(s) => (
        <>
          <section className="hero">
            <h1>MATH ADVANCED</h1>
            <p className="muted">Bảy nhóm kiến thức. Mỗi nhóm có 5 cấp: Foundation, Application, Advanced, Challenge, Olympiad. Cấp của con do bố mẹ chọn sau bài khám phá xuất phát.</p>
          </section>
          <div className="grid g3">
            {MATH_GROUPS.map((g) => {
              const lv = s.levels[g.id as GroupId];
              return (
                <div key={g.id} className="card">
                  <div className="tiny">NHÓM {g.id}</div>
                  <h3>{g.name}</h3>
                  {lv ? (
                    <>
                      <span className="badge brand">
                        Cấp {lv}: {LEVEL_NAMES[lv]}
                      </span>
                      <div className="bar" style={{ marginTop: 10 }}>
                        <i style={{ width: `${(lv / 5) * 100}%` }} />
                      </div>
                    </>
                  ) : (
                    <span className="badge">Chờ bài khám phá xuất phát</span>
                  )}
                </div>
              );
            })}
          </div>
          <section className="section">
            <RoadmapCard s={s} />
          </section>
        </>
      )}
    </StudentShell>
  );
}

const STAGES = [
  { id: 'unplugged', t: 'Chặng 1: Thuật toán không cần máy', d: 'Viết lệnh cho robot đi trên lưới ô, tìm lỗi trong chuỗi lệnh, chơi trò “máy phân loại”.' },
  { id: 'scratch', t: 'Chặng 2: Scratch', d: 'Lập trình kéo thả: sự kiện, vòng lặp, biến, điều kiện, làm trò chơi của riêng con.' },
  { id: 'python', t: 'Chặng 3: Python', d: 'Viết mã thật: vẽ bằng turtle, giải bài Toán bằng chương trình.' },
];

export function TechPage() {
  return (
    <StudentShell back>
      {(s) => (
        <>
          <section className="hero">
            <h1>AI &amp; TECHNOLOGY</h1>
            <p className="muted">Con chuyển chặng khi đã vững chặng trước, không theo lịch cố định và không cần đi cùng tốc độ với ai.</p>
          </section>
          <div className="grid g3">
            {STAGES.map((st, i) => {
              const cur = STAGES.findIndex((x) => x.id === s.techStage);
              return (
                <div key={st.id} className="card" style={i === cur ? { borderColor: '#2bb3a3', borderWidth: 2 } : { opacity: i > cur ? 0.7 : 1 }}>
                  <span className={'badge ' + (i < cur ? 'good' : i === cur ? 'brand' : '')}>{i < cur ? 'Đã vượt qua' : i === cur ? 'Chặng hiện tại' : 'Sắp tới'}</span>
                  <h3 style={{ marginTop: 8 }}>{st.t}</h3>
                  <p className="small muted">{st.d}</p>
                  {st.id === 'unplugged' && i === cur && s.techOpen && (
                    <Link className="btn sm" to="/s/tech/c1" style={{ marginTop: 6 }}>
                      Vào làm bài
                    </Link>
                  )}
                  {i === cur && !s.techOpen && <p className="tiny">Bố mẹ sẽ mở chặng này khi con sẵn sàng.</p>}
                  {st.id === 'scratch' && i <= cur && s.techOpen && (
                    <Link className="btn sm" to="/s/tech/c2" style={{ marginTop: 6 }} data-testid="tech-c2">
                      {i === cur ? 'Vào làm bài' : 'Xem lại bài'}
                    </Link>
                  )}
                  {i === cur && s.techOpen && st.id === 'python' && <p className="tiny">Bài của chặng này đang được soạn.</p>}
                </div>
              );
            })}
          </div>
          <div className="card section">
            <h3>Hiểu về trí tuệ nhân tạo</h3>
            <p className="small muted">AI là gì? Máy “học” từ ví dụ như thế nào? Vì sao AI có lúc trả lời sai? Các buổi AI luôn có bố mẹ ngồi cùng.</p>
          </div>
          <p className="note section">Các trang web và video bên ngoài (như Scratch) chỉ mở khi bố mẹ đã duyệt.</p>
        </>
      )}
    </StudentShell>
  );
}

export function ChallengePage() {
  return (
    <StudentShell back>
      {() => (
        <>
          <section className="hero">
            <h1>CHALLENGE</h1>
            <p className="muted">Thử thách và dự án MATH x AI cả ba chị em cùng làm. Mỗi dự án mỗi người một vai, và vai được đổi luân phiên.</p>
          </section>
          <div className="grid g2">
            <div className="card">
              <span className="badge brand">Dự án 1 · từ tuần 7</span>
              <h3 style={{ marginTop: 8 }}>Xây dựng trò chơi Toán học</h3>
              <table className="t">
                <tbody>
                  <tr><td>Minh Tú</td><td>Người kiểm tra: thiết kế câu hỏi, kiểm tra đáp án</td></tr>
                  <tr><td>Minh Hà</td><td>Người phân tích: quy luật và mức độ khó</td></tr>
                  <tr><td>Minh Châu</td><td>Người ý tưởng: cách chơi và trải nghiệm người chơi</td></tr>
                </tbody>
              </table>
              <p className="tiny" style={{ marginTop: 8 }}>Sản phẩm: một trò chơi Scratch chạy được.</p>
            </div>
            <div className="card">
              <span className="badge">Các dự án sau</span>
              <ul className="small muted">
                <li>Dự án 2: Trò chơi tìm đường</li>
                <li>Dự án 3: Khám phá AI nhận diện hình ảnh</li>
                <li>Dự án 4: Sản phẩm cuối năm do ba chị em cùng chọn</li>
              </ul>
            </div>
          </div>
        </>
      )}
    </StudentShell>
  );
}

export function UmsPage() {
  return (
    <StudentShell back>
      {(s) => <UmsHome s={s} />}
    </StudentShell>
  );
}

function UmsHome({ s }: { s: Student }) {
  const [done, setDone] = useState<Record<string, { correct: number; total: number }>>({});
  useEffect(() => {
    getDocs(collection(db, 'students', s.id, 'ums'))
      .then((q) => setDone(Object.fromEntries(q.docs.map((d) => [d.id, d.data() as { correct: number; total: number }]))))
      .catch(() => {});
  }, [s.id]);
  if (s.slug !== 'chau') return <p className="muted">Phân hệ này dành cho Minh Châu.</p>;
  return (
    <>
      <section className="hero">
        <h1>UMS – Lớp 6 THCS Ngoại ngữ</h1>
        <p className="muted">{UMS_INFO.goal}</p>
      </section>
      <div className="grid g2">
        <div className="card">
          <h3>Bài thi PSA</h3>
          <ul className="small muted">{UMS_INFO.exam.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="card">
          <h3>Lộ trình 3 giai đoạn</h3>
          <ul className="small muted">{UMS_INFO.phases.map((x) => <li key={x.name}><b>{x.name}</b> ({x.time}): {x.focus}</li>)}</ul>
          <ul className="tiny">{UMS_INFO.notes.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
      {UMS_WEEKS.map((w) => (
        <div key={w.id} className="section">
          <h2>{w.title}</h2>
          <div className="grid g2">
            {w.sessions.map((ss) => {
              const r = done[`${w.id}_${ss.id}`];
              return (
                <Link key={ss.id} to={`/s/ums/${w.id}/${ss.id}`} className="card click">
                  <div className="row">
                    <span className="badge" style={{ background: UMS_SUBJECTS[ss.subject].color + '22', color: UMS_SUBJECTS[ss.subject].color }}>
                      {UMS_SUBJECTS[ss.subject].name}
                    </span>
                    <span className="tiny">{ss.minutes} phút · {ss.questions.length} câu</span>
                    {r && <span className="badge good">Đã làm: {r.correct}/{r.total}</span>}
                  </div>
                  <h3 style={{ marginTop: 8 }}>{ss.title}</h3>
                  <p className="small muted">{ss.goal}</p>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}
