import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FIRST_WEEK, LAST_WEEK, PLAN, checkItem, findLesson, lessonItems, openLessons, weeksOf, type RmItem, type RmLesson } from '../content/roadmap';
import { REASONS, reasonLabel, type Student } from '../lib/model';
import { byLesson, listRoadmapProgress, submitRoadmapLesson, type RmAnswer, type RmProgress } from '../lib/roadmap';
import { StudentShell } from './StudentArea';
import { isScratchLesson, scratchOpen } from '../content/tech2/scratch';
import { Rich } from './UmsRun';
import { ShotPicker, Shots } from '../components/ShotPicker';

export function useRoadmapProgress(sid?: string) {
  const [list, setList] = useState<RmProgress[] | null>(null);
  useEffect(() => {
    if (sid) listRoadmapProgress(sid).then(setList).catch(() => setList([]));
  }, [sid]);
  return list;
}

/** Thẻ "Lộ trình Toán" ở cột MY DAILY LEARNING */
export function RoadmapCard({ s }: { s: Student }) {
  const done = useRoadmapProgress(s.id);
  const lessons = openLessons(s.slug, s.roadmapWeek);
  const doneSet = new Set((done ?? []).map((p) => p.lessonId));
  const next = lessons.find((l) => !doneSet.has(l.id));
  const finished = lessons.filter((l) => doneSet.has(l.id)).length;
  return (
    <div className="card stack" data-testid="roadmap-card" style={{ borderColor: '#cfc8ff', marginBottom: 16 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>📘 Lộ trình Toán</h3>
        {s.roadmapWeek ? <span className="badge brand">Đã mở đến tuần {s.roadmapWeek}</span> : null}
      </div>
      {!s.roadmapWeek || lessons.length === 0 ? (
        <p className="small muted">Bố mẹ chưa mở bài theo lộ trình cho con. Khi bố mẹ mở, bài học sẽ hiện ở đây.</p>
      ) : (
        <>
          <div className="small">
            Con đã học <b>{finished}</b>/{lessons.length} bài đã mở
          </div>
          <div className="bar">
            <i style={{ width: `${(finished / lessons.length) * 100}%` }} />
          </div>
          {next ? (
            <Link className="btn" to={'/s/lo-trinh/' + next.id} data-testid="roadmap-next">
              Bài tiếp theo: Tuần {next.week} · {next.title}
            </Link>
          ) : (
            <p className="small">Con đã học hết các bài đã mở. Con có thể làm lại bài bất kỳ với số mới.</p>
          )}
          <Link className="btn ghost sm" to="/s/lo-trinh">
            Xem cả lộ trình
          </Link>
        </>
      )}
    </div>
  );
}

export function RoadmapPage() {
  return <StudentShell back>{(s) => <RoadmapList s={s} />}</StudentShell>;
}

function RoadmapList({ s }: { s: Student }) {
  const done = useRoadmapProgress(s.id);
  const by = byLesson(done ?? []);
  const authored = new Map(weeksOf(s.slug).map((w) => [w.week, w]));
  const weeks = Array.from({ length: LAST_WEEK - FIRST_WEEK + 1 }, (_, i) => FIRST_WEEK + i);
  return (
    <>
      <section className="hero">
        <h1>Lộ trình Toán của {s.displayName}</h1>
        <p className="muted">Mỗi bài gồm phần học, một ví dụ có lời giải, bài luyện và một câu hỏi mở. Con làm theo nhịp của mình, bỏ một ngày cũng không sao.</p>
      </section>
      {weeks.map((n) => {
        const w = authored.get(n);
        const opened = !!s.roadmapWeek && n <= s.roadmapWeek;
        const plan = PLAN[s.slug]?.[n] ?? '';
        if (n === 5)
          return (
            <div key={n} className="card section" style={{ opacity: 0.7 }}>
              <b>Tuần 5</b> · Nghỉ Tết
            </div>
          );
        return (
          <div key={n} className="section">
            <h2>
              Tuần {n}: {w?.title ?? plan}
            </h2>
            {!w && <p className="small muted">Bài của tuần này đang được soạn.</p>}
            {w && !opened && <p className="small muted">Bố mẹ sẽ mở tuần này khi con sẵn sàng.</p>}
            {w && opened && (
              <div className="grid g2">
                {w.lessons.map((l, i) => {
                  const tries = by.get(l.id) ?? [];
                  const last = tries[tries.length - 1];
                  return (
                    <Link key={l.id} to={'/s/lo-trinh/' + l.id} className="card click" data-testid={'lesson-' + l.id}>
                      <div className="row">
                        <span className="tiny">Bài {i + 1} · khoảng {l.minutes} phút</span>
                        {last && (
                          <span className="badge good">
                            ✓ Đã học{tries.length > 1 ? ` ${tries.length} lần` : ''} · {last.correct}/{last.total}
                          </span>
                        )}
                      </div>
                      <h3 style={{ marginTop: 6 }}>{l.title}</h3>
                      <p className="small muted">{l.goal}</p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

export function LessonRunPage() {
  return <StudentShell back>{(s) => <LessonRun s={s} />}</StudentShell>;
}

interface Draft {
  attempt: number;
  step: 'learn' | 'q' | 'open';
  idx: number;
  answers: RmAnswer[];
  startedAt: number;
  openAnswer: string;
  shots?: string[];
}
const draftKey = (sid: string, lid: string) => `minhailab-rm-${sid}-${lid}`;
function loadDraft(sid: string, lid: string): Draft | null {
  try {
    return JSON.parse(localStorage.getItem(draftKey(sid, lid)) || 'null');
  } catch {
    return null;
  }
}

const maxTries = (it: RmItem) => (it.kind === 'mc' && (it.options?.length ?? 0) <= 3 ? 1 : it.kind === 'open' ? 1 : 2);

function LessonRun({ s }: { s: Student }) {
  const { lessonId = '' } = useParams();
  const lesson = findLesson(s.slug, lessonId);
  const opened = !!lesson && (isScratchLesson(lesson.id) ? scratchOpen(s) : !!s.roadmapWeek && lesson.week <= s.roadmapWeek);
  const progress = useRoadmapProgress(s.id);
  if (!lesson) return <p className="muted">Không tìm thấy bài học.</p>;
  if (!opened) return <p className="muted">Bài này chưa được bố mẹ mở.</p>;
  if (!progress) return <p className="muted">Đang mở bài…</p>;
  const attempts = progress.filter((p) => p.lessonId === lesson.id).length;
  return <Runner key={lesson.id} s={s} lesson={lesson} doneBefore={attempts} />;
}

function Runner({ s, lesson, doneBefore }: { s: Student; lesson: RmLesson; doneBefore: number }) {
  const nav = useNavigate();
  const sc = isScratchLesson(lesson.id);
  const tag = sc ? 'AI & TECHNOLOGY · Scratch' : `Tuần ${lesson.week}`;
  const backTo = sc ? '/s/tech/c2' : '/s/lo-trinh';
  const [d, setD] = useState<Draft>(() => {
    const old = loadDraft(s.id, lesson.id);
    // Mở lại bài làm dở: cho con xem lại phần học, nút "Làm tiếp" đưa về đúng câu đang làm
    return old && old.attempt >= doneBefore ? { ...old, step: old.step === 'open' ? 'open' : 'learn' } : { attempt: doneBefore, step: 'learn', idx: 0, answers: [], startedAt: Date.now(), openAnswer: '' };
  });
  const items = useMemo(() => lessonItems(s.slug, lesson, d.attempt), [s.slug, lesson, d.attempt]);
  const [val, setVal] = useState('');
  const [tries, setTries] = useState(0);
  const [fb, setFb] = useState<'' | 'right' | 'retry' | 'shown' | 'open'>('');
  const [askReason, setAskReason] = useState(false);
  const [showEx, setShowEx] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [saving, setSaving] = useState<'' | 'saving' | 'done' | 'error'>('');
  const [result, setResult] = useState<RmProgress | null>(null);

  const save = (nd: Draft) => {
    setD(nd);
    try {
      localStorage.setItem(draftKey(s.id, lesson.id), JSON.stringify(nd));
    } catch {
      // Máy hết chỗ lưu nháp (ảnh lớn): vẫn làm tiếp, chỉ không giữ được nháp khi tải lại trang
    }
  };
  const it = items[d.idx];

  const record = (a: Omit<RmAnswer, 'i' | 'prompt' | 'kind' | 'star' | 'answer'>) => {
    const full: RmAnswer = { i: d.idx, prompt: it.prompt, kind: it.kind, star: !!it.star, answer: it.answer === undefined ? '' : String(it.answer), ...(showHint ? { hinted: true } : {}), ...a };
    save({ ...d, answers: [...d.answers.filter((x) => x.i !== d.idx), full] });
  };

  const check = () => {
    if (it.kind === 'open') {
      record({ given: val.trim(), correct: null, tries: 1 });
      setFb('open');
      return;
    }
    const ok = checkItem(it, val);
    const t = tries + 1;
    setTries(t);
    if (ok) {
      record({ given: val, correct: true, tries: t });
      setFb('right');
    } else if (t < maxTries(it)) setFb('retry');
    else {
      record({ given: val, correct: false, tries: t });
      setFb('shown');
    }
  };

  const skip = (reason: string) => {
    record({ given: val, correct: it.kind === 'open' ? null : false, tries, skipped: true, reason });
    setAskReason(false);
    setFb('shown');
  };

  const next = () => {
    setVal('');
    setTries(0);
    setFb('');
    setShowHint(false);
    if (d.idx + 1 < items.length) save({ ...d, idx: d.idx + 1 });
    else save({ ...d, step: 'open' });
  };

  const submit = async () => {
    setSaving('saving');
    const graded = d.answers.filter((a) => a.correct !== null);
    const p: RmProgress = {
      kind: 'roadmap',
      lessonId: lesson.id,
      week: lesson.week,
      title: lesson.title,
      attempt: d.attempt,
      startedAt: d.startedAt,
      finishedAt: Date.now(),
      correct: graded.filter((a) => a.correct).length,
      total: graded.length,
      answers: [...d.answers].sort((a, b) => a.i - b.i),
      openAnswer: d.openAnswer.trim(),
      ...(sc && d.shots?.length ? { shots: d.shots } : {}),
    };
    try {
      await submitRoadmapLesson(s.id, p, lesson.minutes, s.badges.includes('first-step'));
      localStorage.removeItem(draftKey(s.id, lesson.id));
      setResult(p);
      setSaving('done');
    } catch {
      setSaving('error');
    }
  };

  if (saving === 'done' && result) {
    const wrong = result.answers.filter((a) => a.correct === false);
    return (
      <div className="card q center stack" data-testid="lesson-done">
        <h2>Con đã học xong bài “{lesson.title}”!</h2>
        <p className="muted">
          Con làm đúng {result.correct}/{result.total} câu. +20 XP
        </p>
        {result.shots?.length ? (
          <div className="stack" style={{ alignItems: 'center' }}>
            <div className="small">Ảnh con đã nộp, bố mẹ sẽ xem và nhận xét:</div>
            <Shots shots={result.shots} />
          </div>
        ) : null}
        {wrong.length > 0 && <p className="small">Những câu chưa đúng, con đọc lại lời giải rồi kể cho bố mẹ nghe cách làm nhé.</p>}
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link className="btn" to={backTo}>
            {sc ? 'Về các bài Scratch' : 'Về lộ trình'}
          </Link>
          <button
            className="btn ghost"
            onClick={() => {
              setResult(null);
              setSaving('');
              save({ attempt: result.attempt + 1, step: 'learn', idx: 0, answers: [], startedAt: Date.now(), openAnswer: '' });
            }}
          >
            Làm lại với số mới
          </button>
          <button className="btn ghost" onClick={() => nav('/s')}>
            Về trang của con
          </button>
        </div>
      </div>
    );
  }

  const header = (
    <div>
      <span className="badge brand">{tag}</span> <span className="tiny">Khoảng {lesson.minutes} phút{d.attempt > 0 ? ` · lần làm thứ ${d.attempt + 1}` : ''}</span>
      <h1 style={{ marginTop: 8 }}>{lesson.title}</h1>
      <p className="muted">
        <b>Mục tiêu:</b> {lesson.goal}
      </p>
    </div>
  );

  if (d.step === 'learn')
    return (
      <div className="q stack">
        {header}
        {sc && (
          <div className="note" data-testid="guide-topic-link">
            📖 Con đã học chủ đề này trên Scratch thật cùng bố mẹ chưa? Nếu chưa, bố mẹ mở{' '}
            <Link to={'/huong-dan/scratch/' + lesson.id.split('-').pop()}>Hướng dẫn cho bố mẹ, chủ đề {lesson.id.split('-').pop()}</Link> và làm cùng con trước nhé.
          </div>
        )}
        <div className="card">
          <h3>Con cùng học</h3>
          <Rich text={lesson.theory} />
          {lesson.theoryFigure && <div className="figure" style={{ overflowX: 'auto' }} dangerouslySetInnerHTML={{ __html: lesson.theoryFigure }} />}
        </div>
        <div className="card" style={{ background: '#fbfcff' }}>
          <h3>Ví dụ</h3>
          <Rich text={lesson.example.problem} />
          {lesson.example.figure && <div className="figure" dangerouslySetInnerHTML={{ __html: lesson.example.figure }} />}
          {showEx ? (
            <div className="note">
              <Rich text={lesson.example.solution} />
            </div>
          ) : (
            <button className="btn soft sm" onClick={() => setShowEx(true)}>
              Con nghĩ xong rồi, xem lời giải
            </button>
          )}
        </div>
        <button className="btn" data-testid="start-lesson" onClick={() => save({ ...d, step: 'q', idx: Math.min(d.idx, items.length - 1) })}>
          {d.answers.length ? `Làm tiếp (câu ${d.idx + 1}/${items.length})` : `Bắt đầu làm bài (${items.length} câu)`}
        </button>
      </div>
    );

  if (d.step === 'open')
    return (
      <div className="q stack">
        {header}
        <div className="card stack">
          <span className="badge">Câu hỏi mở · không chấm điểm</span>
          <div className="prompt">{lesson.open}</div>
          <textarea value={d.openAnswer} onChange={(e) => save({ ...d, openAnswer: e.target.value })} placeholder="Con viết suy nghĩ của mình ở đây (có thể bỏ qua)." rows={5} data-testid="open-answer" />
          {sc && <ShotPicker value={d.shots ?? []} onChange={(v) => save({ ...d, shots: v })} />}
          {saving === 'error' && <p className="err">Chưa lưu được bài lên kho chung. Bài làm vẫn được giữ trên máy, con kiểm tra mạng rồi bấm lại nhé.</p>}
          <button className="btn" disabled={saving === 'saving'} onClick={submit} data-testid="submit-lesson">
            {saving === 'saving' ? 'Đang lưu…' : 'Nộp bài'}
          </button>
        </div>
      </div>
    );

  const given = d.answers.find((a) => a.i === d.idx);
  return (
    <div className="q stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="tiny">
          {tag} · {lesson.title}
        </span>
        <button className="btn ghost sm" onClick={() => save({ ...d, step: 'learn' })}>
          Xem lại phần học
        </button>
      </div>
      <div className="bar">
        <i style={{ width: `${(d.idx / items.length) * 100}%` }} />
      </div>
      <div className="card" data-testid="question">
        <div className="tiny">
          Câu {d.idx + 1}/{items.length} {it.star && <span className="badge brand">⭐ Thử thách thêm</span>}
        </div>
        <div className="prompt">{it.prompt.replace(/^⭐\s*/, '')}</div>
        {it.figure && <div className="figure" dangerouslySetInnerHTML={{ __html: it.figure }} />}

        {it.kind === 'mc' && (
          <div className="opts">
            {it.options!.map((o) => (
              <button key={o} className={'opt' + (val === o ? ' on' : '')} disabled={fb === 'right' || fb === 'shown'} onClick={() => (setVal(o), fb === 'retry' && setFb(''))}>
                {o}
              </button>
            ))}
          </div>
        )}
        {it.kind === 'num' && (
          <div className="row">
            <input
              type="text"
              inputMode="numeric"
              autoFocus
              value={val}
              disabled={fb === 'right' || fb === 'shown'}
              onChange={(e) => (setVal(e.target.value), fb === 'retry' && setFb(''))}
              onKeyDown={(e) => e.key === 'Enter' && val.trim() && !fb && check()}
              style={{ maxWidth: 220 }}
              data-testid="num-answer"
            />
            {it.unit && <span>{it.unit}</span>}
          </div>
        )}
        {it.kind === 'open' && <textarea value={val} rows={4} disabled={fb === 'open'} onChange={(e) => setVal(e.target.value)} placeholder="Con viết câu trả lời ở đây." />}

        {showHint && it.hint && (
          <div className="note" style={{ marginTop: 12, background: '#f0f7ff', borderColor: '#cfe2ff' }} data-testid="hint-box">
            <b>💡 Hướng dẫn</b>
            <Rich text={it.hint} />
          </div>
        )}
        {fb === 'retry' && <p className="note" style={{ marginTop: 12 }}>Chưa đúng. Con đọc lại đề và thử thêm một lần nữa nhé.{it.hint && !showHint ? ' Con có thể bấm "Xem hướng dẫn".' : ''}</p>}
        {(fb === 'right' || fb === 'shown' || fb === 'open') && (
          <div className="note" style={{ marginTop: 12 }} data-testid="feedback">
            {fb === 'right' && <span className="badge good">Đúng rồi!</span>}
            {fb === 'shown' && (
              <span className="badge">
                {given?.skipped ? `Con chọn: ${reasonLabel(given.reason)}` : 'Chưa đúng'}
                {it.answer !== undefined ? ` · Đáp án: ${it.answer}${it.unit ? ' ' + it.unit : ''}` : ''}
              </span>
            )}
            {fb === 'open' && <span className="badge">Bố mẹ sẽ đọc cùng con</span>}
            {fb !== 'open' && it.explain.includes('\n') && <div className="tiny" style={{ marginTop: 8 }}><b>Lời giải từng bước</b></div>}
            <Rich text={it.explain} />
          </div>
        )}

        {askReason && (
          <div className="stack" style={{ marginTop: 12 }}>
            <div className="small">Vì sao con chưa làm được? (Không bị trừ điểm, để bố mẹ biết cách giúp con.)</div>
            <div className="opts">
              {REASONS.map((r) => (
                <button key={r.id} className="opt" onClick={() => skip(r.id)}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="row" style={{ marginTop: 14 }}>
          {!fb || fb === 'retry' ? (
            <>
              <button className="btn" disabled={it.kind !== 'open' && !val.trim()} onClick={check} data-testid="check">
                {it.kind === 'open' ? 'Xong' : 'Kiểm tra'}
              </button>
              {it.hint && !showHint && (
                <button className="btn soft sm" onClick={() => setShowHint(true)} data-testid="hint">
                  💡 Con chưa hiểu? Xem hướng dẫn
                </button>
              )}
              {!askReason && (
                <button className="btn ghost sm" onClick={() => setAskReason(true)}>
                  Con chưa làm được
                </button>
              )}
            </>
          ) : (
            <button className="btn" onClick={next} data-testid="next">
              {d.idx + 1 < items.length ? 'Câu tiếp theo' : 'Sang câu hỏi mở'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

