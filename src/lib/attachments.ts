/*
 * Bài làm con gửi cho bố mẹ kèm nhiệm vụ: ảnh (tải lên, chụp, dán), file nhỏ, đường link.
 * Lưu thẳng trong Firestore (students/{sid}/attachments), không cần Firebase Storage (gói trả phí):
 * ảnh được thu nhỏ và nén JPEG trên máy trước khi gửi; file khác tối đa khoảng 650 KB, lớn hơn thì gửi link Google Drive.
 */
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, where, type Unsubscribe } from 'firebase/firestore';
import { db } from './firebase';
import type { Task } from './tasks';

export interface Attachment {
  id: string;
  familyId: string;
  sid: string;
  taskId: string;
  kind: 'image' | 'file' | 'link';
  name: string;
  mime: string;
  size: number;
  /** data URL (ảnh, file) */
  data?: string;
  /** link */
  url?: string;
  at: number;
  by: 'student' | 'parent';
}

/** Giới hạn độ dài data URL (một tài liệu Firestore tối đa 1 MB) */
export const MAX_DATA = 900_000;
export const MAX_PER_TASK = 12;

const readAsDataURL = (f: Blob) =>
  new Promise<string>((ok, bad) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => bad(r.error);
    r.readAsDataURL(f);
  });

/** Thu nhỏ ảnh (cạnh dài ≤ 1600px) và nén JPEG đến khi vừa giới hạn */
export async function compressImage(f: Blob, maxLen = MAX_DATA): Promise<string> {
  const url = URL.createObjectURL(f);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => bad(new Error('Không đọc được ảnh'));
      i.src = url;
    });
    let side = 1600;
    for (let round = 0; round < 6; round++) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const g = c.getContext('2d')!;
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      for (const q of [0.82, 0.7, 0.55]) {
        const d = c.toDataURL('image/jpeg', q);
        if (d.length <= maxLen) return d;
      }
      side = Math.round(side * 0.75);
    }
    throw new Error('Ảnh quá lớn');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function normalizeUrl(s: string): string | null {
  const t = s.trim();
  if (!t || /\s/.test(t)) return null;
  const u = /^https?:\/\//i.test(t) ? t : 'https://' + t;
  try {
    const p = new URL(u);
    return p.hostname.includes('.') && u.length <= 2000 ? p.toString() : null;
  } catch {
    return null;
  }
}

const base = (t: Task, by: Attachment['by']) => ({ familyId: t.familyId, sid: t.sid, taskId: t.id, at: Date.now(), by });

export async function addFile(t: Task, f: File, by: Attachment['by'] = 'student') {
  const isImg = f.type.startsWith('image/') && f.type !== 'image/svg+xml';
  const data = isImg ? await compressImage(f) : await readAsDataURL(f);
  if (data.length > MAX_DATA) throw new Error('too-big');
  const name = (f.name || (isImg ? 'anh-dan.jpg' : 'file')).slice(0, 200);
  await addDoc(collection(db, 'students', t.sid, 'attachments'), {
    ...base(t, by),
    kind: isImg ? 'image' : 'file',
    name: isImg ? name.replace(/\.[a-z0-9]+$/i, '') + '.jpg' : name,
    mime: isImg ? 'image/jpeg' : f.type || 'application/octet-stream',
    size: data.length,
    data,
  });
}

export async function addLink(t: Task, url: string, by: Attachment['by'] = 'student') {
  const u = normalizeUrl(url);
  if (!u) throw new Error('bad-url');
  await addDoc(collection(db, 'students', t.sid, 'attachments'), { ...base(t, by), kind: 'link', name: u.slice(0, 200), mime: 'text/uri-list', size: u.length, url: u });
}

export const removeAttachment = (a: Attachment) => deleteDoc(doc(db, 'students', a.sid, 'attachments', a.id));

export function watchAttachments(sid: string, taskId: string, cb: (a: Attachment[]) => void, onErr: (e: Error) => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'students', sid, 'attachments'), where('taskId', '==', taskId)),
    (s) => cb(s.docs.map((d) => ({ ...(d.data() as Attachment), id: d.id })).sort((a, b) => a.at - b.at)),
    onErr,
  );
}

export function attachErr(e: unknown): string {
  const m = (e as { code?: string; message?: string }).code || (e as Error).message || String(e);
  if (m === 'too-big') return 'File lớn quá (tối đa khoảng 650 KB). Con nhờ bố mẹ tải lên Google Drive rồi dán link nhé.';
  if (m === 'bad-url') return 'Link chưa đúng, con kiểm tra lại nhé.';
  if (m.includes('permission')) return 'Chưa gửi được (thiếu quyền). Bố mẹ cần cập nhật quy tắc bảo mật Firebase.';
  return 'Chưa gửi được (' + m + ').';
}
