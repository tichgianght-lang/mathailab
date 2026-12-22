import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { PLAN, authoredWeeks, weeksOf } from '../content/roadmap';
import { scratchLessons, scratchOpen } from '../content/tech2/scratch';
import { Shots } from './ShotPicker';
import { reasonLabel, type Student } from '../lib/model';
import { byLesson, listRoadmapProgress, setParentNote, setRoadmapWeek, type RmProgress } from '../lib/roadmap';

const fmtDate = (t: number) => new Date(t).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/** Một dòng mở tuần cho một con */
export function RoadmapOpener({ s, onChange, compact }: { s: Student; onChange: () => void; compact?: boolean }) {
  const weeks = authoredWeeks(s.slug);
  const cur = s.roadmapWeek ?? 0;
  const nextWeek = weeks.find((w) => w > cur);
  const [pick, setPick] = useState(nextWeek ?? weeks[weeks.length - 1]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const apply = async (w: number) => {
    setBusy(true);
    setErr('');
    try {
      await setRoadmapWeek(s.id, w);
      onChange();
    } catch (e) {
      setErr('Chưa lưu được: ' + ((e as { code?: string }).code || e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="stack" data-testid={'rm-open-' + s.slug}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <b>{s.displayName}</b>
        {cur ? <span className="badge good">Đang mở đến tuần {cur}</span> : <span className="badge">Chưa mở</span>}
      </div>
      <div className="row">
        {nextWeek && (
          <button className="btn sm" disabled={busy} onClick={() => apply(nextWeek)} data-testid={'rm-next-' + s.slug}>
            {cur ? `Mở thêm tuần ${nextWeek}` : `Mở tuần ${nextWeek} cho con`}
          </button>
        )}
        {!compact && (
          <>
            <select value={pick} onChange={(e) => setPick(Number(e.target.value))} style={{ width: 'auto' }}>
              {weeks.map((w) => (
                <option key={w} value={w}>
                  Đến tuần {w}: {PLAN[s.slug]?.[w]}
                </option>
              ))}
            </select>
            <button className="btn ghost sm" disabled={busy || pick === cur} onClick={() => apply(pick)}>
              Đặt
            </button>
            {cur > 0 && (
              <button className="btn ghost sm" disabled={busy} onClick={() => apply(0)}>
                Tạm đóng
              </button>
            )}
          </>
        )}
      </div>
      {!nextWeek && <p className="tiny">Đã mở hết cả lộ trình (tuần {weeks.join(', ')}).</p>}
      {err && <p className="err">{err}</p>}
    </div>
  );
}

/** Bảng mở lộ trình cho cả ba con (trang tổng quan của bố mẹ) */
export function RoadmapPanel({ students, onChange }: { students: Student[]; onChange: () => void }) {
  return (
    <section className="section" data-testid="roadmap-panel">
      <h2>📘 Lộ trình Toán 12 tuần</h2>
      <p className="small muted">
        Bài học hằng ngày theo lộ trình đã lập (báo cáo giai đoạn 1). Bố mẹ mở từng tuần cho từng con; con thấy bài ở cột MY DAILY LEARNING. Đã soạn đủ tuần 2–4 và 6–12 cho cả ba con (tuần 5 nghỉ Tết). Kết quả từng bài xem trong trang của từng con.
      </p>
      <div className="grid g3">
        {students.map((s) => (
          <div key={s.id} className="card">
            <RoadmapOpener s={s} onChange={onChange} compact />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Mở tuần + kết quả từng bài (trang chi tiết một con) */
export function RoadmapResults({ s, onChange }: { s: Student; onChange: () => void }) {
  const [list, setList] = useState<RmProgress[] | null>(null);
  const [open, setOpen] = useState('');
  useEffect(() => {
    listRoadmapProgress(s.id).then(setList).catch(() => setList([]));
  }, [s.id]);
  const by = byLesson(list ?? []);
  const cur = s.roadmapWeek ?? 0;
  return (
    <section className="section" data-testid="roadmap-results">
      <h2>📘 Lộ trình Toán</h2>
      <div className="card">
        <RoadmapOpener s={s} onChange={onChange} />
      </div>
      {weeksOf(s.slug)
        .filter((w) => w.week <= cur)
        .map((w) => (
          <div key={w.week} className="card section">
            <h3>
              Tuần {w.week}: {w.title}
            </h3>
            <table className="t">
              <thead>
                <tr>
                  <th>Bài</th>
                  <th>Lần làm</th>
                  <th>Gần nhất</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {w.lessons.map((l) => {
                  const tries = by.get(l.id) ?? [];
                  const last = tries[tries.length - 1];
                  return (
                    <tr key={l.id}>
                      <td>{l.title}</td>
                      <td>{tries.length || '–'}</td>
                      <td>{last ? `${last.correct}/${last.total} · ${fmtDate(last.finishedAt)}` : 'Chưa làm'}</td>
                      <td>
                        {last && (
                          <button className="linkish" onClick={() => setOpen(open === l.id ? '' : l.id)}>
                            {open === l.id ? 'Ẩn' : 'Xem bài làm'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {w.lessons
              .filter((l) => l.id === open)
              .map((l) => (
                <div key={l.id} className="stack" style={{ marginTop: 12 }}>
                  {(by.get(l.id) ?? []).map((p) => (
                    <Attempt key={p.attempt} p={p} openPrompt={l.open} />
                  ))}
                </div>
              ))}
          </div>
        ))}
    </section>
  );
}

/** Kết quả bài Scratch (AI & TECHNOLOGY Chặng 2) ở trang từng con */
export function ScratchResults({ s }: { s: Student }) {
  const [list, setList] = useState<RmProgress[] | null>(null);
  const [open, setOpen] = useState('');
  useEffect(() => {
    listRoadmapProgress(s.id).then(setList).catch(() => setList([]));
  }, [s.id]);
  const by = byLesson(list ?? []);
  const lessons = scratchLessons(s.slug);
  if (!scratchOpen(s) && !lessons.some((l) => by.has(l.id))) return null;
  return (
    <section className="section" data-testid="scratch-results">
      <h2>🧩 AI &amp; TECHNOLOGY · Scratch</h2>
      <p className="small">
        📖 <Link to="/huong-dan/scratch">Hướng dẫn cho bố mẹ dạy con Scratch</Link> (6 chủ đề, in được)
      </p>
      <div className="card">
        <table className="t">
          <thead>
            <tr>
              <th>Bài</th>
              <th>Lần làm</th>
              <th>Gần nhất</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lessons.map((l) => {
              const tries = by.get(l.id) ?? [];
              const last = tries[tries.length - 1];
              return (
                <tr key={l.id}>
                  <td>{l.title}</td>
                  <td>{tries.length || '–'}</td>
                  <td>{last ? `${last.correct}/${last.total} · ${fmtDate(last.finishedAt)}` : 'Chưa làm'}</td>
                  <td>
                    {last && (
                      <button className="linkish" onClick={() => setOpen(open === l.id ? '' : l.id)}>
                        {open === l.id ? 'Ẩn' : 'Xem bài làm'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {lessons
          .filter((l) => l.id === open)
          .map((l) => (
            <div key={l.id} className="stack" style={{ marginTop: 12 }}>
              {(by.get(l.id) ?? []).map((p) => (
                <Attempt key={p.attempt} p={p} openPrompt={l.open} sid={s.id} />
              ))}
            </div>
          ))}
      </div>
    </section>
  );
}

function Attempt({ p, openPrompt, sid }: { p: RmProgress; openPrompt: string; sid?: string }) {
  const mins = Math.max(1, Math.round((p.finishedAt - p.startedAt) / 60000));
  return (
    <div className="card" style={{ background: '#fbfcff' }}>
      <div className="small">
        <b>Lần {p.attempt + 1}</b> · {fmtDate(p.finishedAt)} · khoảng {mins} phút · đúng {p.correct}/{p.total}
      </div>
      <ul className="small" style={{ margin: '8px 0' }}>
        {p.answers.map((a) => (
          <li key={a.i}>
            {a.correct === true ? '✅' : a.correct === false ? '❌' : '📝'} 
            {a.prompt}
            {a.correct !== true && (
              <span className="muted">
                {' '}
                → con trả lời: <b>{a.given || '(để trống)'}</b>
                {a.answer ? ` · đáp án: ${a.answer}` : ''}
                {a.tries > 1 && a.correct !== null ? ` · ${a.tries} lần thử` : ''}
                {a.reason ? ` · lý do: ${reasonLabel(a.reason)}` : ''}
                {a.hinted ? ' · đã xem hướng dẫn' : ''}
              </span>
            )}
            {a.correct === true && a.tries > 1 && <span className="tiny"> (đúng ở lần thử thứ 2)</span>}
            {a.correct === true && a.hinted && <span className="tiny"> (có xem hướng dẫn)</span>}
          </li>
        ))}
      </ul>
      <div className="small">
        <b>Câu mở:</b> {openPrompt}
      </div>
      <div className="note" style={{ marginTop: 6 }}>
        {p.openAnswer || <span className="muted">Con chưa viết.</span>}
      </div>
      {p.shots?.length ? (
        <div style={{ marginTop: 8 }} data-testid="parent-shots">
          <div className="small">
            <b>📸 Ảnh con nộp</b> (bấm ảnh để phóng to)
          </div>
          <Shots shots={p.shots} />
        </div>
      ) : null}
      {sid && <ParentNote sid={sid} p={p} />}
    </div>
  );
}

function ParentNote({ sid, p }: { sid: string; p: RmProgress }) {
  const [v, setV] = useState(p.parentNote ?? '');
  const [st, setSt] = useState<'' | 'saving' | 'ok' | 'err'>('');
  return (
    <div className="stack" style={{ marginTop: 8 }}>
      <div className="small">
        <b>Nhận xét của bố mẹ</b> (con sẽ thấy ở trang Scratch của con)
      </div>
      <textarea rows={2} value={v} onChange={(e) => (setV(e.target.value), setSt(''))} placeholder="Ví dụ: Con ghép khối đúng thứ tự rồi, lần sau thử thêm khối đợi nhé." data-testid="parent-note" />
      <div className="row">
        <button
          className="btn sm"
          disabled={st === 'saving' || v.trim() === (p.parentNote ?? '')}
          onClick={async () => {
            setSt('saving');
            try {
              await setParentNote(sid, p.lessonId, p.attempt, v.trim().slice(0, 1000));
              p.parentNote = v.trim().slice(0, 1000);
              setSt('ok');
            } catch {
              setSt('err');
            }
          }}
          data-testid="parent-note-save"
        >
          {st === 'saving' ? 'Đang lưu…' : 'Lưu nhận xét'}
        </button>
        {st === 'ok' && <span className="small">Đã lưu.</span>}
        {st === 'err' && <span className="err">Chưa lưu được, anh/chị thử lại nhé.</span>}
      </div>
    </div>
  );
}
