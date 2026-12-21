import { useNavigate } from 'react-router-dom';
import { Avatar, ModuleIcon, TopBar } from '../components/Brand';
import { getDeviceProfiles } from '../lib/data';
import { useAuth, logout } from '../lib/auth';
import { SEED_PROFILES } from '../lib/model';

export const MODULES = [
  { key: 'math', kind: 'math' as const, title: 'MATH ADVANCED', text: 'Toán nâng cao, tư duy logic và Olympic theo 7 nhóm kiến thức, 5 cấp độ.' },
  { key: 'tech', kind: 'ai' as const, title: 'AI & TECHNOLOGY', text: 'Tư duy máy tính, Scratch, Python và hiểu trí tuệ nhân tạo.' },
  { key: 'challenge', kind: 'challenge' as const, title: 'CHALLENGE', text: 'Thử thách, dự án MATH x AI và đánh giá năng lực.' },
];

export default function Home() {
  const nav = useNavigate();
  const { user, role } = useAuth();
  const device = getDeviceProfiles();
  const cards = SEED_PROFILES.map((p) => ({ ...p, dev: device.find((d) => d.slug === p.slug) }));

  return (
    <>
      <TopBar
        right={
          user ? (
            <button className="btn ghost sm" onClick={() => logout()}>
              Đăng xuất
            </button>
          ) : null
        }
      />
      <main className="wrap">
        <section className="hero">
          <h1>Phòng thí nghiệm tri thức của ba chị em</h1>
          <p className="muted">Mỗi người một con đường riêng, cùng nhau khám phá Toán học, lập trình và trí tuệ nhân tạo.</p>
          <div className="slogan">
            <span>THINK</span>
            <span>EXPLORE</span>
            <span>CREATE</span>
            <span>MASTER</span>
          </div>
        </section>

        <section className="section">
          <h2>Chọn hồ sơ của con</h2>
          <div className="grid g3">
            {cards.map((c) => (
              <button
                key={c.slug}
                className="card click profile"
                onClick={() => {
                  if (role === 'student' && localStorage.getItem('minhailab-current-sid') === c.dev?.id) nav('/s');
                  else nav('/login/' + c.slug);
                }}
              >
                <Avatar name={c.displayName} color={c.color} />
                <div>
                  <div className="name">{c.displayName.toUpperCase()}</div>
                  <div className="grade">GRADE {c.grade}</div>
                  {!c.dev && <div className="tiny">Bố mẹ cần thiết lập máy này</div>}
                  {c.dev?.pw && <div className="tiny">Bấm là vào, không cần mật khẩu</div>}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>Bốn phân hệ</h2>
          <div className="grid g4">
            {MODULES.map((m) => (
              <div key={m.key} className="card module">
                <ModuleIcon kind={m.kind} />
                <div className="t">{m.title}</div>
                <p className="small muted">{m.text}</p>
                <span className="tiny">Chọn hồ sơ để vào</span>
              </div>
            ))}
            <button className="card click module" onClick={() => nav('/parent')}>
              <ModuleIcon kind="parent" />
              <div className="t">PARENT DASHBOARD</div>
              <p className="small muted">Dành cho bố mẹ: theo dõi từng con, mục tiêu tuần, báo cáo, cài đặt.</p>
              <span className="tiny">Bố mẹ đăng nhập</span>
            </button>
          </div>
        </section>
      </main>
    </>
  );
}
