import { doc, setDoc } from 'firebase/firestore';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { UMS_SUBJECTS, UMS_WEEKS, type UmsQuestion } from '../content/ums';
import { logSession } from '../lib/data';
import { db } from '../lib/firebase';
import type { Student } from '../lib/model';
import { StudentShell } from './StudentArea';

export default function UmsRun() {
  return <StudentShell back>{(s) => <Run s={s} />}</StudentShell>;
}

/** Hiện **in đậm** và xuống dòng */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <p key={i}>
          {line.split(/(\*\*[^*]+\*\*)/g).map((p, j) => (p.startsWith('**') ? <b key={j}>{p.slice(2, -2)}</b> : p))}
        </p>
      ))}
    </>
  );
}

const norm = (x: string) => x.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[’]/g, "'").replace(/[.!?]$/, '');

function check(q: UmsQuestion, v: string): boolean | null {
  if (q.type === 'open') return null;
  if (q.type === 'mc') return v !== '' && Number(v) === q.answer;
  if (q.type === 'tf') return v !== '' && (v === 'true') === q.answer;
  const ans = (q.answer as string[]).map(norm);
  return ans.includes(norm(v));
}

function Run({ s }: { s: Student }) {
  const { weekId, sessionId } = useParams();
  const week = UMS_WEEKS.find((w) => w.id === weekId);
  const ss = week?.sessions.find((x) => x.id === sessionId);
  const [vals, setVals] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const [saved, setSaved] = useState<'' | 'ok' | 'err'>('');
  if (s.slug !== 'chau') return <p className="muted">Phân hệ này dành cho Minh Châu.</p>;
  if (!week || !ss) return <p className="muted">Không tìm thấy buổi học.</p>;

  const results = ss.questions.map((q, i) => check(q, vals[i] ?? ''));
  const graded = results.filter((r) => r !== null).length;
  const correct = results.filter((r) => r === true).length;

  const submit = async () => {
    setChecked(true);
    try {
      await setDoc(doc(db, 'students', s.id, 'ums', `${week.id}_${ss.id}`), {
        weekId: week.id,
        sessionId: ss.id,
        at: Date.now(),
        correct,
        total: graded,
        answers: ss.questions.map((q, i) => ({ i, topics: q.topics, given: vals[i] ?? '', correct: results[i] })),
      });
      await logSession(s.id, { at: Date.now(), type: 'lesson', title: `UMS – ${ss.title}`, minutes: ss.minutes, xp: 20 });
      setSaved('ok');
    } catch {
      setSaved('err');
    }
  };

  const subj = UMS_SUBJECTS[ss.subject];
  return (
    <div className="q stack">
      <div>
        <span className="badge" style={{ background: subj.color + '22', color: subj.color }}>
          {subj.name}
        </span>{' '}
        <span className="tiny">
          {week.title} · {ss.minutes} phút
        </span>
        <h1 style={{ marginTop: 8 }}>{ss.title}</h1>
        <p className="muted">
          <b>Mục tiêu:</b> {ss.goal}
        </p>
      </div>
      <div className="card">
        <Rich text={ss.theory} />
      </div>
      {ss.passage && (
        <div className="card" style={{ background: '#fbfcff' }}>
          <h3>Bài đọc</h3>
          <Rich text={ss.passage} />
        </div>
      )}
      {ss.questions.map((q, i) => {
        const r = results[i];
        const v = vals[i] ?? '';
        const set = (x: string) => !checked && setVals({ ...vals, [i]: x });
        return (
          <div key={i} className="card">
            <div className="tiny">Câu {i + 1}</div>
            <div style={{ fontWeight: 600, margin: '4px 0 10px', whiteSpace: 'pre-line' }}>
              <Rich text={q.question} />
            </div>
            {q.type === 'mc' && (
              <div className="opts">
                {q.options!.map((o, k) => (
                  <button key={k} className={'opt' + (v === String(k) ? ' on' : '')} onClick={() => set(String(k))}>
                    {o}
                  </button>
                ))}
              </div>
            )}
            {q.type === 'tf' && (
              <div className="row">
                {[
                  ['true', 'Đúng'],
                  ['false', 'Sai'],
                ].map(([k, l]) => (
                  <button key={k} className={'opt' + (v === k ? ' on' : '')} onClick={() => set(k)}>
                    {l}
                  </button>
                ))}
              </div>
            )}
            {q.type === 'fill' && <input type="text" value={v} onChange={(e) => set(e.target.value)} />}
            {q.type === 'open' && <textarea value={v} onChange={(e) => set(e.target.value)} placeholder="Con viết câu trả lời ở đây." />}
            {checked && (
              <div className="note" style={{ marginTop: 10 }}>
                {r === true && <span className="badge good">Đúng</span>}
                {r === false && <span className="badge bad">Chưa đúng</span>}
                {r === null && <span className="badge">Bố mẹ đọc cùng con</span>} {q.explain}
              </div>
            )}
          </div>
        );
      })}
      {!checked ? (
        <button className="btn" onClick={submit}>
          Nộp bài và xem lời giải
        </button>
      ) : (
        <div className="card center">
          <h2>
            Con làm đúng {correct}/{graded} câu
          </h2>
          <p className="muted small">Câu sai: đọc lời giải, rồi thử tự giải thích lại cho bố mẹ nghe nhé. +20 XP</p>
          {saved === 'err' && <p className="err">Chưa lưu được kết quả lên kho chung, kiểm tra mạng.</p>}
          <Link className="btn" to="/s/ums">
            Về danh sách buổi học
          </Link>
        </div>
      )}
    </div>
  );
}
