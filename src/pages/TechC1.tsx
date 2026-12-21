import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ARROW,
  COLOR_HEX,
  DIRS,
  DIR_WORD,
  GAMES,
  LEVEL_NAME,
  ROUND,
  boxCount,
  debugRound,
  fixAt,
  progText,
  robotRound,
  ruleText,
  run,
  sortBox,
  sortRound,
  thingText,
  type DebugPuzzle,
  type Dir,
  type GameId,
  type Grid,
  type Level,
  type Pt,
  type RobotPuzzle,
  type SortPuzzle,
  type Step,
  type Thing,
} from '../content/tech1';
import { logSession } from '../lib/data';
import { db } from '../lib/firebase';
import type { Student } from '../lib/model';
import { StudentShell } from './StudentArea';

type Progress = Partial<Record<GameId, number>>;
const PROG_DOC = 'tech-c1';

export default function TechC1Page() {
  return <StudentShell back>{(s) => <TechC1 s={s} />}</StudentShell>;
}

function TechC1({ s }: { s: Student }) {
  const big = s.grade >= 4;
  const [prog, setProg] = useState<Progress>({});
  const [play, setPlay] = useState<{ game: GameId; lv: Level; attempt: number } | null>(null);
  useEffect(() => {
    getDoc(doc(db, 'students', s.id, 'progress', PROG_DOC))
      .then((d) => setProg((d.data() as Progress) ?? {}))
      .catch(() => {});
  }, [s.id]);

  const start = (game: GameId, lv: Level) => {
    const k = `mathailab-tech1-${s.slug}-${game}-${lv}`;
    const attempt = Number(localStorage.getItem(k) || '0');
    localStorage.setItem(k, String(attempt + 1));
    setPlay({ game, lv, attempt });
  };

  const finish = async (game: GameId, lv: Level, minutes: number) => {
    const next = { ...prog, [game]: Math.max(prog[game] ?? 0, lv) };
    setProg(next);
    const title = GAMES.find((g) => g.id === game)!.title;
    try {
      await setDoc(doc(db, 'students', s.id, 'progress', PROG_DOC), next, { merge: true });
      await logSession(s.id, { at: Date.now(), type: 'lesson', title: `AI Chặng 1 – ${title} (${LEVEL_NAME[lv]})`, minutes, xp: 10 + 5 * lv });
    } catch {
      /* mất mạng: lần sau ghi lại */
    }
  };

  if (!s.techOpen)
    return (
      <div className="card section stack">
        <h2>Chặng 1 chưa mở</h2>
        <p className="muted">Bố mẹ mở phần AI &amp; TECHNOLOGY cho con trong Parent Dashboard rồi con quay lại nhé.</p>
        <Link className="btn ghost sm" to="/s/tech" style={{ alignSelf: 'start' }}>
          ← AI &amp; TECHNOLOGY
        </Link>
      </div>
    );

  if (play) {
    const props = { s, big, lv: play.lv, attempt: play.attempt, onDone: (m: number) => finish(play.game, play.lv, m), onExit: () => setPlay(null) };
    return play.game === 'robot' ? <RobotGame {...props} /> : play.game === 'debug' ? <DebugGame {...props} /> : <SortGame {...props} />;
  }

  return (
    <>
      <section className="hero">
        <Link className="tiny" to="/s/tech">
          ← AI &amp; TECHNOLOGY
        </Link>
        <h1>Chặng 1: Thuật toán không cần máy</h1>
        <p className="muted">
          Thuật toán là một dãy bước rõ ràng để làm xong một việc. Ở đây con là người ra lệnh, rô-bốt và máy chỉ làm đúng y như con bảo, không tự đoán ý con.
        </p>
      </section>
      <div className="grid g3">
        {GAMES.map((g) => (
          <div key={g.id} className="card stack">
            <div style={{ fontSize: 34 }}>{g.icon}</div>
            <h3 style={{ margin: 0 }}>{g.title}</h3>
            <p className="small muted">{g.desc}</p>
            <div className="row">
              {([1, 2, 3] as Level[]).map((lv) => (
                <button key={lv} className={'btn sm ' + ((prog[g.id] ?? 0) >= lv ? 'soft' : '')} disabled={lv > (prog[g.id] ?? 0) + 1} onClick={() => start(g.id, lv)}>
                  {(prog[g.id] ?? 0) >= lv ? '✓ ' : ''}
                  {LEVEL_NAME[lv]}
                </button>
              ))}
            </div>
            <div className="tiny">Mỗi lượt {ROUND} bài. Xong mức này thì mở mức tiếp theo.</div>
          </div>
        ))}
      </div>
      <p className="note section">Gợi ý cho bố mẹ: chơi cùng con 15–20 phút. Hỏi con “Rô-bốt sẽ đi tới đâu?” trước khi bấm Chạy, để con tập dự đoán.</p>
    </>
  );
}

