import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, TopBar } from '../components/Brand';
import { emailLogin, logout } from '../lib/auth';
import { getDeviceProfiles } from '../lib/data';
import { SEED_PROFILES } from '../lib/model';
import { CURRENT_KEY } from '../lib/useStudent';

export default function StudentLogin() {
  const { slug } = useParams();
  const nav = useNavigate();
  const seed = SEED_PROFILES.find((p) => p.slug === slug);
  const dev = getDeviceProfiles().find((d) => d.slug === slug);
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  if (!seed) return null;

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dev) return;
    setBusy(true);
    setErr('');
    try {
      await logout();
      await emailLogin(dev.loginEmail, pw);
      localStorage.setItem(CURRENT_KEY, dev.id);
      nav('/s');
    } catch (e) {
      const code = (e as { code?: string }).code || '';
      setErr(code.includes('invalid-credential') || code.includes('wrong-password') ? 'Mật khẩu chưa đúng, con thử lại nhé.' : code.includes('network') ? 'Chưa kết nối được mạng.' : 'Chưa đăng nhập được (' + code + ').');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <TopBar />
      <main className="wrap">
        <div className="card" style={{ maxWidth: 440, margin: '32px auto' }}>
          <div className="profile" style={{ marginBottom: 18 }}>
            <Avatar name={seed.displayName} color={seed.color} />
            <div>
              <div className="name" style={{ fontWeight: 800, fontSize: 20 }}>Chào {seed.displayName}!</div>
              <div className="tiny">GRADE {seed.grade}</div>
            </div>
          </div>
          {!dev ? (
            <div className="note">Máy này chưa được bố mẹ thiết lập. Bố mẹ vào PARENT DASHBOARD, tạo tài khoản cho con rồi bấm “Thiết lập máy này”.</div>
          ) : (
            <form onSubmit={go} className="stack">
              <div>
                <label htmlFor="pw">Mật khẩu của con</label>
                <input id="pw" type="password" autoFocus autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
              </div>
              {err && <div className="err">{err}</div>}
              <button className="btn" disabled={busy || pw.length < 6} style={{ width: '100%' }}>
                {busy ? 'Đang vào…' : 'Vào phòng thí nghiệm'}
              </button>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
