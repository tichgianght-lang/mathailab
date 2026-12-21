import { Link, useNavigate, useParams } from 'react-router-dom';
import { GUIDE, GUIDE_INTRO, type GuideTopic } from '../content/tech2/guide';
import { Rich } from './UmsRun';

/** Hướng dẫn cho bố mẹ dạy con Scratch (Chặng 2). Nội dung cố định, không đọc dữ liệu, in được. */
export default function GuideScratchPage() {
  const { n } = useParams();
  const nav = useNavigate();
  const one = n ? GUIDE.find((t) => String(t.n) === n) : undefined;
  const topics = one ? [one] : GUIDE;
  return (
    <div className="container guide" style={{ maxWidth: 900, margin: '0 auto', padding: '20px 16px 60px' }}>
      <style>{`@media print { .no-print { display: none !important } .guide .card { break-inside: avoid-page; box-shadow: none } .guide-topic { break-before: page } .guide-topic:first-of-type { break-before: auto } body { background: #fff } }`}</style>
      <div className="row no-print" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <button className="btn ghost sm" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}>
          ← Quay lại
        </button>
        <div className="row">
          {one && (
            <Link className="btn ghost sm" to="/huong-dan/scratch">
              Xem cả 6 chủ đề
            </Link>
          )}
          <button className="btn sm" onClick={() => window.print()}>
            🖨️ In / lưu PDF
          </button>
        </div>
      </div>
      <h1 style={{ marginBottom: 4 }}>Hướng dẫn cho bố mẹ: dạy con Scratch</h1>
      <p className="muted">AI &amp; TECHNOLOGY · Chặng 2. Dạy con trên Scratch thật trước, rồi con mới làm bài trên app.</p>
      {!one && (
        <>
          <div className="card section">
            <h3>Cách dùng tài liệu</h3>
            {GUIDE_INTRO.tips.map((t, i) => (
              <Rich key={i} text={'• ' + t} />
            ))}
          </div>
          <div className="card section">
            <h3>Mở Scratch</h3>
            {GUIDE_INTRO.open.map((t, i) => (
              <Rich key={i} text={'• ' + t} />
            ))}
            <div className="figure" style={{ overflowX: 'auto' }} dangerouslySetInnerHTML={{ __html: GUIDE_INTRO.screen }} />
          </div>
          <div className="card section no-print">
            <h3>6 chủ đề</h3>
            <ol>
              {GUIDE.map((t) => (
                <li key={t.n}>
                  <Link to={'/huong-dan/scratch/' + t.n}>{t.title}</Link> · {t.minutes}
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
      {topics.map((t) => (
        <Topic key={t.n} t={t} full={!!one} />
      ))}
    </div>
  );
}

function Topic({ t, full }: { t: GuideTopic; full: boolean }) {
  return (
    <section className="guide-topic section" data-testid={'guide-' + t.n}>
      <h2>
        Chủ đề {t.n}: {t.title}
      </h2>
      <p>
        <b>Mục tiêu:</b> {t.goal} <span className="tiny">({t.minutes} làm cùng bố mẹ)</span>
      </p>
      {full && (
        <p className="small muted">
          Lần đầu mở Scratch? Xem phần "Mở Scratch" ở <Link to="/huong-dan/scratch">trang đầy đủ</Link>.
        </p>
      )}
      <div className="card">
        <h3>Chuẩn bị</h3>
        {t.prep.map((p, i) => (
          <Rich key={i} text={'• ' + p} />
        ))}
      </div>
      <div className="card section">
        <h3>Làm cùng con từng bước</h3>
        {t.steps.map((s, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <Rich text={`**Bước ${i + 1}.** ${s.t}`} />
            {s.fig && <div className="figure" style={{ overflowX: 'auto' }} dangerouslySetInnerHTML={{ __html: s.fig }} />}
          </div>
        ))}
      </div>
      <div className="card section">
        <h3>Mức riêng của từng con</h3>
        <Rich text={`**Minh Châu:** ${t.levels.chau}`} />
        <Rich text={`**Minh Tú:** ${t.levels.tu}`} />
        <Rich text={`**Minh Hà:** ${t.levels.ha}`} />
      </div>
      <div className="grid g2 section">
        <div className="card">
          <h3>Bố mẹ hỏi con</h3>
          {t.ask.map((a, i) => (
            <Rich key={i} text={'• ' + a} />
          ))}
        </div>
        <div className="card">
          <h3>Lỗi hay gặp</h3>
          {t.mistakes.map((a, i) => (
            <Rich key={i} text={'• ' + a} />
          ))}
        </div>
      </div>
      <div className="note section">
        <Rich text={'**Sau đó:** ' + t.then} />
      </div>
    </section>
  );
}
