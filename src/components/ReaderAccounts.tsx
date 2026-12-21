import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { arrayRemove, arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { creatorAuth, db } from '../lib/firebase';

const readerEmailFor = (fid: string) => `tong-ket.${fid.slice(0, 10).toLowerCase()}@readers.minhailab.example`;

/** Tài khoản chỉ đọc cho trợ lý tổng kết hằng tháng: families/{fid}.readers (danh sách uid). */
export function ReaderAccounts({ fid }: { fid: string }) {
  const [list, setList] = useState<string[] | null>(null);
  const [uid, setUid] = useState('');
  const [msg, setMsg] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () =>
    getDoc(doc(db, 'families', fid))
      .then((s) => setList((s.data()?.readers as string[] | undefined) ?? []))
      .catch((e) => setMsg('Lỗi tải: ' + (e.code || e)));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fid]);
  const change = async (op: 'add' | 'remove', u: string) => {
    setMsg('');
    try {
      await updateDoc(doc(db, 'families', fid), { readers: op === 'add' ? arrayUnion(u) : arrayRemove(u) });
      setUid('');
      setMsg(op === 'add' ? 'Đã thêm tài khoản đọc.' : 'Đã gỡ tài khoản đọc.');
      load();
    } catch (e) {
      setMsg('Chưa lưu được: ' + ((e as { code?: string }).code || e) + '. Nếu báo thiếu quyền, anh/chị cần dán quy tắc bảo mật mới vào Firebase.');
    }
  };
  const valid = /^[A-Za-z0-9]{20,40}$/.test(uid.trim());
  /** Tạo tài khoản đọc ngay trong app (app phụ, không đăng xuất bố mẹ) rồi thêm vào danh sách */
  const createHere = async () => {
    setBusy(true);
    setMsg('');
    const a = creatorAuth();
    try {
      const u = (await createUserWithEmailAndPassword(a, readerEmailFor(fid), pw)).user.uid;
      await signOut(a);
      await change('add', u);
      setPw('');
      setMsg(`Đã tạo tài khoản đọc: ${readerEmailFor(fid)}. Bố mẹ ghi lại mật khẩu vừa đặt.`);
    } catch (e) {
      const code = (e as { code?: string }).code || String(e);
      setMsg(code === 'auth/email-already-in-use' ? 'Tài khoản đọc đã có rồi. Nếu đã gỡ khỏi danh sách, dán lại User UID của nó ở ô dưới.' : 'Chưa tạo được: ' + code);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="section" data-testid="reader-accounts">
      <h2>Tài khoản chỉ đọc cho trợ lý tổng kết</h2>
      <div className="card stack">
        <p className="small muted">
          Trợ lý Claude dùng tài khoản này để đọc kết quả học của ba con mỗi tháng và viết tổng kết. Tài khoản chỉ đọc được dữ liệu của gia đình mình, không sửa hay xóa được gì, không thấy hộp thư và nhật ký thay đổi. Gỡ ra lúc nào cũng được.
        </p>
        <div className="stack">
          <b className="small">Cách nhanh: tạo ngay ở đây</b>
          <div className="small">Tên đăng nhập: <code>{readerEmailFor(fid)}</code></div>
          <div className="row">
            <input type="text" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Đặt mật khẩu (≥ 10 ký tự)" autoComplete="off" style={{ maxWidth: 260 }} data-testid="reader-pw" />
            <button className="btn sm" disabled={busy || pw.length < 10} onClick={createHere}>
              {busy ? 'Đang tạo…' : 'Tạo tài khoản đọc'}
            </button>
          </div>
        </div>
        <b className="small">Hoặc tạo trong Firebase console</b>
        <ol className="small">
          <li>Mở Firebase console → dự án ming-lab-dev → Authentication → Users → Add user. Nhập một email riêng (ví dụ tong-ket@…) và mật khẩu mạnh.</li>
          <li>Sao chép User UID của tài khoản vừa tạo, dán vào ô dưới rồi bấm Thêm.</li>
          <li>Email và mật khẩu đặt vào biến môi trường của tác vụ hằng tháng (MING_READER_EMAIL, MING_READER_PASSWORD). Không gửi mật khẩu qua chat.</li>
        </ol>
        <div className="row">
          <input value={uid} onChange={(e) => setUid(e.target.value)} placeholder="User UID của tài khoản đọc" style={{ maxWidth: 360 }} data-testid="reader-uid" />
          <button className="btn sm" disabled={!valid} onClick={() => change('add', uid.trim())}>
            Thêm
          </button>
        </div>
        {list && list.length === 0 && <p className="small muted">Chưa có tài khoản đọc nào.</p>}
        {list && list.length > 0 && (
          <ul className="small">
            {list.map((u) => (
              <li key={u}>
                <code>{u}</code>{' '}
                <button className="linkish" onClick={() => change('remove', u)}>
                  Gỡ
                </button>
              </li>
            ))}
          </ul>
        )}
        {msg && <p className="small">{msg}</p>}
      </div>
    </section>
  );
}
