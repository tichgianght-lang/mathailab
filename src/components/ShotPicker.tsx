import { useEffect, useRef, useState } from 'react';
import { compressImage } from '../lib/attachments';

export const MAX_SHOTS = 2;
/** Mỗi ảnh tối đa ~380 KB (data URL) để cả bài làm vẫn dưới giới hạn 1 MB của một tài liệu */
const SHOT_LEN = 380_000;

/** Ô nộp ảnh chụp màn hình Scratch: chọn tệp hoặc dán (Ctrl+V) ảnh vừa cắt */
export function ShotPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<(files: Blob[]) => void>(() => {});
  // Dán Ctrl+V ở bất kỳ đâu trên màn hình nộp bài (không cần bấm vào ô trước); chữ dán vào ô viết vẫn như thường
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith('image/'));
      if (!files.length) return;
      e.preventDefault();
      addRef.current(files);
    };
    // Khi con quay lại tab này từ Scratch thì đặt sẵn con trỏ vào ô nộp ảnh (trừ khi đang viết dở)
    const onBack = () => {
      const a = document.activeElement;
      if (document.visibilityState === 'visible' && (!a || a === document.body)) boxRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('paste', onPaste);
    document.addEventListener('visibilitychange', onBack);
    window.addEventListener('focus', onBack);
    return () => {
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('visibilitychange', onBack);
      window.removeEventListener('focus', onBack);
    };
  }, []);
  const add = async (files: Blob[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) return setErr('Con chọn hoặc dán một ảnh nhé (ảnh chụp màn hình).');
    setErr('');
    setBusy(true);
    try {
      const out = [...value];
      for (const f of imgs) {
        if (out.length >= MAX_SHOTS) {
          setErr(`Mỗi bài nộp tối đa ${MAX_SHOTS} ảnh.`);
          break;
        }
        out.push(await compressImage(f, SHOT_LEN));
      }
      onChange(out);
    } catch {
      setErr('Không đọc được ảnh này. Con thử chụp lại nhé.');
    } finally {
      setBusy(false);
    }
  };
  addRef.current = (files) => {
    if (!busy) add(files);
  };
  return (
    <div
      className="card stack"
      style={{ background: '#fbfcff', borderStyle: 'dashed' }}
      tabIndex={0}
      ref={boxRef}
      data-testid="shot-picker"
    >
      <b>📸 Nộp ảnh chụp kịch bản Scratch của con (không bắt buộc)</b>
      <div className="small muted">
        <b>Cách nộp:</b>
        <br />
        1. Mở Scratch trước, để các khối lệnh hiện trên màn hình.
        <br />
        2. Chụp màn hình bằng phím chụp của máy, ví dụ <kbd>Windows</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd> hoặc <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd> (tùy máy), rồi kéo chuột khoanh vùng các khối.
        <br />
        3. Quay lại tab MING MATH &amp; AI LAB và bấm <kbd>Ctrl</kbd> + <kbd>V</kbd>. Ảnh sẽ hiện ngay ở đây.
        <br />
        Nếu đã lưu ảnh thành tệp thì bấm “Chọn ảnh”. Máy Mac: <kbd>Cmd</kbd> + <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>4</kbd>, rồi <kbd>Cmd</kbd> + <kbd>V</kbd>.
      </div>
      {value.length > 0 && (
        <div className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
          {value.map((src, i) => (
            <div key={i} className="stack" style={{ alignItems: 'flex-start' }}>
              <img src={src} alt={`Ảnh ${i + 1}`} style={{ maxWidth: 280, maxHeight: 200, border: '1px solid #e3e6ef', borderRadius: 8 }} data-testid="shot-thumb" />
              <button className="btn ghost sm" onClick={() => onChange(value.filter((_, j) => j !== i))}>
                Bỏ ảnh này
              </button>
            </div>
          ))}
        </div>
      )}
      {value.length < MAX_SHOTS && (
        <label className="btn soft sm" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
          {busy ? 'Đang thu nhỏ ảnh…' : 'Chọn ảnh'}
          <input type="file" accept="image/*" multiple hidden onChange={(e) => (add(Array.from(e.target.files ?? [])), (e.target.value = ''))} data-testid="shot-input" />
        </label>
      )}
      {err && <p className="err">{err}</p>}
    </div>
  );
}

/** Ảnh đã nộp, bấm để phóng to / thu nhỏ */
export function Shots({ shots, small }: { shots?: string[]; small?: boolean }) {
  const [big, setBig] = useState(-1);
  if (!shots?.length) return null;
  return (
    <div className="row" style={{ flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
      {shots.map((src, i) => (
        <img
          key={i}
          src={src}
          alt={`Ảnh bài thực hành ${i + 1}`}
          title="Bấm để phóng to"
          onClick={(e) => (e.preventDefault(), setBig(big === i ? -1 : i))}
          style={{ maxWidth: big === i ? '100%' : small ? 120 : 260, maxHeight: big === i ? 'none' : small ? 80 : 180, border: '1px solid #e3e6ef', borderRadius: 8, cursor: 'zoom-in' }}
          data-testid="shot-view"
        />
      ))}
    </div>
  );
}
