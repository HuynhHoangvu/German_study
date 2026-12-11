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