interface GameProps {
  s: Student;
  big: boolean;
  lv: Level;
  attempt: number;
  onDone: (minutes: number) => void;
  onExit: () => void;
}

/** Khung chung: thanh tiến độ 5 bài, màn hình xong lượt */
function useRound(onDone: (m: number) => void) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const t0 = useRef(0);
  useEffect(() => {
    t0.current = Date.now();
  }, []);
  const next = (ok: boolean) => {
    const sc = score + (ok ? 1 : 0);
    setScore(sc);
    if (i + 1 >= ROUND) onDone(Math.max(1, Math.round((Date.now() - t0.current) / 60000)));
    setI(i + 1);
  };
  return { i, score, next, over: i >= ROUND };
}

function Head({ title, lv, i, onExit }: { title: string; lv: Level; i: number; onExit: () => void }) {
  return (
    <div className="row" style={{ justifyContent: 'space-between', margin: '12px 0' }}>
      <h2 style={{ margin: 0 }}>
        {title} · {LEVEL_NAME[lv]}
      </h2>
      <div className="row">
        <span className="chip">
          Bài {Math.min(i + 1, ROUND)}/{ROUND}
        </span>
        <button className="btn ghost sm" onClick={onExit}>
          Thoát
        </button>
      </div>
    </div>
  );
}

function Done({ score, onExit }: { score: number; onExit: () => void }) {
  return (
    <div className="card stack" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 48 }}>🎉</div>
      <h2>Con làm xong lượt này!</h2>
      <p>
        Làm đúng ngay từ lần đầu: <b>{score}</b>/{ROUND} bài.
      </p>
      <p className="small muted">Sai rồi sửa cũng là cách các lập trình viên thật làm việc mỗi ngày.</p>
      <button className="btn" onClick={onExit}>
        Về chặng 1
      </button>
    </div>
  );
}

/* ---------------- Lưới ô ---------------- */
function GridView({ g, robot, trail, crash }: { g: Grid; robot: Pt; trail: Pt[]; crash?: boolean }) {
  const c = g.w <= 5 ? 64 : 52;
  const W = g.w * c, H = g.h * c;
  return (
    <svg viewBox={`0 0 ${W + 4} ${H + 4}`} style={{ width: '100%', maxWidth: W + 4, touchAction: 'manipulation' }} role="img" aria-label="Lưới ô của rô-bốt">
      {Array.from({ length: g.h }, (_, y) =>
        Array.from({ length: g.w }, (_, x) => <rect key={x + '-' + y} x={2 + x * c} y={2 + y * c} width={c} height={c} fill={(x + y) % 2 ? '#f3f1ff' : '#fff'} stroke="#c9c3ff" />),
      )}
      {trail.map((p, k) => (
        <circle key={'t' + k} cx={2 + p.x * c + c / 2} cy={2 + p.y * c + c / 2} r={c / 9} fill="#7c6cf2" opacity={0.45} />
      ))}
      {g.rocks.map((p, k) => (
        <text key={'r' + k} x={2 + p.x * c + c / 2} y={2 + p.y * c + c * 0.68} textAnchor="middle" fontSize={c * 0.55}>
          🪨
        </text>
      ))}
      <text x={2 + g.goal.x * c + c / 2} y={2 + g.goal.y * c + c * 0.68} textAnchor="middle" fontSize={c * 0.55}>
        ⭐
      </text>
      <text x={2 + robot.x * c + c / 2} y={2 + robot.y * c + c * 0.7} textAnchor="middle" fontSize={c * 0.6}>
        {crash ? '💥' : '🤖'}
      </text>
    </svg>
  );
}

