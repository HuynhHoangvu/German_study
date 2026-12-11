# Trạng thái dự án

## Đã triển khai

- Nhánh cục bộ `codex/goethe-b2-master` trong `D:\derek\German_study`, dựa trên commit gốc `06abb591a7c00c991d1e7c6d294636611b5982fa`. Các route học cũ vẫn truy cập được.
- Dashboard dùng hoạt động thật trong trình duyệt. Có bài đầu vào 12 câu, lộ trình 7/14/21/30/60 ngày hoặc ngày tùy chỉnh, nhiệm vụ hằng ngày, lịch sử kết quả, XP và streak. Bộ 7/14/30 có nội dung theo ngày và liên kết tài nguyên từ dữ liệu bàn giao.
- Kho học Đức–Việt, mindmap có tương tác, flashcard hai hướng, ghi nhận Again/Hard/Good/Easy, lịch ôn ngắt quãng, chuỗi A2–B1–B2 và bảng 566 cặp nguồn.
- 90 bài tập và 12 bài ngữ pháp. Fehlerbuch nhận lỗi từ bài đầu vào, bài tập, Sprachcoach và đề luyện. Có chế độ đối chiếu và đặt ngày ôn lại.
- 6 Modelltest theo các nhóm chủ đề yêu cầu và 1 đề M01 nhập từ bộ bàn giao. Mỗi đề có 5 Teil Đọc, 4 Teil Nghe, 2 nhiệm vụ Viết và 2 phần Nói. Có tệp nghe MP3 tổng hợp, chế độ luyện và mô phỏng, lưu bài, đánh dấu câu, giới hạn lượt phát, nộp, thời gian Đọc/Nghe/Viết, và quy đổi chính xác điểm Đọc/Nghe. Phần Nói có đồng hồ chuẩn bị, đề để luyện với bạn, và chức năng ghi, nghe, tải bản thu.
- Bài Viết/Nói có rubric tham khảo và điểm chấm tay. Trang làm đề tải phần chữa riêng theo yêu cầu. Tệp JSON đầy đủ có khóa đáp án để tái sử dụng khi tự học.
- Sprachcoach hiện kiểm tra một số mẫu lỗi theo quy tắc cục bộ và giải thích bằng tiếng Việt.

## Còn giới hạn

- Chưa triển khai AI/chat nhiều lượt, speech-to-text, chấm phát âm, đồng bộ tài khoản, PWA/offline, hệ thống thành tích nâng cao hoặc lịch tự điều phối chi tiết theo các bài bỏ lỡ. Bản ghi tải được nhưng chưa tự lưu thành tệp qua các phiên.
- Chế độ mô phỏng có đồng hồ và giới hạn lượt nghe. Nhịp phát, khoảng nghỉ và độ dài văn bản Nghe còn khác Modellsatz chính thức. Phần Nói cần bạn luyện hoặc người chấm. Mức độ khó của đề chưa hiệu chuẩn với thí sinh và chưa có phân tích riêng cho từng phương án gây nhiễu.
- Các mục nhập từ website gốc giữ phần diễn giải đã có. Chưa rà biên tập từng dòng, gán mạo từ/số nhiều/chia động từ cho mọi mục hoặc xác nhận mức CEFR từng từ.
- Mốc mở rộng 3.000 mục từ/cụm, 500 collocations, 200 Redemittel và 30 đề còn mở. Xem `CONTENT_INVENTORY.md` để biết số thực tế.
- Bản làm việc chạy cục bộ. Chưa đẩy nhánh, mở PR hoặc triển khai Vercel.
