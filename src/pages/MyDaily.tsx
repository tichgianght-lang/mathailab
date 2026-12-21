import { useEffect, useState } from 'react';
import { Attachments } from '../components/Attachments';
import { MonthCalendar } from '../components/MonthCalendar';
import { calendarItems, daysUntil, kindLabel, watchExams, watchNotes, type CalNote, type Exam } from '../lib/calendar';
import type { Student } from '../lib/model';
import { fmtDate, fmtVn, groupTasks, prioLabel, studentStep, watchTasks, type Task } from '../lib/tasks';
import { StatusBadge } from './ControlCenter';

export interface KidData {
  tasks: Task[] | null;
  exams: Exam[];
  notes: CalNote[];
  err: string;
}

/** Nhiệm vụ, lịch thi, ghi chú của chính con (cập nhật trực tiếp) */
export function useKidData(sid: string): KidData {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [notes, setNotes] = useState<CalNote[]>([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    const onE = (e: Error) => setErr((e as { code?: string }).code || e.message);
    const u = [watchTasks(sid, setTasks, onE), watchExams(sid, setExams, onE), watchNotes(sid, setNotes, onE)];
    return () => u.forEach((f) => f());
  }, [sid]);
  return { tasks, exams, notes, err };
}

/** Lịch tháng của con: việc nhiều ngày chỉ hiện ở ngày hạn nộp; bấm ngày để xem chi tiết */
export function KidCalendar({ data }: { data: KidData }) {
  if (!data.tasks) return null;
  return (
    <section data-testid="kid-calendar">
      <h2>Lịch của con</h2>
      <MonthCalendar compact items={calendarItems(data.tasks, data.exams, data.notes, (ms) => fmtVn(ms).slice(0, 5))} />
    </section>
  );
}

/** MY DAILY LEARNING: nhiệm vụ bố mẹ giao cho con (chỉ của chính con), cập nhật trực tiếp */
export function MyDaily({ data }: { s: Student; data: KidData }) {
  const { tasks, exams, err } = data;
  const [showDone, setShowDone] = useState(false);
  if (err) return <p className="err">Chưa tải được nhiệm vụ ({err}).</p>;
  if (!tasks) return null;
  const soon = exams.filter((e) => !e.cancelled && e.at > Date.now() && daysUntil(e.at) <= (e.remindDays ?? 3));
  const g = groupTasks(tasks);
  const finished = [...g.waiting, ...g.submitted, ...g.done].sort((a, b) => (b.submittedAt ?? b.updatedAt) - (a.submittedAt ?? a.updatedAt));
  const nothing = g.today.length + g.overdue.length + g.upcoming.length === 0;
  return (
    <section data-testid="my-daily">
      <h2>MY DAILY LEARNING</h2>
      {soon.length > 0 && (
        <div style={{ marginTop: 6 }} data-testid="exam-soon">
          <h3>Sắp kiểm tra</h3>
          <div className="grid g2">
            {soon.map((e) => {
              const d = daysUntil(e.at);
              return (
                <div key={e.id} className="card taskcard" style={{ borderLeftColor: e.subjectColor }}>
                  <div className="countdown">{d === 0 ? 'Hôm nay' : d === 1 ? 'Ngày mai' : `Còn ${d} ngày`}</div>
                  <b>
                    📝 {kindLabel(e.kind)}: {e.subjectName}
                  </b>
                  <div className="tiny">{fmtVn(e.at)}</div>
                  {e.note && <div className="small">{e.note}</div>}
                  <div className="tiny">Con ôn từ từ, ngủ đủ giấc là được nhé.</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {nothing && soon.length === 0 && <p className="muted">Hôm nay con chưa có nhiệm vụ nào bố mẹ giao. Con có thể chọn một phân hệ bên dưới để khám phá.</p>}
      {g.overdue.length > 0 && <Group title="Cần làm tiếp" note="Không sao cả, con làm tiếp khi sẵn sàng nhé." list={g.overdue} />}
      {g.today.length > 0 && <Group title="Hôm nay" list={g.today} />}
      {g.upcoming.length > 0 && <Group title="Sắp tới" list={g.upcoming} />}
      {finished.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <button className="btn ghost sm" onClick={() => setShowDone(!showDone)}>
            {showDone ? 'Ẩn' : 'Xem'} bài con đã nộp ({finished.length})
          </button>
          {showDone && <Group title="Đã nộp" list={finished} />}
        </div>
      )}
    </section>
  );
}

function Group({ title, note, list }: { title: string; note?: string; list: Task[] }) {
  return (
    <div style={{ marginTop: 14 }}>
      <h3>{title}</h3>
      {note && <p className="tiny">{note}</p>}
      <div className="grid g2">
        {list.map((t) => (
          <KidTask key={t.id} t={t} />
        ))}
      </div>
    </div>
  );
}

function KidTask({ t }: { t: Task }) {
  const [note, setNote] = useState(t.studentNote);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [open, setOpen] = useState(false);
  const canAct = t.status === 'assigned' || t.status === 'in_progress';
  const act = async (a: 'start' | 'submit' | 'note') => {
    setBusy(true);
    setErr('');
    try {
      await studentStep(t, a, note);
    } catch (e) {
      setErr((e as { code?: string }).code || String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="card stack taskcard" style={{ borderLeftColor: t.subjectColor }} data-testid="kid-task">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="tiny">
          <b style={{ color: t.subjectColor }}>{t.subjectName}</b>
          {t.priority === 'high' ? ' · ' + prioLabel(t.priority) : ''}
        </span>
        <StatusBadge t={t} kid />
      </div>
      <h3 style={{ margin: 0 }}>{t.title}</h3>
      <div className="tiny">
        Hạn: {fmtVn(t.deadline)}
        {t.estMinutes ? ` · khoảng ${t.estMinutes} phút` : ''} · giao ngày {fmtDate(t.assignDate)}
      </div>
      {t.parentMessage && <div className="note small">💬 {t.parentMessage}</div>}
      {t.parentFeedback && <div className="note small">Bố mẹ nhận xét: {t.parentFeedback}</div>}
      <button className="btn ghost sm" style={{ alignSelf: 'start' }} onClick={() => setOpen(!open)}>
        {open ? 'Thu gọn' : 'Xem nội dung'}
      </button>
      {open && (
        <>
          {t.content && <div className="small pre">{t.content}</div>}
          {(t.links ?? []).length > 0 && (
            <div className="small">
              Tài liệu bố mẹ gửi:
              {t.links.map((l) => (
                <div key={l}>
                  <a href={l} target="_blank" rel="noopener noreferrer">
                    {l}
                  </a>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      <Attachments t={t} editable={canAct} />
      {canAct && (
        <>
          <input type="text" aria-label="Ghi chú của con" placeholder="Con muốn nhắn gì với bố mẹ? (không bắt buộc)" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="row">
            {t.status === 'assigned' && (
              <button className="btn soft" disabled={busy} onClick={() => act('start')}>
                Bắt đầu
              </button>
            )}
            <button className="btn" disabled={busy} onClick={() => act('submit')}>
              {t.needsReview ? 'Nộp cho bố mẹ xem' : 'Con làm xong rồi'}
            </button>
            {note !== t.studentNote && (
              <button className="btn ghost sm" disabled={busy} onClick={() => act('note')}>
                Lưu ghi chú
              </button>
            )}
          </div>
        </>
      )}
      {err && <p className="err">Chưa lưu được ({err}).</p>}
    </div>
  );
}
