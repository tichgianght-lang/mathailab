import { Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { GAMES, LEVEL_NAME, type GameId, type Level } from '../content/tech1';
import { updateStudentByParent } from '../lib/data';
import { db } from '../lib/firebase';
import type { Student } from '../lib/model';

const TECH_STAGES = [
  { id: 'unplugged', t: 'Chặng 1: Thuật toán không cần máy' },
  { id: 'scratch', t: 'Chặng 2: Scratch' },
  { id: 'python', t: 'Chặng 3: Python' },
] as const;

/** Bố mẹ mở phần AI & TECHNOLOGY cho từng con, chọn chặng, xem con đã qua mức nào */
export function TechPanel({ students, onChange }: { students: Student[]; onChange: () => void }) {
  return (
    <section className="section" data-testid="tech-panel">
      <h2>🤖 AI &amp; TECHNOLOGY</h2>
      <p className="small muted">
        Bố mẹ mở cho từng con vào làm bài chặng hiện tại. Chặng 1 có 3 trò chơi (rô-bốt tìm đường, thám tử gỡ lỗi, máy phân loại), mỗi trò 3 mức. Chặng 2 (Scratch) có 6 bài riêng cho từng con, kết quả xem ở trang từng con. Trước mỗi bài, bố mẹ dạy con theo <Link to="/huong-dan/scratch">Hướng dẫn cho bố mẹ</Link>. Chặng 3 đang soạn.
      </p>
      <div className="grid g3">
        {students.map((s) => (
          <TechCard key={s.id} s={s} onChange={onChange} />
        ))}
      </div>
    </section>
  );
}

function TechCard({ s, onChange }: { s: Student; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [prog, setProg] = useState<Partial<Record<GameId, number>>>({});
  useEffect(() => {
    getDoc(doc(db, 'students', s.id, 'progress', 'tech-c1'))
      .then((d) => setProg((d.data() as Partial<Record<GameId, number>>) ?? {}))
      .catch(() => {});
  }, [s.id]);
  const save = async (patch: Partial<Student>) => {
    setBusy(true);
    setErr('');
    try {
      await updateStudentByParent(s.id, patch);
      onChange();
    } catch (e) {
      setErr('Chưa lưu được: ' + ((e as { code?: string }).code || e));
    } finally {
      setBusy(false);
    }
  };
  const stage = TECH_STAGES.find((x) => x.id === s.techStage) ?? TECH_STAGES[0];
  return (
    <div className="card stack" data-testid={'tech-' + s.slug}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <b>{s.displayName}</b>
        {s.techOpen ? <span className="badge good">Đang mở</span> : <span className="badge">Chưa mở</span>}
      </div>
      <div className="small">{stage.t}</div>
      <div className="row">
        <button className={'btn sm ' + (s.techOpen ? 'ghost' : '')} disabled={busy} onClick={() => save({ techOpen: !s.techOpen })}>
          {s.techOpen ? 'Tạm đóng' : 'Mở cho con vào học'}
        </button>
        <select value={s.techStage} disabled={busy} onChange={(e) => save({ techStage: e.target.value as Student['techStage'] })} aria-label="Chặng" style={{ width: 'auto' }}>
          {TECH_STAGES.map((x) => (
            <option key={x.id} value={x.id}>
              {x.t.split(':')[0]}
            </option>
          ))}
        </select>
      </div>
      {s.techStage === 'unplugged' && (
        <div className="tiny">
          {GAMES.map((g) => (
            <div key={g.id}>
              {g.icon} {g.title}: {prog[g.id] ? 'đã qua mức ' + LEVEL_NAME[prog[g.id] as Level] : 'chưa chơi'}
            </div>
          ))}
        </div>
      )}
      {err && <p className="err">{err}</p>}
    </div>
  );
}
