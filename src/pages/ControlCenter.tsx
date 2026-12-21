import { Attachments } from '../components/Attachments';
import { ReaderAccounts } from '../components/ReaderAccounts';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/Brand';
import { MonthCalendar } from '../components/MonthCalendar';
import { EXAM_KINDS, addExam, addNote, calendarItems, daysUntil, kindLabel, updateExam, updateNote, watchExams, watchNotes, type CalNote, type Exam, type ExamKind } from '../lib/calendar';
import { listStudents } from '../lib/data';
import type { Student } from '../lib/model';
import {
  ACTION_LABEL,
  CATEGORIES,
  FIELD_LABEL,
  PRIORITIES,
  STATUS_LABEL,
  addDays,
  assignTask,
  catLabel,
  discardDraft,
  fmtDate,
  fmtValue,
  fmtVn,
  groupTasks,
  listAudit,
  listHistory,
  msToVnParts,
  parentUpdateMany,
  parentUpdateTask,
  pickFields,
  prioLabel,
  saveDraft,
  saveSubject,
  seedSubjects,
  shownStatus,
  transferTask,
  vnToMs,
  vnToday,
  watchDrafts,
  watchSubjects,
  watchTasks,
  type Assignment,
  type Category,
  type HistoryEntry,
  type Priority,
  type Subject,
  type Task,
  type TaskFields,
} from '../lib/tasks';
import { ParentGate } from './Parent';

type Tab = 'overview' | 'tasks' | 'new' | 'drafts' | 'exams' | 'calendar' | 'subjects' | 'history';
const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'tasks', label: 'Nhiệm vụ' },
  { id: 'new', label: 'ADD NEW TASK' },
  { id: 'drafts', label: 'Bản nháp' },
  { id: 'exams', label: 'Lịch thi' },
  { id: 'calendar', label: 'Lịch tháng' },
  { id: 'subjects', label: 'Môn học' },
  { id: 'history', label: 'Lịch sử' },
];

export function ControlCenterPage() {
  return <ParentGate>{(fid) => <Center fid={fid} />}</ParentGate>;
}

const errText = (e: unknown) => (e as { code?: string; message?: string })?.code || (e as Error)?.message || String(e);

function Center({ fid }: { fid: string }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [students, setStudents] = useState<Student[] | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Record<string, Task[]>>({});
  const [drafts, setDrafts] = useState<Assignment[]>([]);
  const [exams, setExams] = useState<Record<string, Exam[]>>({});
  const [notes, setNotes] = useState<Record<string, CalNote[]>>({});
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState<{ init?: Partial<TaskFields> & { slugs?: string[] }; draftId?: string; key: number }>({ key: 0 });
  const [openTask, setOpenTask] = useState<{ sid: string; tid: string } | null>(null);
  const [flash, setFlash] = useState('');

  useEffect(() => {
    listStudents(fid).then(setStudents).catch((e) => setErr(errText(e)));
    const u1 = watchSubjects(fid, setSubjects, (e) => setErr(errText(e)));
    const u2 = watchDrafts(fid, setDrafts, (e) => setErr(errText(e)));
    return () => (u1(), u2());
  }, [fid]);
  useEffect(() => {
    if (!students) return;
    const onE = (e: Error) => setErr(errText(e));
    const uns = students.flatMap((s) => [
      watchTasks(s.id, (l) => setTasks((m) => ({ ...m, [s.id]: l })), onE),
      watchExams(s.id, (l) => setExams((m) => ({ ...m, [s.id]: l })), onE),
      watchNotes(s.id, (l) => setNotes((m) => ({ ...m, [s.id]: l })), onE),
    ]);
    return () => uns.forEach((u) => u());
  }, [students]);

  const all = useMemo(() => Object.values(tasks).flat(), [tasks]);
  const byId = (sid: string) => students?.find((s) => s.id === sid);
  const current = openTask ? tasks[openTask.sid]?.find((t) => t.id === openTask.tid) : undefined;

  const startNew = (init?: Partial<TaskFields> & { slugs?: string[] }, draftId?: string) => {
    setEditing({ init, draftId, key: Date.now() });
    setTab('new');
    window.scrollTo(0, 0);
  };
  const say = (m: string) => {
    setFlash(m);
    setTimeout(() => setFlash(''), 5000);
  };

  if (!students) return <p className="muted">{err ? 'Lỗi: ' + err : 'Đang mở…'}</p>;
  if (students.length === 0)
    return (
      <p className="note">
        Chưa có hồ sơ con nào. Bố mẹ tạo tài khoản cho các con ở <Link to="/parent">Parent Dashboard</Link> trước.
      </p>
    );

  return (
    <>
      <section className="hero">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h1>Parent Control Center</h1>
          <Link className="btn ghost sm" to="/parent">
            Về Parent Dashboard
          </Link>
        </div>
        <p className="muted">Bố mẹ giao và theo dõi nhiệm vụ cho từng con. Mỗi con nhận một bản riêng; không so sánh các con với nhau.</p>
      </section>
      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={'tab' + (tab === t.id ? ' on' : '')} onClick={() => {
              if (t.id === 'new') startNew();
              else {
                if (t.id === 'tasks') setOpenTask(null);
                setTab(t.id);
              }
            }}>
            {t.label}
            {t.id === 'drafts' && drafts.length > 0 ? ` (${drafts.length})` : ''}
          </button>
        ))}
      </nav>
      {err && <p className="err">Lỗi: {err}</p>}
      {flash && <p className="note" role="status">{flash}</p>}

      {tab === 'overview' && <Overview students={students} tasks={tasks} exams={exams} onOpen={(t) => (setOpenTask({ sid: t.sid, tid: t.id }), setTab('tasks'))} />}
      {tab === 'overview' && <ReaderAccounts fid={fid} />}
      {tab === 'tasks' && (
        <TasksTab
          students={students}
          subjects={subjects}
          all={all}
          current={current}
          onOpen={(t) => setOpenTask(t ? { sid: t.sid, tid: t.id } : null)}
          siblings={(t) => all.filter((x) => x.assignmentId === t.assignmentId && x.id !== t.id && x.status !== 'cancelled')}
          onDuplicate={(t) => {
            startNew({ ...pickFields(t), slugs: [t.slug], title: t.title + ' (bản sao)' });
            say('Đã tạo bản sao ở dạng bản nháp. Sửa rồi bấm "Lưu nháp" hoặc "Giao nhiệm vụ".');
          }}
          nameOf={(sid) => byId(sid)?.displayName ?? sid}
          say={say}
        />
      )}
      {tab === 'new' && (
        <TaskForm
          key={editing.key}
          fid={fid}
          students={students}
          subjects={subjects}
          init={editing.init}
          draftId={editing.draftId}
          onDone={(m) => {
            say(m);
            setTab(m.startsWith('Đã giao') ? 'tasks' : 'drafts');
          }}
        />
      )}
      {tab === 'drafts' && (
        <Drafts
          drafts={drafts}
          students={students}
          onOpen={(d) => startNew({ ...pickFields(d), slugs: d.slugs }, d.id)}
          onDiscard={(d) => discardDraft(fid, d.id).then(() => say('Đã bỏ bản nháp.')).catch((e) => setErr(errText(e)))}
        />
      )}
      {tab === 'exams' && <ExamsTab fid={fid} students={students} subjects={subjects} exams={Object.values(exams).flat()} nameOf={(sid) => byId(sid)?.displayName ?? sid} say={say} />}
      {tab === 'calendar' && (
        <CalendarTab fid={fid} students={students} tasks={tasks} exams={exams} notes={notes} nameOf={(sid) => byId(sid)?.displayName ?? sid} say={say} />
      )}
      {tab === 'subjects' && <Subjects fid={fid} students={students} subjects={subjects} tasks={all} />}
      {tab === 'history' && <HistoryTab fid={fid} all={all} nameOf={(sid) => byId(sid)?.displayName ?? sid} />}
    </>
  );
}

