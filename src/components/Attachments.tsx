import { useEffect, useRef, useState } from 'react';
import { MAX_PER_TASK, addFile, addLink, attachErr, normalizeUrl, removeAttachment, watchAttachments, type Attachment } from '../lib/attachments';
import type { Task } from '../lib/tasks';

/** Danh sách bài làm đính kèm; editable: con thêm ảnh, file, link (tải lên, chụp, dán, kéo thả) */
export function Attachments({ t, editable, title }: { t: Task; editable: boolean; title?: string }) {
  const [list, setList] = useState<Attachment[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [link, setLink] = useState('');
  const [view, setView] = useState<Attachment | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);

  useEffect(() => watchAttachments(t.sid, t.id, setList, (e) => setErr(attachErr(e))), [t.sid, t.id]);

  const full = list.length >= MAX_PER_TASK;
  const addFiles = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    setErr('');
    try {
      for (const f of files.slice(0, MAX_PER_TASK - list.length)) await addFile(t, f);
    } catch (e) {
      setErr(attachErr(e));
    } finally {
      setBusy(false);
    }
  };
  const addUrl = async (u: string) => {
    setBusy(true);
    setErr('');
    try {
      await addLink(t, u);
      setLink('');
    } catch (e) {
      setErr(attachErr(e));
    } finally {
      setBusy(false);
    }
  };
  const onPaste = (e: React.ClipboardEvent) => {
    if (!editable || full) return;
    const files = Array.from(e.clipboardData.files);
    if (files.length) {
      e.preventDefault();
      void addFiles(files);
      return;
    }
    const text = e.clipboardData.getData('text');
    if ((e.target as HTMLElement).tagName !== 'INPUT' && normalizeUrl(text)) {
      e.preventDefault();
      void addUrl(text);
    }
  };

  if (!editable && list.length === 0) return null;

  return (
    <div className="stack attach" onPaste={onPaste} data-testid="attachments">
      <b className="small">{title ?? (editable ? 'Gửi bài làm cho bố mẹ' : 'Bài làm con gửi')}</b>
      {list.length > 0 && (
        <div className="attach-list">
          {list.map((a) => (
            <div key={a.id} className="attach-item">
              {a.kind === 'image' && (
                <button className="attach-thumb" onClick={() => setView(a)} title="Xem ảnh lớn">
                  <img src={a.data} alt={a.name} />
                </button>
              )}
              {a.kind === 'file' && (
                <a className="attach-file" href={a.data} download={a.name}>
                  📎 {a.name} <span className="tiny">({Math.round((a.size * 3) / 4 / 1024)} KB)</span>
                </a>
              )}
              {a.kind === 'link' && (
                <a className="attach-file" href={a.url} target="_blank" rel="noopener noreferrer">
                  🔗 {a.url}
                </a>
              )}
              {editable && a.by === 'student' && (
                <button className="linkish tiny" onClick={() => removeAttachment(a).catch((e) => setErr(attachErr(e)))}>
                  Bỏ
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {editable && !full && (
        <>
          <div
            className="dropzone small"
            tabIndex={0}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void addFiles(Array.from(e.dataTransfer.files));
            }}
          >
            Kéo thả ảnh, file vào đây, hoặc bấm vào ô này rồi dán (Ctrl+V) ảnh chụp màn hình.
          </div>
          <div className="row">
            <button className="btn soft sm" disabled={busy} onClick={() => camRef.current?.click()}>
              📷 Chụp ảnh
            </button>
            <button className="btn soft sm" disabled={busy} onClick={() => fileRef.current?.click()}>
              🖼️ Tải ảnh, file
            </button>
            <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => (void addFiles(Array.from(e.target.files ?? [])), (e.target.value = ''))} />
            <input ref={fileRef} type="file" multiple hidden onChange={(e) => (void addFiles(Array.from(e.target.files ?? [])), (e.target.value = ''))} />
          </div>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              void addUrl(link);
            }}
          >
            <input type="text" aria-label="Link bài làm" placeholder="Dán link bài làm (Scratch, Google Drive…)" value={link} onChange={(e) => setLink(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
            <button className="btn ghost sm" disabled={busy || !normalizeUrl(link)}>
              Gửi link
            </button>
          </form>
          {busy && <span className="tiny">Đang gửi…</span>}
        </>
      )}
      {editable && full && <p className="tiny">Đã đủ {MAX_PER_TASK} mục cho nhiệm vụ này.</p>}
      {err && <p className="err small">{err}</p>}
      {view && (
        <div className="lightbox" onClick={() => setView(null)} role="dialog" aria-label={view.name}>
          <img src={view.data} alt={view.name} />
          <div className="tiny">Bấm để đóng</div>
        </div>
      )}
    </div>
  );
}
