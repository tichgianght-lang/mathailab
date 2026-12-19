import { useState } from 'react';
import type { CalItem } from '../lib/calendar';
import { addDays, fmtDate, vnToday } from '../lib/tasks';

const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const ICON: Record<CalItem['type'], string> = { deadline: '⏰', assign: '📌', exam: '📝', note: '💬' };
const TYPE_SHORT: Record<CalItem['type'], string> = { deadline: 'Hạn nộp', assign: 'Ngày giao', exam: 'Kiểm tra', note: 'Ghi chú' };

/** Lịch tháng: bấm một ngày để xem chi tiết. Trên điện thoại ô ngày chỉ hiện chấm màu. */
export function MonthCalendar({ items, nameOf, onDay, compact }: { items: CalItem[]; nameOf?: (sid: string) => string; onDay?: (date: string) => void; compact?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const today = vnToday();
  const [month, setMonth] = useState(today.slice(0, 7)); // YYYY-MM
  const [sel, setSel] = useState(today);
  const first = month + '-01';
  const dow = (new Date(first + 'T00:00:00Z').getUTCDay() + 6) % 7;
  const start = addDays(first, -dow);
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const weeks = days.slice(35).every((d) => !d.startsWith(month)) ? 5 : 6;
  const byDate = new Map<string, CalItem[]>();
  for (const it of items) byDate.set(it.date, [...(byDate.get(it.date) ?? []), it]);
  const shift = (n: number) => {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 + n, 1));
    setMonth(d.toISOString().slice(0, 7));
  };
  const [y, m] = month.split('-');
  const selItems = byDate.get(sel) ?? [];
  return (
    <div className={'card cal' + (compact ? ' compact' : '')} data-testid="month-calendar">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button className="btn ghost sm" onClick={() => shift(-1)} aria-label="Tháng trước">
          ‹
        </button>
        <b>
          Tháng {Number(m)}/{y}
        </b>
        <div className="row">
          <button className="btn ghost sm" onClick={() => (setMonth(today.slice(0, 7)), setSel(today))}>
            Hôm nay
          </button>
          <button className="btn ghost sm" onClick={() => shift(1)} aria-label="Tháng sau">
            ›
          </button>
        </div>
      </div>
      <div className="cal-grid">
        {DOW.map((d) => (
          <div key={d} className="cal-dow">
            {d}
          </div>
        ))}
        {days.slice(0, weeks * 7).map((d) => {
          const list = byDate.get(d) ?? [];
          const cls = ['cal-day', d.startsWith(month) ? '' : 'out', d === today ? 'today' : '', d === sel ? 'sel' : ''].join(' ');
          return (
            <button key={d} className={cls + (list.some((x) => x.type === 'exam') ? ' has-exam' : '')} onClick={() => (setSel(d), setOpen(null), onDay?.(d))} data-date={d} aria-label={`${d}: ${list.length} việc`}>
              <span className="n">{Number(d.slice(8))}</span>
              <span className="items">
                {list.slice(0, 3).map((it) => (
                  <span key={it.key} className={'cal-it ' + it.type + (it.done ? ' done' : '')} style={{ borderLeftColor: it.color }}>
                    {ICON[it.type]} {it.title}
                  </span>
                ))}
                {list.length > 3 && <span className="tiny">+{list.length - 3}</span>}
              </span>
              <span className="dots">
                {list.slice(0, 4).map((it) => (
                  <i key={it.key} style={{ background: it.color }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <div className="cal-detail" data-testid="cal-detail">
        <b>{fmtDate(sel)}</b>
        {selItems.length === 0 ? (
          <p className="tiny">Không có việc gì trong ngày này.</p>
        ) : (
          <ul className="hist">
            {selItems.map((it) => (
              <li key={it.key} className={it.done ? 'done' : ''}>
                <button className="cal-item-btn" onClick={() => setOpen(open === it.key ? null : it.key)} aria-expanded={open === it.key}>
                  <span className="dot" style={{ background: it.color }} /> {ICON[it.type]} <b>{it.title}</b>
                  <div className="tiny">
                    {TYPE_SHORT[it.type]} · {it.sub}
                    {nameOf ? ' · ' + nameOf(it.sid) : ''}
                    {it.type !== 'exam' && (it.detail.length > 0 || (it.links ?? []).length > 0) ? (open === it.key ? ' · thu gọn' : ' · bấm để xem chi tiết') : ''}
                  </div>
                </button>
                {(open === it.key || (it.type === 'exam' && it.detail.length > 0)) && (
                  <div className="cal-more small" data-testid="cal-more">
                    {it.detail.map((l, i) => (
                      <div key={i} className={'pre' + (/^(Kết quả|Bố mẹ ghi)/.test(l) ? ' result' : '')}>
                        {l}
                      </div>
                    ))}
                    {(it.links ?? []).map((l) => (
                      <div key={l}>
                        <a href={l} target="_blank" rel="noopener noreferrer">
                          {l}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="tiny">⏰ hạn nộp · 📝 kiểm tra/thi · 💬 ghi chú của bố mẹ. Bấm vào một ngày để xem việc.</div>
    </div>
  );
}