/* ---------------- Tổng quan ---------------- */
function Overview({ students, tasks, exams, onOpen }: { students: Student[]; tasks: Record<string, Task[]>; exams: Record<string, Exam[]>; onOpen: (t: Task) => void }) {
  return (
    <div className="grid g3">
      {students.map((s) => {
        const g = groupTasks(tasks[s.id] ?? []);
        const box = (title: string, list: Task[], tone = '') => (
          <div>
            <div className="small">
              <b>{title}</b> <span className={'badge ' + tone}>{list.length}</span>
            </div>
            {list.slice(0, 4).map((t) => (
              <button key={t.id} className="linkish" onClick={() => onOpen(t)}>
                <span className="dot" style={{ background: t.subjectColor }} /> {t.title}
                <span className="tiny"> · {fmtVn(t.deadline)}</span>
              </button>
            ))}
          </div>
        );
        return (
          <div key={s.id} className="card stack" data-testid={'overview-' + s.slug}>
            <div className="profile">
              <Avatar name={s.displayName} color={s.color} size={44} />
              <div className="name">{s.displayName}</div>
            </div>
            {(() => {
              const nx = (exams[s.id] ?? []).find((e) => !e.cancelled && e.at > Date.now());
              return nx ? (
                <div className="note small">
                  📝 Sắp thi: <b>{kindLabel(nx.kind)} {nx.subjectName}</b> · {fmtVn(nx.at)} (còn {daysUntil(nx.at)} ngày)
                </div>
              ) : null;
            })()}
            {box('Hôm nay', g.today)}
            {box('Sắp tới', g.upcoming)}
            {box('Quá hạn, cần làm tiếp', g.overdue, g.overdue.length ? 'bad' : '')}
            {box('Chờ bố mẹ kiểm tra', g.waiting, g.waiting.length ? 'brand' : '')}
            <div className="tiny">
              Con đã nộp: {g.submitted.length} · Hoàn thành: {g.done.length}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Form ADD NEW TASK ---------------- */
function TaskForm({
  fid,
  students,
  subjects,
  init,
  draftId,
  onDone,
}: {
  fid: string;
  students: Student[];
  subjects: Subject[];
  init?: Partial<TaskFields> & { slugs?: string[] };
  draftId?: string;
  onDone: (msg: string) => void;
}) {
  const today = vnToday();
  const dl = init?.deadline ? msToVnParts(init.deadline) : { date: addDays(today, 1), time: '20:00' };
  const [slugs, setSlugs] = useState<string[]>(init?.slugs ?? []);
  const [category, setCategory] = useState<Category>(init?.category ?? 'chinh-khoa');
  const [subjectId, setSubjectId] = useState(init?.subjectId ?? '');
  const [assignDate, setAssignDate] = useState(init?.assignDate ?? today);
  const [dDate, setDDate] = useState(dl.date);
  const [dTime, setDTime] = useState(dl.time);
  const [title, setTitle] = useState(init?.title ?? '');
  const [content, setContent] = useState(init?.content ?? '');
  const [parentMessage, setParentMessage] = useState(init?.parentMessage ?? '');
  const [priority, setPriority] = useState<Priority>(init?.priority ?? 'normal');
  const [estMinutes, setEst] = useState(String(init?.estMinutes ?? 30));
  const [notes, setNotes] = useState(init?.notes ?? '');
  const [needsReview, setNeedsReview] = useState(init?.needsReview ?? true);
  const [links, setLinks] = useState((init?.links ?? []).join('\n'));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const usable = subjects.filter((s) => s.active && s.category === category && (slugs.length === 0 || slugs.some((x) => s.students.includes(x))));
  const subj = subjects.find((s) => s.id === subjectId);
  const chosen = students.filter((s) => slugs.includes(s.slug));

  const fields = (): TaskFields => ({
    category,
    subjectId,
    subjectName: subj?.name ?? '',
    subjectColor: subj?.color ?? '#7d87a3',
    assignDate,
    deadline: vnToMs(dDate, dTime),
    title: title.trim(),
    content: content.trim(),
    parentMessage: parentMessage.trim(),
    priority,
    estMinutes: Math.max(0, Math.round(Number(estMinutes) || 0)),
    notes: notes.trim(),
    needsReview,
    links: links
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean),
  });

  const problems = () => {
    const p: string[] = [];
    if (chosen.length === 0) p.push('chọn ít nhất một con');
    if (!subjectId) p.push('chọn môn học');
    if (!title.trim()) p.push('nhập tiêu đề');
    if (!dDate) p.push('chọn deadline');
    else if (vnToMs(dDate, dTime) < vnToMs(assignDate, '00:00')) p.push('deadline phải sau ngày giao');
    return p;
  };

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    setErr('');
    try {
      await fn();
      onDone(msg);
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card stack" style={{ maxWidth: 820 }}>
      <h2>{draftId ? 'Tiếp tục bản nháp' : 'ADD NEW TASK'}</h2>
      <div>
        <label>Giao cho</label>
        <div className="row">
          {students.map((s) => (
            <label key={s.slug} className={'pick' + (slugs.includes(s.slug) ? ' on' : '')}>
              <input
                type="checkbox"
                checked={slugs.includes(s.slug)}
                onChange={(e) => setSlugs(e.target.checked ? [...slugs, s.slug] : slugs.filter((x) => x !== s.slug))}
              />
              {s.displayName}
            </label>
          ))}
        </div>
        {chosen.length > 1 && <p className="tiny">Mỗi con sẽ nhận một bản riêng; tiến độ của con này không ảnh hưởng con kia.</p>}
      </div>
      <div className="grid g2">
        <div>
          <label htmlFor="f-cat">Phân loại</label>
          <select id="f-cat" value={category} onChange={(e) => (setCategory(e.target.value as Category), setSubjectId(''))}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-subj">Môn học</label>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <select id="f-subj" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">– Chọn môn –</option>
              {usable.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button type="button" className="btn ghost sm" onClick={() => setAdding(!adding)}>
              + Môn mới
            </button>
          </div>
          {usable.length === 0 && <p className="tiny">Chưa có môn {catLabel(category)} cho các con đã chọn. Bấm “+ Môn mới”.</p>}
        </div>
      </div>
      {adding && (
        <SubjectEditor
          fid={fid}
          students={students}
          init={{ category, students: slugs.length ? slugs : students.map((s) => s.slug) }}
          onSaved={(id, cat) => {
            setCategory(cat);
            setSubjectId(id);
            setAdding(false);
          }}
          onCancel={() => setAdding(false)}
        />
      )}
      <div className="grid g3">
        <div>
          <label htmlFor="f-assign">Ngày giao</label>
          <input id="f-assign" type="date" value={assignDate} onChange={(e) => setAssignDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor="f-ddate">Deadline (ngày)</label>
          <input id="f-ddate" type="date" value={dDate} onChange={(e) => setDDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor="f-dtime">Deadline (giờ)</label>
          <input id="f-dtime" type="time" value={dTime} onChange={(e) => setDTime(e.target.value)} />
        </div>
      </div>
      <div>
        <label htmlFor="f-title">Tiêu đề nhiệm vụ</label>
        <input id="f-title" type="text" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label htmlFor="f-content">Nội dung chi tiết</label>
        <textarea id="f-content" maxLength={10000} value={content} onChange={(e) => setContent(e.target.value)} />
      </div>
      <div>
        <label htmlFor="f-msg">Lời nhắn của bố mẹ</label>
        <input id="f-msg" type="text" maxLength={500} value={parentMessage} onChange={(e) => setParentMessage(e.target.value)} />
      </div>
      <div className="grid g3">
        <div>
          <label htmlFor="f-prio">Mức độ ưu tiên</label>
          <select id="f-prio" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            {PRIORITIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-est">Thời gian dự kiến (phút)</label>
          <input id="f-est" type="number" min={0} max={600} value={estMinutes} onChange={(e) => setEst(e.target.value)} />
        </div>
        <div>
          <label>&nbsp;</label>
          <label className="pick">
            <input type="checkbox" checked={needsReview} onChange={(e) => setNeedsReview(e.target.checked)} /> Cần bố mẹ kiểm tra khi con nộp
          </label>
        </div>
      </div>
      <div>
        <label htmlFor="f-links">Tài liệu đính kèm (liên kết, mỗi dòng một link)</label>
        <textarea id="f-links" style={{ minHeight: 70 }} value={links} onChange={(e) => setLinks(e.target.value)} placeholder="https://drive.google.com/…" />
        <p className="tiny">Tải ảnh và file trực tiếp sẽ có ở đợt 2. Hiện tại dán link (Google Drive, trang sách điện tử…).</p>
      </div>
      <div>
        <label htmlFor="f-notes">Ghi chú bổ sung (chỉ bố mẹ thấy)</label>
        <input id="f-notes" type="text" maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      {err && <p className="err">Chưa lưu được ({err}).</p>}
      {confirm ? (
        <div className="note stack">
          <b>Xem trước</b>
          <div className="small">
            Sẽ tạo {chosen.length} bản riêng: {chosen.map((s) => s.displayName).join(', ')}. Môn {subj?.name} · giao {fmtDate(assignDate)} · deadline {fmtVn(vnToMs(dDate, dTime))} · {prioLabel(priority)}.
          </div>
          <div className="row">
            <button className="btn" disabled={busy} onClick={() => run(() => assignTask(fid, fields(), chosen, draftId), `Đã giao “${title.trim()}” cho ${chosen.map((s) => s.displayName).join(', ')}.`)}>
              Xác nhận giao
            </button>
            <button className="btn ghost" onClick={() => setConfirm(false)}>
              Sửa tiếp
            </button>
          </div>
        </div>
      ) : (
        <div className="row">
          <button
            className="btn ghost"
            disabled={busy || !title.trim()}
            onClick={() => run(() => saveDraft(fid, fields(), slugs, draftId), `Đã lưu bản nháp “${title.trim()}”.`)}
          >
            Lưu nháp
          </button>
          <button
            className="btn"
            disabled={busy}
            onClick={() => {
              const p = problems();
              if (p.length) setErr('Cần ' + p.join(', '));
              else {
                setErr('');
                setConfirm(true);
              }
            }}
          >
            Giao nhiệm vụ
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Bản nháp ---------------- */
function Drafts({ drafts, students, onOpen, onDiscard }: { drafts: Assignment[]; students: Student[]; onOpen: (d: Assignment) => void; onDiscard: (d: Assignment) => void }) {
  if (drafts.length === 0) return <p className="muted">Chưa có bản nháp nào.</p>;
  return (
    <div className="stack">
      {drafts.map((d) => (
        <div key={d.id} className="card row" style={{ justifyContent: 'space-between' }}>
          <div>
            <b>{d.title || '(chưa có tiêu đề)'}</b>
            <div className="tiny">
              {d.subjectName || 'chưa chọn môn'} · {students.filter((s) => d.slugs.includes(s.slug)).map((s) => s.displayName).join(', ') || 'chưa chọn con'} · sửa lúc {fmtVn(d.updatedAt)}
            </div>
          </div>
          <div className="row">
            <button className="btn soft sm" onClick={() => onOpen(d)}>
              Mở
            </button>
            <button className="btn ghost sm" onClick={() => onDiscard(d)}>
              Bỏ nháp
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Danh sách nhiệm vụ ---------------- */
function TasksTab({
  students,
  subjects,
  all,
  current,
  onOpen,
  siblings,
  onDuplicate,
  nameOf,
  say,
}: {
  students: Student[];
  subjects: Subject[];
  all: Task[];
  current?: Task;
  onOpen: (t: Task | null) => void;
  siblings: (t: Task) => Task[];
  onDuplicate: (t: Task) => void;
  nameOf: (sid: string) => string;
  say: (m: string) => void;
}) {
  const [fs, setFs] = useState('');
  const [fsub, setFsub] = useState('');
  const [fcat, setFcat] = useState('');
  const [fst, setFst] = useState('active');
  const list = all
    .filter((t) => !fs || t.slug === fs)
    .filter((t) => !fsub || t.subjectId === fsub)
    .filter((t) => !fcat || t.category === fcat)
    .filter((t) => {
      const st = shownStatus(t);
      if (fst === 'active') return t.status !== 'cancelled' && t.status !== 'completed';
      if (fst === '') return true;
      return st === fst;
    })
    .sort((a, b) => a.deadline - b.deadline);

  if (current) return <TaskDetail key={current.id + current.rev} t={current} students={students} subjects={subjects} siblings={siblings(current)} onBack={() => onOpen(null)} onDuplicate={onDuplicate} nameOf={nameOf} say={say} />;

  return (
    <>
      <div className="row" style={{ marginBottom: 12 }}>
        <select aria-label="Lọc theo con" value={fs} onChange={(e) => setFs(e.target.value)} style={{ width: 'auto' }}>
          <option value="">Cả ba con</option>
          {students.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.displayName}
            </option>
          ))}
        </select>
        <select aria-label="Lọc theo loại" value={fcat} onChange={(e) => setFcat(e.target.value)} style={{ width: 'auto' }}>
          <option value="">Mọi phân loại</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select aria-label="Lọc theo môn" value={fsub} onChange={(e) => setFsub(e.target.value)} style={{ width: 'auto' }}>
          <option value="">Mọi môn</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select aria-label="Lọc theo trạng thái" value={fst} onChange={(e) => setFst(e.target.value)} style={{ width: 'auto' }}>
          <option value="active">Đang mở</option>
          <option value="">Tất cả</option>
          {(['assigned', 'in_progress', 'overdue', 'submitted', 'review', 'completed', 'cancelled'] as const).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>
      {list.length === 0 ? (
        <p className="muted">Không có nhiệm vụ nào khớp bộ lọc.</p>
      ) : (
        <table className="t card" style={{ padding: 0 }}>
          <thead>
            <tr>
              <th>Con</th>
              <th>Nhiệm vụ</th>
              <th>Deadline</th>
              <th>Ưu tiên</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {list.map((t) => (
              <tr key={t.id} className="clickrow" onClick={() => onOpen(t)} data-testid="task-row">
                <td>{nameOf(t.sid)}</td>
                <td>
                  <span className="dot" style={{ background: t.subjectColor }} /> <b>{t.title}</b>
                  <div className="tiny">
                    {t.subjectName} · {catLabel(t.category)}
                  </div>
                </td>
                <td>{fmtVn(t.deadline)}</td>
                <td>{prioLabel(t.priority)}</td>
                <td>
                  <StatusBadge t={t} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export function StatusBadge({ t, kid }: { t: Task; kid?: boolean }) {
  const st = shownStatus(t);
  const tone = st === 'completed' ? 'good' : st === 'overdue' ? (kid ? '' : 'bad') : st === 'review' ? 'brand' : '';
  const label = kid ? ({ assigned: 'Chưa bắt đầu', in_progress: 'Con đang làm', submitted: 'Con đã nộp', review: 'Đã nộp, chờ bố mẹ xem', completed: 'Hoàn thành', overdue: 'Cần làm tiếp', cancelled: 'Đã hủy' } as const)[st] : STATUS_LABEL[st];
  return <span className={'badge ' + tone}>{label}</span>;
}

function TaskDetail({
  t,
  students,
  subjects,
  siblings,
  onBack,
  onDuplicate,
  nameOf,
  say,
}: {
  t: Task;
  students: Student[];
  subjects: Subject[];
  siblings: Task[];
  onBack: () => void;
  onDuplicate: (t: Task) => void;
  nameOf: (sid: string) => string;
  say: (m: string) => void;
}) {
  const dl = msToVnParts(t.deadline);
  const [title, setTitle] = useState(t.title);
  const [content, setContent] = useState(t.content);
  const [parentMessage, setPM] = useState(t.parentMessage);
  const [assignDate, setAssignDate] = useState(t.assignDate);
  const [dDate, setDDate] = useState(dl.date);
  const [dTime, setDTime] = useState(dl.time);
  const [priority, setPriority] = useState<Priority>(t.priority);
  const [estMinutes, setEst] = useState(String(t.estMinutes));
  const [notes, setNotes] = useState(t.notes);
  const [needsReview, setNR] = useState(t.needsReview);
  const [subjectId, setSubjectId] = useState(t.subjectId);
  const [links, setLinks] = useState((t.links ?? []).join('\n'));
  const [applyAll, setApplyAll] = useState(false);
  const [feedback, setFeedback] = useState(t.parentFeedback);
  const [cancelReason, setCancelReason] = useState('');
  const [askCancel, setAskCancel] = useState(false);
  const [moveTo, setMoveTo] = useState('');
  const [history, setHistory] = useState<HistoryEntry[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const closed = t.status === 'cancelled' || t.status === 'completed';

  useEffect(() => {
    listHistory(t.sid, t.id).then(setHistory).catch((e) => setErr(errText(e)));
  }, [t.sid, t.id, t.rev]);

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    setErr('');
    try {
      await fn();
      say(msg);
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const subj = subjects.find((s) => s.id === subjectId);
  const patch = (): Partial<Task> => ({
    title: title.trim(),
    content: content.trim(),
    parentMessage: parentMessage.trim(),
    assignDate,
    deadline: vnToMs(dDate, dTime),
    priority,
    estMinutes: Math.max(0, Math.round(Number(estMinutes) || 0)),
    notes: notes.trim(),
    needsReview,
    subjectId,
    subjectName: subj?.name ?? t.subjectName,
    subjectColor: subj?.color ?? t.subjectColor,
    links: links
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean),
  });
  const others = students.filter((s) => s.id !== t.sid);

  return (
    <div className="stack">
      <button className="btn ghost sm" onClick={onBack}>
        ← Danh sách nhiệm vụ
      </button>
      <div className="card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0 }}>
            <span className="dot" style={{ background: t.subjectColor }} /> {t.title}
          </h2>
          <StatusBadge t={t} />
        </div>
        <div className="small muted">
          Của <b>{nameOf(t.sid)}</b> · {t.subjectName} · {catLabel(t.category)} · giao {fmtDate(t.assignDate)} · deadline {fmtVn(t.deadline)}
          {t.cancelReason ? ' · ' + t.cancelReason : ''}
        </div>
        {t.studentNote && (
          <div className="note">
            <b>Ghi chú của con:</b> {t.studentNote}
          </div>
        )}
        <Attachments t={t} editable={false} />

        {(t.status === 'review' || t.status === 'submitted') && (
          <div className="card stack" style={{ background: '#f8f7ff' }}>
            <h3>Kiểm tra bài của con</h3>
            <label htmlFor="d-fb">Nhận xét của bố mẹ (con sẽ thấy)</label>
            <input id="d-fb" type="text" maxLength={1000} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            <div className="row">
              <button
                className="btn"
                disabled={busy}
                onClick={() => run(() => parentUpdateTask(t, { status: 'completed', completedAt: Date.now(), parentFeedback: feedback.trim() }, 'complete'), 'Đã xác nhận hoàn thành.')}
              >
                Xác nhận hoàn thành
              </button>
              <button
                className="btn ghost"
                disabled={busy}
                onClick={() => run(() => parentUpdateTask(t, { status: 'in_progress', parentFeedback: feedback.trim() }, 'return'), 'Đã trả lại để con làm tiếp.')}
              >
                Trả lại để con làm tiếp
              </button>
            </div>
          </div>
        )}
      </div>

      {!closed && (
        <div className="card stack">
          <h3>Sửa nhiệm vụ</h3>
          <div>
            <label htmlFor="d-title">Tiêu đề</label>
            <input id="d-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label htmlFor="d-content">Nội dung chi tiết</label>
            <textarea id="d-content" value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
          <div>
            <label htmlFor="d-msg">Lời nhắn của bố mẹ</label>
            <input id="d-msg" type="text" value={parentMessage} onChange={(e) => setPM(e.target.value)} />
          </div>
          <div className="grid g3">
            <div>
              <label htmlFor="d-assign">Ngày giao</label>
              <input id="d-assign" type="date" value={assignDate} onChange={(e) => setAssignDate(e.target.value)} />
            </div>
            <div>
              <label htmlFor="d-ddate">Deadline (ngày)</label>
              <input id="d-ddate" type="date" value={dDate} onChange={(e) => setDDate(e.target.value)} />
            </div>
            <div>
              <label htmlFor="d-dtime">Deadline (giờ)</label>
              <input id="d-dtime" type="time" value={dTime} onChange={(e) => setDTime(e.target.value)} />
            </div>
            <div>
              <label htmlFor="d-prio">Ưu tiên</label>
              <select id="d-prio" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                {PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="d-subj">Môn</label>
              <select id="d-subj" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                {subjects
                  .filter((s) => (s.active && s.category === t.category) || s.id === t.subjectId)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label htmlFor="d-est">Dự kiến (phút)</label>
              <input id="d-est" type="number" value={estMinutes} onChange={(e) => setEst(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="d-links">Liên kết đính kèm</label>
            <textarea id="d-links" style={{ minHeight: 60 }} value={links} onChange={(e) => setLinks(e.target.value)} />
          </div>
          <div>
            <label htmlFor="d-notes">Ghi chú bổ sung</label>
            <input id="d-notes" type="text" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <label className="pick">
            <input type="checkbox" checked={needsReview} onChange={(e) => setNR(e.target.checked)} /> Cần bố mẹ kiểm tra khi con nộp
          </label>
          {siblings.length > 0 && (
            <label className="pick">
              <input type="checkbox" checked={applyAll} onChange={(e) => setApplyAll(e.target.checked)} /> Áp dụng cho cả bản của {siblings.map((s) => nameOf(s.sid)).join(', ')} (giao cùng lần)
            </label>
          )}
          <div className="row">
            <button
              className="btn"
              disabled={busy || !title.trim()}
              onClick={() =>
                run(async () => {
                  const p = patch();
                  await parentUpdateTask(t, p);
                  if (applyAll) {
                    // Chỉ áp dụng phần nội dung chung; trạng thái của từng con giữ nguyên
                    await parentUpdateMany(siblings, p);
                  }
                }, 'Đã lưu thay đổi' + (applyAll ? ' cho các bản cùng lần giao.' : '.'))
              }
            >
              Lưu thay đổi
            </button>
          </div>
        </div>
      )}

      <div className="card stack">
        <h3>Thao tác khác</h3>
        <div className="row">
          <button className="btn soft sm" onClick={() => onDuplicate(t)}>
            Nhân bản
          </button>
          {!closed && (
            <>
              <select aria-label="Chuyển sang con" value={moveTo} onChange={(e) => setMoveTo(e.target.value)} style={{ width: 'auto' }}>
                <option value="">Chuyển sang…</option>
                {others.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.displayName}
                  </option>
                ))}
              </select>
              <button
                className="btn ghost sm"
                disabled={!moveTo || busy}
                onClick={() => {
                  const to = students.find((s) => s.id === moveTo)!;
                  run(() => transferTask(t, to, nameOf(t.sid)), `Đã chuyển nhiệm vụ sang ${to.displayName}. Bản của ${nameOf(t.sid)} chuyển sang “Đã hủy”.`);
                }}
              >
                Chuyển
              </button>
              <button className="btn ghost sm" onClick={() => setAskCancel(!askCancel)}>
                Hủy nhiệm vụ
              </button>
            </>
          )}
        </div>
        {askCancel && !closed && (
          <div className="row">
            <input type="text" aria-label="Lý do hủy" placeholder="Lý do hủy (không bắt buộc)" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} style={{ maxWidth: 360 }} />
            <button
              className="btn sm"
              style={{ background: 'var(--bad)' }}
              disabled={busy}
              onClick={() => run(() => parentUpdateTask(t, { status: 'cancelled', cancelReason: cancelReason.trim() || 'Bố mẹ hủy' }, 'cancel', cancelReason.trim()), 'Đã hủy nhiệm vụ (vẫn giữ trong lịch sử).')}
            >
              Xác nhận hủy
            </button>
          </div>
        )}
        {err && <p className="err">Chưa thực hiện được ({err}).</p>}
      </div>

      <div className="card">
        <h3>Lịch sử thay đổi</h3>
        {!history ? <p className="muted small">Đang tải…</p> : <HistoryList list={history} nameOf={nameOf} />}
      </div>
    </div>
  );
}

function HistoryList({ list, nameOf, showTask }: { list: HistoryEntry[]; nameOf: (sid: string) => string; showTask?: boolean }) {
  if (list.length === 0) return <p className="muted small">Chưa có thay đổi nào.</p>;
  return (
    <ul className="hist">
      {list.map((h) => (
        <li key={h.sid + h.tid + h.id}>
          <div className="small">
            <b>{ACTION_LABEL[h.action] ?? h.action}</b> · {h.by === 'parent' ? 'Bố mẹ' : nameOf(h.sid)} · {fmtVn(h.at)}
            {showTask && (
              <>
                {' '}
                · “{h.title}” của {nameOf(h.sid)}
              </>
            )}
            {h.reason ? ' · ' + h.reason : ''}
          </div>
          {h.changes.length > 0 && (
            <div className="tiny">
              {h.changes.map((c) => (
                <div key={c.field}>
                  {FIELD_LABEL[c.field] ?? c.field}: {fmtValue(c.field, c.from)} → {fmtValue(c.field, c.to)}
                </div>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Môn học ---------------- */
function SubjectEditor({
  fid,
  students,
  init,
  onSaved,
  onCancel,
}: {
  fid: string;
  students: Student[];
  init?: Partial<Subject>;
  onSaved: (id: string, cat: Category) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(init?.name ?? '');
  const [category, setCategory] = useState<Category>(init?.category ?? 'chinh-khoa');
  const [color, setColor] = useState(init?.color ?? '#5b7cfa');
  const [slugs, setSlugs] = useState<string[]>(init?.students ?? students.map((s) => s.slug));
  const [active, setActive] = useState(init?.active ?? true);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="card stack" style={{ background: '#fafbff' }} data-testid="subject-editor">
      <div className="grid g3">
        <div>
          <label htmlFor="s-name">Tên môn</label>
          <input id="s-name" type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="s-cat">Phân loại</label>
          <select id="s-cat" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="s-color">Màu nhận diện</label>
          <input id="s-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ height: 46, width: 80, padding: 4 }} />
        </div>
      </div>
      <div className="row">
        <span className="small">Dành cho:</span>
        {students.map((s) => (
          <label key={s.slug} className={'pick' + (slugs.includes(s.slug) ? ' on' : '')}>
            <input type="checkbox" checked={slugs.includes(s.slug)} onChange={(e) => setSlugs(e.target.checked ? [...slugs, s.slug] : slugs.filter((x) => x !== s.slug))} />
            {s.displayName}
          </label>
        ))}
        {init?.id && (
          <label className="pick">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Đang sử dụng
          </label>
        )}
      </div>
      {err && <p className="err">{err}</p>}
      <div className="row">
        <button
          type="button"
          className="btn sm"
          disabled={busy || !name.trim()}
          onClick={async () => {
            setBusy(true);
            try {
              const id = await saveSubject(fid, { id: init?.id, name, category, color, students: slugs, active }, init?.id ? (init as Subject) : undefined);
              onSaved(id, category);
            } catch (e) {
              setErr('Chưa lưu được (' + errText(e) + ')');
            } finally {
              setBusy(false);
            }
          }}
        >
          Lưu môn
        </button>
        <button type="button" className="btn ghost sm" onClick={onCancel}>
          Thôi
        </button>
      </div>
    </div>
  );
}

function Subjects({ fid, students, subjects, tasks }: { fid: string; students: Student[]; subjects: Subject[]; tasks: Task[] }) {
  const [edit, setEdit] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const used = (id: string) => tasks.filter((t) => t.subjectId === id).length;
  return (
    <div className="stack">
      {subjects.length === 0 && (
        <div className="note stack">
          <div>Chưa có môn học nào. Bố mẹ có thể tạo nhanh danh mục gợi ý rồi sửa tùy ý, hoặc tự thêm từng môn.</div>
          <button
            className="btn soft sm"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              seedSubjects(fid, students)
                .catch((e) => setErr(errText(e)))
                .finally(() => setBusy(false));
            }}
          >
            Tạo danh mục gợi ý
          </button>
        </div>
      )}
      {err && <p className="err">{err}</p>}
      {edit === 'new' ? (
        <SubjectEditor fid={fid} students={students} onSaved={() => setEdit(null)} onCancel={() => setEdit(null)} />
      ) : (
        <button className="btn sm" style={{ alignSelf: 'start' }} onClick={() => setEdit('new')}>
          + Thêm môn học
        </button>
      )}
      {CATEGORIES.map((c) => {
        const list = subjects.filter((s) => s.category === c.id);
        if (list.length === 0) return null;
        return (
          <div key={c.id}>
            <h3>{c.label}</h3>
            <div className="stack">
              {list.map((s) =>
                edit === s.id ? (
                  <SubjectEditor key={s.id} fid={fid} students={students} init={s} onSaved={() => setEdit(null)} onCancel={() => setEdit(null)} />
                ) : (
                  <div key={s.id} className="card row" style={{ justifyContent: 'space-between', opacity: s.active ? 1 : 0.6 }} data-testid="subject-row">
                    <div>
                      <span className="dot" style={{ background: s.color }} /> <b>{s.name}</b> {!s.active && <span className="badge">Tạm ngừng</span>}
                      <div className="tiny">
                        {students.filter((x) => s.students.includes(x.slug)).map((x) => x.displayName).join(', ') || 'Chưa gán cho con nào'} · {used(s.id)} nhiệm vụ
                      </div>
                    </div>
                    <div className="row">
                      <button className="btn ghost sm" onClick={() => setEdit(s.id)}>
                        Sửa
                      </button>
                      <button
                        className="btn ghost sm"
                        onClick={() => saveSubject(fid, { ...s, active: !s.active }, s).catch((e) => setErr(errText(e)))}
                      >
                        {s.active ? 'Tạm ngừng' : 'Kích hoạt lại'}
                      </button>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        );
      })}
      <p className="tiny">Môn học không xóa được, để giữ nguyên lịch sử các nhiệm vụ cũ. Môn tạm ngừng không hiện khi giao bài mới.</p>
    </div>
  );
}

/* ---------------- Lịch sử chung ---------------- */
function HistoryTab({ fid, all, nameOf }: { fid: string; all: Task[]; nameOf: (sid: string) => string }) {
  const [list, setList] = useState<HistoryEntry[] | null>(null);
  const [aud, setAud] = useState<Awaited<ReturnType<typeof listAudit>>>([]);
  const [err, setErr] = useState('');
  const key = all.map((t) => t.id + t.rev).join();
  useEffect(() => {
    const recent = [...all].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 40);
    Promise.all(recent.map((t) => listHistory(t.sid, t.id)))
      .then((r) => setList(r.flat().sort((a, b) => b.at - a.at).slice(0, 150)))
      .catch((e) => setErr(errText(e)));
    listAudit(fid).then(setAud).catch(() => setAud([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fid, key]);
  const AUD: Record<string, string> = { 'subject-add': 'Thêm môn', 'subject-edit': 'Sửa môn', 'subject-seed': 'Tạo danh mục gợi ý' };
  return (
    <div className="grid g2">
      <div className="card">
        <h3>Nhiệm vụ (40 nhiệm vụ thay đổi gần nhất)</h3>
        {err && <p className="err">{err}</p>}
        {!list ? <p className="muted small">Đang tải…</p> : <HistoryList list={list} nameOf={nameOf} showTask />}
      </div>
      <div className="card">
        <h3>Môn học</h3>
        {aud.length === 0 ? (
          <p className="muted small">Chưa có thay đổi nào.</p>
        ) : (
          <ul className="hist">
            {aud.slice(0, 100).map((a, i) => (
              <li key={i} className="small">
                <b>{AUD[a.action] ?? a.action}</b> · {fmtVn(a.at)}
                <div className="tiny">
                  {a.changes.map((c) => (
                    <div key={c.field}>
                      {FIELD_LABEL[c.field] ?? c.field}: {fmtValue(c.field, c.from)} → {fmtValue(c.field, c.to)}
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ---------------- Lịch thi ---------------- */
function ExamsTab({ fid, students, subjects, exams, nameOf, say }: { fid: string; students: Student[]; subjects: Subject[]; exams: Exam[]; nameOf: (sid: string) => string; say: (m: string) => void }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [kind, setKind] = useState<ExamKind>('cuoi-ky');
  const [date, setDate] = useState(addDays(vnToday(), 7));
  const [time, setTime] = useState('08:00');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [scoring, setScoring] = useState<string | null>(null);
  const [score, setScore] = useState('');
  const [scoreNote, setScoreNote] = useState('');
  const [showPast, setShowPast] = useState(false);
  const chosen = students.filter((s) => slugs.includes(s.slug));
  const subj = subjects.find((s) => s.id === subjectId);
  const now = Date.now();
  const live = exams.filter((e) => !e.cancelled);
  const upcoming = live.filter((e) => e.at >= now - 3 * 3600_000).sort((a, b) => a.at - b.at);
  const pastAll = live.filter((e) => e.at < now - 3 * 3600_000).sort((a, b) => b.at - a.at);
  const waitingResult = pastAll.filter((e) => !e.score && !e.scoreNote);
  const past = pastAll.filter((e) => e.score || e.scoreNote);
  const save = async () => {
    if (!chosen.length || !subj) return setErr('Cần chọn con và môn');
    setBusy(true);
    setErr('');
    try {
      await addExam(fid, chosen, { subjectId, subjectName: subj.name, subjectColor: subj.color, kind, at: vnToMs(date, time), note: note.trim(), remindDays: 3 });
      say(`Đã thêm lịch ${kindLabel(kind)} ${subj.name} cho ${chosen.map((s) => s.displayName).join(', ')}.`);
      setNote('');
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };
  const row = (e: Exam) => (
    <div key={e.sid + e.id} className="card stack" data-testid="exam-row">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <span className="dot" style={{ background: e.subjectColor }} /> <b>{kindLabel(e.kind)}: {e.subjectName}</b> · {nameOf(e.sid)}
          <div className="tiny">
            {fmtVn(e.at)}
            {e.at > now ? ` · còn ${daysUntil(e.at)} ngày` : ''}
            {e.note ? ' · ' + e.note : ''}
          </div>
          {(e.score || e.scoreNote) && (
            <div className="small" style={{ color: '#1f6f4a' }}>
              Kết quả: <b>{e.score || '—'}</b>
              {e.scoreNote ? ' · ' + e.scoreNote : ''}
            </div>
          )}
        </div>
        <div className="row">
          <button className="btn soft sm" onClick={() => (setScoring(e.sid + e.id), setScore(e.score ?? ''), setScoreNote(e.scoreNote ?? ''))}>
            {e.score || e.scoreNote ? 'Sửa kết quả' : 'Nhập kết quả'}
          </button>
          <button className="btn ghost sm" onClick={() => updateExam(e, { cancelled: true }).then(() => say('Đã hủy lịch thi.')).catch((x) => setErr(errText(x)))}>
            Hủy
          </button>
        </div>
      </div>
      {scoring === e.sid + e.id && (
        <div className="row">
          <input type="text" aria-label="Điểm" placeholder="Điểm / giải (ví dụ 9,5 hoặc Giải Nhì)" value={score} onChange={(x) => setScore(x.target.value)} style={{ maxWidth: 260 }} />
          <input type="text" aria-label="Ghi chú kết quả" placeholder="Ghi chú kết quả (ví dụ: Được thi tiếp vòng 8)" value={scoreNote} onChange={(x) => setScoreNote(x.target.value)} style={{ maxWidth: 420 }} />
          <button
            className="btn sm"
            onClick={() =>
              updateExam(e, { score: score.trim(), scoreNote: scoreNote.trim() })
                .then(() => (setScoring(null), say('Đã lưu kết quả. Con sẽ thấy trên lịch của con.')))
                .catch((x) => setErr(errText(x)))
            }
          >
            Lưu kết quả
          </button>
        </div>
      )}
    </div>
  );
  return (
    <div className="stack">
      <div className="card stack" style={{ maxWidth: 820 }}>
        <h2>Thêm lịch thi / kiểm tra</h2>
        <div className="row">
          {students.map((s) => (
            <label key={s.slug} className={'pick' + (slugs.includes(s.slug) ? ' on' : '')}>
              <input type="checkbox" checked={slugs.includes(s.slug)} onChange={(e) => setSlugs(e.target.checked ? [...slugs, s.slug] : slugs.filter((x) => x !== s.slug))} />
              {s.displayName}
            </label>
          ))}
        </div>
        <div className="grid g2">
          <div>
            <label htmlFor="x-subj">Môn</label>
            <select id="x-subj" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">– Chọn môn –</option>
              {subjects
                .filter((s) => s.active && (slugs.length === 0 || slugs.some((x) => s.students.includes(x))))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label htmlFor="x-kind">Loại</label>
            <select id="x-kind" value={kind} onChange={(e) => setKind(e.target.value as ExamKind)}>
              {EXAM_KINDS.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="x-date">Ngày thi</label>
            <input id="x-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label htmlFor="x-time">Giờ</label>
            <input id="x-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <div>
          <label htmlFor="x-note">Ghi chú (phạm vi ôn, phòng thi, cần mang gì…)</label>
          <input id="x-note" type="text" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        {err && <p className="err">{err}</p>}
        <div className="row">
          <button className="btn" disabled={busy} onClick={save}>
            Lưu lịch thi
          </button>
          <span className="tiny">Con sẽ thấy lịch này trên lịch tháng và được nhắc trước 3 ngày.</span>
        </div>
      </div>
      {waitingResult.length > 0 && (
        <>
          <h3>Đã thi, chờ nhập kết quả</h3>
          {waitingResult.map(row)}
        </>
      )}
      <h3>Sắp tới</h3>
      {upcoming.length === 0 ? <p className="muted small">Chưa có lịch thi sắp tới.</p> : upcoming.map(row)}
      {past.length > 0 && (
        <>
          <button className="btn ghost sm" style={{ alignSelf: 'start' }} onClick={() => setShowPast(!showPast)}>
            {showPast ? 'Ẩn' : 'Xem'} các kỳ thi đã có kết quả ({past.length})
          </button>
          {showPast && past.map(row)}
        </>
      )}
    </div>
  );
}

/* ---------------- Lịch tháng của bố mẹ ---------------- */
function CalendarTab({
  fid,
  students,
  tasks,
  exams,
  notes,
  nameOf,
  say,
}: {
  fid: string;
  students: Student[];
  tasks: Record<string, Task[]>;
  exams: Record<string, Exam[]>;
  notes: Record<string, CalNote[]>;
  nameOf: (sid: string) => string;
  say: (m: string) => void;
}) {
  const [who, setWho] = useState('');
  const [date, setDate] = useState(vnToday());
  const [text, setText] = useState('');
  const [slugs, setSlugs] = useState<string[]>(students.map((s) => s.slug));
  const [err, setErr] = useState('');
  const shown = students.filter((s) => !who || s.slug === who);
  const items = shown.flatMap((s) => calendarItems(tasks[s.id] ?? [], exams[s.id] ?? [], notes[s.id] ?? [], (ms) => fmtVn(ms).slice(0, 5)));
  const dayNotes = shown.flatMap((s) => (notes[s.id] ?? []).filter((n) => !n.cancelled && n.date === date));
  return (
    <div className="stack">
      <div className="row">
        <select aria-label="Xem lịch của" value={who} onChange={(e) => setWho(e.target.value)} style={{ width: 'auto' }}>
          <option value="">Cả ba con</option>
          {students.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.displayName}
            </option>
          ))}
        </select>
      </div>
      <MonthCalendar items={items} nameOf={nameOf} onDay={setDate} />
      <div className="card stack" style={{ maxWidth: 820 }}>
        <h3>Ghi chú cho ngày {fmtDate(date)}</h3>
        <p className="tiny">Bấm một ngày trên lịch để chọn. Ghi chú hiện trên lịch của con được chọn.</p>
        <div className="row">
          {students.map((s) => (
            <label key={s.slug} className={'pick' + (slugs.includes(s.slug) ? ' on' : '')}>
              <input type="checkbox" checked={slugs.includes(s.slug)} onChange={(e) => setSlugs(e.target.checked ? [...slugs, s.slug] : slugs.filter((x) => x !== s.slug))} />
              {s.displayName}
            </label>
          ))}
        </div>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <input type="date" aria-label="Ngày ghi chú" value={date} onChange={(e) => setDate(e.target.value)} style={{ maxWidth: 180 }} />
          <input type="text" aria-label="Nội dung ghi chú" maxLength={500} placeholder="Ví dụ: Thứ Bảy học cờ 8h, mang bút chì 2B" value={text} onChange={(e) => setText(e.target.value)} />
          <button
            className="btn sm"
            disabled={!text.trim() || slugs.length === 0}
            onClick={() =>
              addNote(fid, students.filter((s) => slugs.includes(s.slug)), date, text)
                .then(() => (setText(''), say('Đã thêm ghi chú lên lịch.')))
                .catch((e) => setErr(errText(e)))
            }
          >
            Thêm
          </button>
        </div>
        {dayNotes.length > 0 && (
          <ul className="hist">
            {dayNotes.map((n) => (
              <li key={n.sid + n.id} className="row" style={{ justifyContent: 'space-between' }}>
                <span className="small">
                  💬 {n.text} · {nameOf(n.sid)}
                </span>
                <button className="btn ghost sm" onClick={() => updateNote(n, { cancelled: true }).then(() => say('Đã bỏ ghi chú.')).catch((e) => setErr(errText(e)))}>
                  Bỏ
                </button>
              </li>
            ))}
          </ul>
        )}
        {err && <p className="err">{err}</p>}
      </div>
    </div>
  );
}
