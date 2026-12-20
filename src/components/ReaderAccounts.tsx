import { arrayRemove, arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';

/** Tài khoản chỉ đọc cho trợ lý tổng kết hằng tháng: families/{fid}.readers (danh sách uid). */
export function ReaderAccounts({ fid }: { fid: string }) {
  const [list, setList] = useState<string[] | null>(null);
  const [uid, setUid] = useState('');
  const [msg, setMsg] = useState('');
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
  return (
    <section className="section" data-testid="reader-accounts">
      <h2>Tài khoản chỉ đọc cho trợ lý tổng kết</h2>
      <div className="card stack">
        <p className="small muted">
          Trợ lý Claude dùng tài khoản này để đọc kết quả học của ba con mỗi tháng và viết tổng kết. Tài khoản chỉ đọc được dữ liệu của gia đình mình, không sửa hay xóa được gì, không thấy hộp thư và nhật ký thay đổi. Gỡ ra lúc nào cũng được.
        </p>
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