/** Chạy chương trình có hoạt hình: trả về vị trí hiện tại, vệt đi, kết quả */
function useRunner(g: Grid) {
  const [pos, setPos] = useState<Pt>(g.start);
  const [trail, setTrail] = useState<Pt[]>([]);
  const [res, setRes] = useState<ReturnType<typeof run> | null>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const reset = () => {
    window.clearInterval(timer.current);
    setPos(g.start);
    setTrail([]);
    setRes(null);
    setBusy(false);
  };
  const go = (prog: Step[], then: (r: ReturnType<typeof run>) => void) => {
    reset();
    const r = run(g, prog);
    setBusy(true);
    let k = 0;
    timer.current = window.setInterval(() => {
      k++;
      if (k < r.path.length) {
        setPos(r.path[k]);
        setTrail(r.path.slice(0, k));
      } else {
        window.clearInterval(timer.current);
        setRes(r);
        setBusy(false);
        then(r);
      }
    }, 330);
  };
  return { pos, trail, res, busy, go, reset };
}

const outcomeText = (o: ReturnType<typeof run>['outcome'], at?: number) =>
  o === 'goal' ? '' : o === 'crash-rock' ? `Ối, lệnh thứ ${(at ?? 0) + 1} làm rô-bốt đâm vào đá.` : o === 'crash-wall' ? `Ối, lệnh thứ ${(at ?? 0) + 1} làm rô-bốt đi ra ngoài lưới.` : 'Rô-bốt dừng lại nhưng chưa tới ngôi sao.';

/* ---------------- Trò 1: Rô-bốt tìm đường ---------------- */
function RobotGame({ s, big, lv, attempt, onDone, onExit }: GameProps) {
  const puzzles = useMemo(() => robotRound(s.slug, big, lv, attempt), [s.slug, big, lv, attempt]);
  const R = useRound(onDone);
  if (R.over) return <Done score={R.score} onExit={onExit} />;
  return (
    <>
      <Head title="Rô-bốt tìm đường" lv={lv} i={R.i} onExit={onExit} />
      <RobotOne key={R.i} p={puzzles[R.i]} big={big} onNext={R.next} />
    </>
  );
}

