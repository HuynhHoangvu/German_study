# Báo cáo kiểm thử

Kiểm tra bản build cục bộ của `codex/goethe-b2-master` trên Windows, ngày 11/12/2026. Không có triển khai production.

| Hạng mục | Kết quả |
| --- | --- |
| `npm run build` | Đạt, Next.js tạo 94 lộ trình tĩnh và dựng các endpoint động |
| `npm run lint`, `npx tsc --noEmit`, `git diff --check` | Đạt |
| Bộ nhập | Đạt 19 schema JSON Draft 2020-12, kiểm liên kết node/cạnh/tài nguyên, 60 đáp án M01 theo option ID, 31 mốc quy đổi |
| Nguồn dữ liệu | 39 tệp JSON, schema và README nhập có SHA-256 giống bộ bàn giao. Các bản CSV tương đương vẫn nằm ở thư mục nguồn |
| Luồng học | Chromium xác minh chẩn đoán, lộ trình 7 ngày, tiến độ sau tải lại, tạo và ôn lỗi, tìm từ không dấu, mindmap, chấm bài ngữ pháp hiển thị, flashcard, sửa lỗi câu ví dụ |
| Luồng thi | Xác minh chọn đáp án, lưu theo ID cho M01, đánh dấu, tải lại, tách dữ liệu chữa khỏi trang khởi tạo, xác nhận nộp, quy đổi điểm, khóa khi hết giờ, đếm từ, lưu nháp sau chuyển kỹ năng, hai thẻ Nói M01 |
| Ngân hàng đề | 7 bộ, mỗi bộ Đọc 9/6/6/6/3 câu và Nghe 10/6/6/8 câu, 2 nhiệm vụ Viết và 2 phần Nói. Kiểm 420 chỉ số đáp án, dẫn chứng và phát hiện văn bản trùng hệt |
| Âm thanh | 56 MP3 có thời lượng đọc được bằng ffprobe và phản hồi HTTP. Kiểm phát MP3 trong Chromium, chặn phát vượt lượt, thu và tải lại bản nói bằng microphone giả lập |
| Giao diện | Không tràn ngang tại 320, 360, 375, 390, 414, 768, 1024, 1440 px trên Dashboard, Kho học và trang đề. Dark Mode hiển thị. Không có lỗi JavaScript chưa xử lý trong kịch bản |
| Xuất dữ liệu | JSON và TSV phản hồi thành công, 944 ID thẻ riêng biệt, định dạng sai trả 404 |

M01 có khoảng 17 phút 52 giây lời đọc tổng hợp khi tính đủ lượt lặp. Thời lượng này chưa tính phần xem trước câu hỏi, khoảng nghỉ, thời gian thao tác hoặc chuyển đáp án. Chưa chạy toàn bộ 40 phút với người học. Chưa kiểm trên Safari/iOS hoặc với microphone vật lý. Chưa hiệu chuẩn độ khó theo thí sinh hoặc nhờ giáo viên rà mọi mục từ, câu hỏi và bài mẫu.

## Kiểm tra đợt tái cấu trúc
- tsc, eslint, `next build` sạch; smoke test `tests/goethe-b2-smoke.mjs` PASS.
- Quét 13 trang chính ở 9 độ rộng (320, 375, 390, 430, 768, 1024, 1280, 1440, 1920): không tràn ngang, không lỗi console (sau khi sửa `/chu-de`).
- Kiểm bằng trình duyệt: nhớ vị trí Flashcard/chủ đề, tìm kiếm tiếng Việt không dấu ở `/tu-vung`, lọc mức nhớ, Học riêng nhóm.
- Dung lượng Flashcard: `/tu-vung/du-lieu` là 683.307 byte thô, 137.776 byte qua mạng trên Vercel (đo bằng curl, có nén); trang `/flashcard` ~5 KB (trước đây trang nhúng ~840 KB).
- Chưa kiểm: âm thanh dự phòng Google trên máy người dùng; migration bằng dữ liệu cũ thật (chỉ chạy được trên dữ liệu giả lập, chưa viết test tự động).

- `tests/restructure-check.mjs` PASS: chuyển trạng thái cũ sang lịch ôn, Quên vào sổ lỗi, nhớ vị trí bài tập sau tải lại, nhớ nhánh mindmap đã mở rộng. Test migration chỉ xác nhận có tạo lịch ôn cho chủ đề, chưa so từng id.

## Flashcard và Trắc nghiệm (đợt mới)
- tsc, eslint, build sạch; `tests/restructure-check.mjs` và `tests/goethe-b2-smoke.mjs` PASS.
- Chụp màn hình 1280 px và 390 px: không tràn ngang, không lỗi console; chế độ tối đọc được.
- Thử tay bằng Playwright: phím Space, T, S; nút lưu giữ sau tải lại; trắc nghiệm chấm và sang câu; âm thanh dự phòng khi không có giọng Đức (từ ngoài gói rơi về Google TTS).
- Chưa kiểm: nghe MP3 thật trên máy, iOS/Android thật, bảng test F01-R01 của gói Flashcart.
