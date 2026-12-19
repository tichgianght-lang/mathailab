import { arrayUnion, doc, updateDoc } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { GroupId, Question } from '../content/types';
import { listAssessments, logSession, saveAssessmentPart } from '../lib/data';
import { db } from '../lib/firebase';
import { REASONS, type AnswerRecord, type Student } from '../lib/model';
import { TESTS, isCorrect, nextQuestion, stoppedGroups } from '../lib/placement';
import { StudentShell } from './StudentArea';

export default function PlacementRun() {
  return <StudentShell back>{(s) => <Runner s={s} />}</StudentShell>;
}

const draftKey = (sid: string, tid: string, pid: string) => `minhailab-draft-${sid}-${tid}-${pid}`;

function Runner({ s }: { s: Student }) {
  const { partId = 'p1' } = useParams();
  const test = TESTS[s.placementForm];
  const part = test.parts.find((p) => p.id === partId)!;
  const key = draftKey(s.id, test.id, part.id);
  const [prevStopped, setPrevStopped] = useState<GroupId[] | null>(part.continuesFrom ? null : []);
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<AnswerRecord[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch {
      return [];
    }
  });
  const [given, setGiven] = useState('');
  const [askReason, setAskReason] = useState<AnswerRecord | null>(null);
  const [finished, setFinished] = useState<'saving' | 'done' | 'error' | null>(null);
  const t0 = useRef(Date.now());
  const startedAt = useRef(Date.now());

  // Phần 2 chỉ hỏi những nhóm chưa dừng ở phần trước
  useEffect(() => {
    if (!part.continuesFrom) return;
    listAssessments(s.id).then((list) => {
      const prev = list.find((a) => a.testId === test.id && a.partId === part.continuesFrom);
      setPrevStopped(prev ? prev.stoppedGroups : []);
    });
  }, [s.id, test.id, part.continuesFrom]);

  useEffect(() => localStorage.setItem(key, JSON.stringify(answers)), [key, answers]);

  const q: Question | null = prevStopped ? nextQuestion(part.questions, answers, prevStopped) : null;
  useEffect(() => {
    t0.current = Date.now();
    setGiven('');
  }, [q?.id]);

  const finish = async (all: AnswerRecord[]) => {
    setFinished('saving');
    try {
      await saveAssessmentPart(s.id, {
        testId: test.id,
        partId: part.id,
        kind: 'placement',
        startedAt: startedAt.current,
        finishedAt: Date.now(),
        answers: all,
        stoppedGroups: stoppedGroups(all, prevStopped ?? []),
      });
      const minutes = Math.max(1, Math.round((Date.now() - startedAt.current) / 60000));
      await logSession(s.id, { at: Date.now(), type: 'placement', title: `Bài khám phá xuất phát – ${part.title}`, minutes, xp: 30 });
      if (!s.badges.includes('first-step')) await updateDoc(doc(db, 'students', s.id), { badges: arrayUnion('first-step') });
      localStorage.removeItem(key);
      setFinished('done');
    } catch (e) {
      console.warn(e);
      setFinished('error');
    }
  };

  const record = (rec: AnswerRecord) => {
    const all = [...answers, rec];
    setAnswers(all);
    return all;
  };

  const submit = (skip: boolean) => {
    if (!q) return;
    const rec: AnswerRecord = {
      qid: q.id,
      group: q.group,
      level: q.level,
      given: skip ? '' : given,
      correct: skip ? (q.kind === 'open' ? null : false) : isCorrect(q, given),
      ms: Date.now() - t0.current,
      ...(skip ? { skipped: true } : {}),
    };
    if (skip) setAskReason(rec);
    else record(rec);
  };

  useEffect(() => {
    if (started && prevStopped && !q && !askReason && finished === null) void finish(answers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, prevStopped, q, askReason, finished]);

  if (finished === 'done')
    return (
      <div className="card center" style={{ maxWidth: 560, margin: '32px auto' }}>
        <h2>Con đã hoàn thành {part.title}!</h2>
        <p className="muted">Cảm ơn con đã cố gắng. Bố mẹ sẽ xem cùng con. +30 XP</p>
        <Link className="btn" to="/s">
          Về trang của con
        </Link>
      </div>
    );
  if (finished === 'error')
    return (
      <div className="card center" style={{ maxWidth: 560, margin: '32px auto' }}>
        <h2>Chưa lưu được bài</h2>
        <p className="muted">Bài làm vẫn được giữ trên máy. Con kiểm tra mạng rồi bấm lưu lại nhé.</p>
        <button className="btn" onClick={() => finish(answers)}>
          Lưu lại
        </button>
      </div>
    );
  if (finished === 'saving') return <p className="muted center">Đang lưu bài…</p>;

  if (!started)
    return (
      <div className="card" style={{ maxWidth: 640, margin: '24px auto' }}>
        <span className="badge brand">Bài khám phá xuất phát</span>
        <h2 style={{ marginTop: 8 }}>{part.title}</h2>
        <p className="muted">{part.intro}</p>
        <p className="tiny">Khoảng {part.minutes} phút. Không tính điểm, không bấm giờ.</p>
        <button className="btn" disabled={!prevStopped} onClick={() => setStarted(true)}>
          {answers.length ? 'Làm tiếp' : 'Bắt đầu'}
        </button>
      </div>
    );

  if (askReason)
    return (
      <div className="card q">
        <h3>Không sao cả! Con cho bố mẹ biết vì sao nhé:</h3>
        <div className="opts" style={{ marginTop: 12 }}>
          {REASONS.map((r) => (
            <button key={r.id} className="opt" onClick={() => (record({ ...askReason, reason: r.id }), setAskReason(null))}>
              {r.label}
            </button>
          ))}
          <button className="opt" style={{ color: 'var(--ink-3)' }} onClick={() => (record(askReason), setAskReason(null))}>
            Bỏ qua
          </button>
        </div>
      </div>
    );

  if (!q) return <p className="muted center">Đang tổng hợp…</p>;

  const remaining = part.questions.length;
  const canSend = q.kind === 'mc' ? !!given : given.trim().length > 0;
  return (
    <div className="card q">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="tiny">
          {part.title} · câu {answers.length + 1}
        </span>
        <span className="tiny">tối đa {remaining} câu</span>
      </div>
      <div className="prompt">{q.prompt}</div>
      {q.figure && <div className="figure" dangerouslySetInnerHTML={{ __html: q.figure }} />}
      {q.kind === 'mc' ? (
        <div className="opts">
          {q.options!.map((o) => (
            <button key={o} className={'opt' + (given === o ? ' on' : '')} onClick={() => setGiven(o)}>
              {o}
            </button>
          ))}
        </div>
      ) : q.kind === 'open' ? (
        <textarea value={given} onChange={(e) => setGiven(e.target.value)} placeholder="Con viết ý tưởng của con ở đây. Mỗi ý một dòng." />
      ) : (
        <div className="answer-row">
          <input
            type="text"
            inputMode={q.kind === 'num' ? 'decimal' : 'text'}
            autoFocus
            value={given}
            onChange={(e) => setGiven(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && canSend && submit(false)}
            aria-label="Câu trả lời"
          />
          {q.unit && <span className="muted">{q.unit}</span>}
        </div>
      )}
      <div className="row" style={{ marginTop: 18 }}>
        <button className="btn" disabled={!canSend} onClick={() => submit(false)}>
          Trả lời
        </button>
        <button className="btn ghost" onClick={() => submit(true)}>
          {q.kind === 'open' ? 'Con chưa nghĩ ra' : 'Con chưa làm được'}
        </button>
      </div>
    </div>
  );
}
