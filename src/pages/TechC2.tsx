import { Link } from 'react-router-dom';
import { scratchLessons, scratchOpen } from '../content/tech2/scratch';
import type { Student } from '../lib/model';
import { byLesson } from '../lib/roadmap';
import { useRoadmapProgress } from './Roadmap';
import { StudentShell } from './StudentArea';
import { Shots } from '../components/ShotPicker';

/** AI & TECHNOLOGY · Chặng 2: Scratch — danh sách 6 bài của riêng con */
export default function TechC2Page() {
  return <StudentShell back>{(s) => <ScratchList s={s} />}</StudentShell>;
}

function ScratchList({ s }: { s: Student }) {
  const done = useRoadmapProgress(s.id);
  const by = byLesson(done ?? []);
  const lessons = scratchLessons(s.slug);
  const finished = lessons.filter((l) => by.has(l.id)).length;
  return (
    <>
      <section className="hero">
        <h1>Chặng 2: Scratch</h1>
        <p className="muted">
          Con học cách lập trình bằng khối lệnh: đọc kịch bản, đoán nhân vật sẽ làm gì, rồi tự làm trên Scratch cùng bố mẹ. Con học theo nhịp của mình, bỏ một ngày cũng không sao.
        </p>
      </section>
      {!scratchOpen(s) ? (
        <p className="muted" data-testid="scratch-closed">
          Bố mẹ sẽ mở chặng này khi con sẵn sàng.
        </p>
      ) : (
        <>
          <div className="note" style={{ marginBottom: 16 }}>
            📖 Trước mỗi bài, bố mẹ dạy con 10–15 phút trên Scratch thật theo{' '}
            <Link to="/huong-dan/scratch" data-testid="guide-link">
              Hướng dẫn cho bố mẹ
            </Link>
            , rồi con mới làm bài.
          </div>
          <div className="card stack" style={{ marginBottom: 16 }}>
            <div className="small">
              Con đã học <b>{finished}</b>/{lessons.length} bài
            </div>
            <div className="bar">
              <i style={{ width: `${(finished / lessons.length) * 100}%` }} />
            </div>
          </div>
          <div className="grid g2">
            {lessons.map((l, i) => {
              const tries = by.get(l.id) ?? [];
              const last = tries[tries.length - 1];
              return (
                <Link key={l.id} to={'/s/lo-trinh/' + l.id} className="card click" data-testid={'lesson-' + l.id}>
                  <div className="row">
                    <span className="tiny">
                      Bài {i + 1} · khoảng {l.minutes} phút
                    </span>
                    {last && (
                      <span className="badge good">
                        ✓ Đã học{tries.length > 1 ? ` ${tries.length} lần` : ''} · {last.correct}/{last.total}
                      </span>
                    )}
                  </div>
                  <h3 style={{ marginTop: 6 }}>{l.title}</h3>
                  <p className="small muted">{l.goal}</p>
                  {last?.shots?.length ? <Shots shots={last.shots} small /> : null}
                  {tries.some((p) => p.parentNote) && (
                    <div className="note small" style={{ marginTop: 8 }} data-testid={'note-' + l.id}>
                      💬 <b>Bố mẹ nhận xét:</b> {[...tries].reverse().find((p) => p.parentNote)?.parentNote}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
          <p className="note section">Phần “thực hành trên Scratch” ở cuối mỗi bài con làm cùng bố mẹ. Trang Scratch chỉ mở khi bố mẹ đã duyệt.</p>
        </>
      )}
    </>
  );
}