function RobotOne({ p, big, onNext }: { p: RobotPuzzle; big: boolean; onNext: (firstTry: boolean) => void }) {
  const [prog, setProg] = useState<Step[]>([]);
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const rn = useRunner(p.grid);
  const over = p.maxBlocks !== undefined && prog.length > p.maxBlocks;
  const add = (d: Dir) => {
    rn.reset();
    const last = prog[prog.length - 1];
    if (big && last && last.d === d && last.n < 9) setProg([...prog.slice(0, -1), { d, n: last.n + 1 }]);
    else setProg([...prog, { d, n: 1 }]);
  };
  const steps = prog.reduce((a, b) => a + b.n, 0);
  return (
    <div className="grid g2">
      <div className="card">
        <GridView g={p.grid} robot={rn.pos} trail={rn.trail} crash={!!rn.res && rn.res.outcome.startsWith('crash')} />
      </div>
      <div className="card stack">
        <p className="small">
          Đưa 🤖 tới ⭐, không đi vào 🪨 và không ra khỏi lưới.
          {big ? ' Bấm cùng một mũi tên nhiều lần để thành khối lặp (→×3 nghĩa là đi sang phải 3 ô).' : ' Mỗi mũi tên đi 1 ô.'}
        </p>
        {p.maxBlocks !== undefined && (
          <p className="small">
            Thử thách: dùng không quá <b>{p.maxBlocks}</b> khối lệnh.
          </p>
        )}
        <div className="row" aria-label="Các lệnh">
          {DIRS.map((d) => (
            <button key={d} className="btn soft" style={{ fontSize: 22, minWidth: 56 }} disabled={rn.busy || won} onClick={() => add(d)} aria-label={'Đi ' + DIR_WORD[d]}>
              {ARROW[d]}
            </button>
          ))}
        </div>
        <div className="prog" aria-live="polite">
          {prog.length === 0 ? <span className="tiny">Chương trình của con sẽ hiện ở đây.</span> : progText(prog)}
        </div>
        <div className="tiny">
          {prog.length} khối lệnh · {steps} bước
        </div>
        <div className="row">
          <button className="btn" disabled={rn.busy || won || prog.length === 0 || over} onClick={() => rn.go(prog, (r) => (setTries(tries + 1), r.outcome === 'goal' && setWon(true)))}>
            ▶ Chạy
          </button>
          <button className="btn ghost sm" disabled={rn.busy || won || prog.length === 0} onClick={() => (rn.reset(), setProg(prog.slice(0, -1)))}>
            Xóa lệnh cuối
          </button>
          <button className="btn ghost sm" disabled={rn.busy || won} onClick={() => (rn.reset(), setProg([]))}>
            Làm lại
          </button>
        </div>
        {over && <p className="err">Nhiều khối quá rồi. Con thử gộp các bước cùng hướng, hoặc chọn đường ít rẽ hơn.</p>}
        {rn.res && rn.res.outcome !== 'goal' && <p className="err">{outcomeText(rn.res.outcome, rn.res.failAt)} Con sửa lại chương trình rồi chạy lại nhé.</p>}
        {won && (
          <div className="note">
            🎉 Rô-bốt tới ngôi sao rồi!
            {steps === p.best ? ' Đây cũng là đường ngắn nhất.' : ` Còn đường ngắn hơn chỉ ${p.best} bước, con thử tìm xem.`}
            <div style={{ marginTop: 8 }}>
              <button className="btn sm" onClick={() => onNext(tries === 1)}>
                Bài tiếp theo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Trò 2: Thám tử gỡ lỗi ---------------- */
function DebugGame({ s, big, lv, attempt, onDone, onExit }: GameProps) {
  const puzzles = useMemo(() => debugRound(s.slug, big, lv, attempt), [s.slug, big, lv, attempt]);
  const R = useRound(onDone);
  if (R.over) return <Done score={R.score} onExit={onExit} />;
  return (
    <>
      <Head title="Thám tử gỡ lỗi" lv={lv} i={R.i} onExit={onExit} />
      <DebugOne key={R.i} p={puzzles[R.i]} big={big} onNext={R.next} />
    </>
  );
}

function DebugOne({ p, big, onNext }: { p: DebugPuzzle; big: boolean; onNext: (firstTry: boolean) => void }) {
  const [pick, setPick] = useState<number | null>(null);
  const [wrong, setWrong] = useState(0);
  const [msg, setMsg] = useState('');
  const [fixD, setFixD] = useState<Dir>(p.prog[0].d);
  const [fixN, setFixN] = useState(1);
  const [won, setWon] = useState(false);
  const rn = useRunner(p.grid);
  const choose = (i: number) => {
    rn.reset();
    if (fixAt(p.grid, p.prog, i, big)) {
      setPick(i);
      setFixD(p.prog[i].d);
      setFixN(p.prog[i].n);
      setMsg(`Đúng là lệnh thứ ${i + 1} có vấn đề. Con sửa lệnh đó thành gì?`);
    } else {
      setWrong(wrong + 1);
      setMsg(`Lệnh thứ ${i + 1} không phải chỗ sai. Con bấm “Chạy thử” để xem rô-bốt đi lạc từ đâu nhé.`);
    }
  };
  const fixed = pick === null ? p.prog : p.prog.map((st, j) => (j === pick ? { d: fixD, n: fixN } : st));
  return (
    <div className="grid g2">
      <div className="card">
        <GridView g={p.grid} robot={rn.pos} trail={rn.trail} crash={!!rn.res && rn.res.outcome.startsWith('crash')} />
      </div>
      <div className="card stack">
        <p className="small">Bạn rô-bốt viết chương trình này nhưng có đúng <b>một lệnh sai</b>. Con bấm vào lệnh sai.</p>
        <div className="row">
          {p.prog.map((st, i) => (
            <button key={i} className={'btn sm ' + (pick === i ? '' : 'ghost')} style={{ fontSize: 18 }} disabled={won} onClick={() => choose(i)} aria-label={`Lệnh ${i + 1}`}>
              {ARROW[st.d]}
              {st.n > 1 ? '×' + st.n : ''}
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn ghost sm" disabled={rn.busy} onClick={() => rn.go(p.prog, () => {})}>
            ▶ Chạy thử chương trình sai
          </button>
        </div>
        {rn.res && pick === null && rn.res.outcome !== 'goal' && <p className="small">{outcomeText(rn.res.outcome, rn.res.failAt)}</p>}
        {msg && <p className={pick === null ? 'err' : 'small'}>{msg}</p>}
        {pick !== null && !won && (
          <div className="stack">
            <div className="row">
              {DIRS.map((d) => (
                <button key={d} className={'btn sm ' + (fixD === d ? '' : 'soft')} style={{ fontSize: 20 }} onClick={() => (rn.reset(), setFixD(d))} aria-label={'Đi ' + DIR_WORD[d]}>
                  {ARROW[d]}
                </button>
              ))}
              {big && (
                <select value={fixN} onChange={(e) => (rn.reset(), setFixN(Number(e.target.value)))} aria-label="Số ô">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      ×{n}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="prog">{progText(fixed)}</div>
            <button className="btn" disabled={rn.busy} onClick={() => rn.go(fixed, (r) => (r.outcome === 'goal' ? setWon(true) : setWrong(wrong + 1)))}>
              ▶ Chạy chương trình đã sửa
            </button>
            {rn.res && rn.res.outcome !== 'goal' && <p className="err">{outcomeText(rn.res.outcome, rn.res.failAt)} Con thử sửa cách khác.</p>}
          </div>
        )}
        {won && (
          <div className="note">
            🔍 Giỏi lắm thám tử! Lệnh thứ {pick! + 1} đúng ra là {ARROW[fixD]}
            {fixN > 1 ? '×' + fixN : ''}.
            <div style={{ marginTop: 8 }}>
              <button className="btn sm" onClick={() => onNext(wrong === 0)}>
                Bài tiếp theo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Trò 3: Máy phân loại ---------------- */
function ThingIcon({ x, size = 44 }: { x: Thing; size?: number }) {
  const s = x.size === 'to' ? size : size * 0.62;
  const o = (size - s) / 2;
  const fill = COLOR_HEX[x.color];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={thingText(x)}>
      {x.shape === 'tron' && <circle cx={size / 2} cy={size / 2} r={s / 2 - 1} fill={fill} stroke="#1d2b53" strokeWidth={1.5} />}
      {x.shape === 'vuong' && <rect x={o + 1} y={o + 1} width={s - 2} height={s - 2} fill={fill} stroke="#1d2b53" strokeWidth={1.5} />}
      {x.shape === 'tamgiac' && <polygon points={`${size / 2},${o + 1} ${o + 1},${o + s - 1} ${o + s - 1},${o + s - 1}`} fill={fill} stroke="#1d2b53" strokeWidth={1.5} />}
    </svg>
  );
}
const BOX = ['A', 'B', 'C'];

function SortGame({ s, big, lv, attempt, onDone, onExit }: GameProps) {
  const puzzles = useMemo(() => sortRound(s.slug, big, lv, attempt), [s.slug, big, lv, attempt]);
  const R = useRound(onDone);
  if (R.over) return <Done score={R.score} onExit={onExit} />;
  return (
    <>
      <Head title="Máy phân loại" lv={lv} i={R.i} onExit={onExit} />
      {puzzles[R.i].mode === 'apply' ? <SortApply key={R.i} p={puzzles[R.i]} onNext={R.next} /> : <SortGuess key={R.i} p={puzzles[R.i]} onNext={R.next} />}
    </>
  );
}

function SortApply({ p, onNext }: { p: SortPuzzle; onNext: (firstTry: boolean) => void }) {
  const [ans, setAns] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(0);
  const n = boxCount(p.rule);
  const allSet = p.items.every((_, i) => ans[i] !== undefined);
  const ok = (i: number) => ans[i] === sortBox(p.rule, p.items[i]);
  const allOk = checked > 0 && p.items.every((_, i) => ok(i));
  return (
    <div className="card stack">
      <div className="note">
        <b>Luật của máy</b>
        {ruleText(p.rule).map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
      <p className="small">Con làm cái máy: xếp từng đồ vật vào đúng hộp.</p>
      <div className="grid g3">
        {p.items.map((x, i) => (
          <div key={i} className="card stack" style={{ padding: 12, borderColor: checked && ans[i] !== undefined ? (ok(i) ? '#2bb3a3' : '#e5484d') : undefined }}>
            <div className="row">
              <ThingIcon x={x} />
              <span className="tiny">{thingText(x)}</span>
            </div>
            <div className="row">
              {Array.from({ length: n }, (_, b) => (
                <button key={b} className={'btn sm ' + (ans[i] === b ? '' : 'ghost')} disabled={allOk} onClick={() => setAns({ ...ans, [i]: b })}>
                  Hộp {BOX[b]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {!allOk && (
        <button className="btn" disabled={!allSet} onClick={() => setChecked(checked + 1)}>
          Kiểm tra
        </button>
      )}
      {checked > 0 && !allOk && <p className="err">Có {p.items.filter((_, i) => !ok(i)).length} món chưa đúng hộp (viền đỏ). Con đọc lại luật từ dòng trên xuống nhé.</p>}
      {allOk && (
        <div className="note">
          🗂️ Đúng hết! Máy luôn hỏi lần lượt từ câu đầu tiên.
          <div style={{ marginTop: 8 }}>
            <button className="btn sm" onClick={() => onNext(checked === 1)}>
              Bài tiếp theo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SortGuess({ p, onNext }: { p: SortPuzzle; onNext: (firstTry: boolean) => void }) {
  const [pick, setPick] = useState('');
  const [tries, setTries] = useState(0);
  const done = pick === p.answer;
  const n = boxCount(p.rule);
  return (
    <div className="card stack">
      <p className="small">Máy đã xếp đồ vào hộp như dưới đây. Con đoán xem luật của máy là gì?</p>
      <div className="grid g2">
        {Array.from({ length: n }, (_, b) => (
          <div key={b} className="card" style={{ padding: 12 }}>
            <b>Hộp {BOX[b]}</b>
            <div className="row" style={{ marginTop: 6 }}>
              {p.items
                .filter((x) => sortBox(p.rule, x) === b)
                .map((x, i) => (
                  <ThingIcon key={i} x={x} />
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className="stack">
        {p.options!.map((o) => (
          <button key={o} className={'btn ' + (pick === o ? (done ? '' : 'soft') : 'ghost')} style={{ justifyContent: 'flex-start', whiteSpace: 'normal', textAlign: 'left' }} disabled={done} onClick={() => (setPick(o), setTries(tries + 1))}>
            {o}, còn lại → hộp B
          </button>
        ))}
      </div>
      {pick && !done && <p className="err">Chưa đúng: có món trong hộp không khớp luật này. Con kiểm tra từng món nhé.</p>}
      {done && (
        <div className="note">
          🧠 Chính xác! Đoán luật từ ví dụ cũng là cách máy tính “học”: nhìn nhiều ví dụ rồi tìm ra quy luật.
          <div style={{ marginTop: 8 }}>
            <button className="btn sm" onClick={() => onNext(tries === 1)}>
              Bài tiếp theo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
