import { useEffect, useState } from 'react';

/** Tên file JS chính trong một trang index.html */
const mainScript = (html: string) => html.match(/assets\/index-[\w-]+\.js/)?.[0] ?? '';

/**
 * Báo khi trang web đã có bản mới mà máy vẫn đang chạy bản cũ (trình duyệt giữ bản cũ trong bộ nhớ đệm).
 * Kiểm tra lúc mở app và mỗi 5 phút; chỉ chạy trên trang thật.
 */
export function UpdateBanner() {
  const [stale, setStale] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    const current = mainScript(document.documentElement.innerHTML);
    if (!current) return;
    const check = () =>
      fetch(`${import.meta.env.BASE_URL}index.html?v=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.text() : ''))
        .then((html) => {
          const latest = mainScript(html);
          if (latest && latest !== current) setStale(true);
        })
        .catch(() => {});
    void check();
    const t = window.setInterval(check, 5 * 60 * 1000);
    return () => window.clearInterval(t);
  }, []);
  if (!stale) return null;
  return (
    <div className="update-banner" role="status">
      Đã có bản mới của app.{' '}
      <button className="btn sm" onClick={() => window.location.reload()}>
        Tải lại
      </button>
    </div>
  );
}
