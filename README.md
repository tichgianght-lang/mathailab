# MING MATH & AI LAB

**THINK · EXPLORE · CREATE · MASTER**

Phòng thí nghiệm tri thức cho ba chị em Minh Châu (lớp 4), Minh Tú và Minh Hà (lớp 2):
Toán nâng cao, lập trình, trí tuệ nhân tạo, và ôn thi lớp 6 UMS cho Minh Châu.

- Địa chỉ dự kiến: https://tichgianght-lang.github.io/mathailab/
- Firebase (bản thử): project `ming-lab-dev`. Production (`ming-lab-prod`) chỉ tạo khi phụ huynh đồng ý.
- Thiết kế đầy đủ: báo cáo giai đoạn 1 (Claude Doc của phụ huynh).

## Công nghệ

React 19 + TypeScript + Vite, Firebase Authentication, Cloud Firestore. Trang tĩnh, chạy trên GitHub Pages.

| Thư mục | Nội dung |
| --- | --- |
| `src/content/` | Nội dung học: bài khám phá xuất phát lớp 2 (đề A, đề B), lớp 4; `ums/` nội dung ôn thi UMS |
| `src/lib/` | Firebase, mô hình dữ liệu, chấm bài, truy cập dữ liệu |
| `src/pages/` | Trang chủ, khu học sinh, bài làm, Parent Dashboard |
| `firestore.rules` | Quy tắc bảo mật |
| `tests/` | Test quy tắc bảo mật (emulator) và test đáp án Toán |

## Dữ liệu

```
families/{uid phụ huynh}            parents[], settings
students/{familyId}_{slug}          hồ sơ: tên gọi, lớp, hồ sơ năng lực, mục tiêu, cấp độ 7 nhóm Toán, XP, huy hiệu
  /assessments/{testId}_{partId}    bài khám phá xuất phát: câu trả lời, lý do chưa làm được, ghi chú bố mẹ
  /sessions/{auto}                  nhật ký buổi học
  /ums/{weekId}_{sessionId}         kết quả buổi ôn UMS (Minh Châu)
```

Không lưu ngày sinh, trường, ảnh, email thật của các con. Tài khoản của con có dạng
`<tên>.<mã>@students.minhailab.example` (không phải email thật, chỉ để đăng nhập). Tên miền nội bộ này và các khóa lưu trên máy (`minhailab-...`) giữ nguyên từ bản đầu để tài khoản đã tạo vẫn dùng được.

## Bảo mật

- Phụ huynh đăng nhập Google; mỗi con một tài khoản riêng do bố mẹ tạo trong Parent Dashboard.
- Con chỉ đọc được hồ sơ của chính mình; chỉ ghi được bài làm, buổi học, XP (tăng tối đa 100 mỗi lần), huy hiệu.
- Cấp độ, mục tiêu tuần, chặng lập trình: chỉ phụ huynh đổi.
- Không ai xóa được hồ sơ từ ứng dụng.
- Cấu hình Firebase web trong `src/lib/firebase.ts` là thông tin công khai, không phải mật khẩu.

## Chạy trên máy

```bash
npm ci
npm run test                 # test đáp án và chấm bài
npm run test:rules           # test quy tắc bảo mật (cần Java 21, firebase-tools 14)
# Chạy thử với emulator:
npx firebase emulators:start --only auth,firestore --project demo-minhailab
npm run dev:emu              # http://127.0.0.1:5173/mathailab/
```

## Triển khai

1. **Quy tắc Firestore** (mỗi khi `firestore.rules` đổi): Firebase console › Firestore Database › tab Quy tắc ›
   dán toàn bộ `firestore.rules` › Xuất bản. Hoặc `npx firebase deploy --only firestore:rules --project ming-lab-dev`.
2. **Trang web**: push lên nhánh `main`, GitHub Actions (`.github/workflows/deploy.yml`) chạy test, build và đưa lên Pages.
   Lần đầu: GitHub › Settings › Pages › Source: **GitHub Actions**.
3. Firebase Authentication › Cài đặt › Miền được ủy quyền phải có `tichgianght-lang.github.io`.

## Quản trị

- **Thêm máy mới cho con:** bố mẹ mở Parent Dashboard trên máy đó › “Thiết lập máy này”.
- **Vào không cần mật khẩu:** Parent Dashboard › “Vào không cần mật khẩu trên máy này”: nhập mật khẩu của con một lần, máy nhớ, con chỉ bấm thẻ của mình.
- **Con quên mật khẩu:** Parent Dashboard › “Cấp lại tài khoản”: bố mẹ đặt mật khẩu mới, app tạo tài khoản đăng nhập mới
  (`<tên>.<mã>.r<mốc>@students…`) và nối vào hồ sơ cũ (đổi `authUid`, `loginEmail`); bài làm, XP, nhiệm vụ giữ nguyên.
  Cần quy tắc Firestore mới (cho phép bố mẹ đổi `authUid` kèm tên đăng nhập nội bộ mới đúng con).
- **Sao lưu:** Parent Dashboard › “Tải file sao lưu” (JSON).
- **Thêm tuần UMS mới:** thêm file JSON cùng định dạng app lớp 4 cũ vào `src/content/ums/` và khai báo trong `index.ts`.

## Parent Control Center (đợt 1)

- Địa chỉ: `#/parent/center` (nút “Mở Parent Control Center” trên Parent Dashboard).
- Dữ liệu: `families/{gd}/subjects|assignments|audit` (chỉ bố mẹ), `students/{sid}/tasks/{id}` (bản riêng của từng con) và `tasks/{id}/history/r{rev}` (chỉ ghi thêm).
- Mỗi lần ghi nhiệm vụ phải tăng `rev` và ghi `history/r{rev}` trong cùng batch; Security Rules kiểm tra bằng `existsAfter`.
- Con chỉ đổi `status` (assigned → in_progress → submitted/review), `studentNote`, `startedAt`, `submittedAt`. Overdue tính lúc hiển thị.
- Giờ dùng giờ Việt Nam (UTC+7): `assignDate` dạng YYYY-MM-DD, `deadline` là mốc ms.
- Kiểm thử: `npm run test:rules` (32 bài), kịch bản trình duyệt 10 mục chạy trên emulator.
- Đăng nhập email cho tài khoản kiểm thử: thêm `?test=1` vào địa chỉ (ví dụ `/mathailab/?test=1#/parent`).

## Bài làm con gửi cho bố mẹ

- Trong MY DAILY LEARNING, mỗi nhiệm vụ đang làm có ô “Gửi bài làm cho bố mẹ”: chụp ảnh, tải ảnh/file, kéo thả, dán ảnh chụp màn hình (Ctrl+V), dán link.
- Lưu ở `students/{sid}/attachments/{id}` trong Firestore (không cần Firebase Storage, không phát sinh gói trả phí). Ảnh được thu nhỏ, nén JPEG trên máy; file khác tối đa khoảng 650 KB, lớn hơn thì gửi link Google Drive.
- Con thêm/bỏ khi nhiệm vụ còn đang làm; nộp rồi thì khóa. Bố mẹ xem trong Parent Control Center (chi tiết nhiệm vụ).
