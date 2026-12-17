# Changelog

## Đợt tái cấu trúc (theo docs/RESTRUCTURE_PLAN.md)
- Nhớ vị trí đang học: trang Hôm nay, trang chủ đề, Flashcard.
- Một nơi lưu mức nhớ từ (`reviews`); chuyển tiến độ cũ `vocab-status` một lần; alias 45 id trùng.
- Kho từ vựng `/tu-vung`: tìm, lọc, phân trang.
- Sidebar chỉ mở nhóm đang dùng; hiện chủ đề đang học và số thẻ đến hạn.
- Trang chủ đề: chế độ Danh sách (accordion), bottom sheet, Học riêng nhóm này (Focus Mode).
- Flashcard: danh sách bộ thẻ có tiến độ; dữ liệu thẻ nạp từ `/tu-vung/du-lieu` thay vì nhúng vào trang.
- Trang Tiến độ (`/dashboard`) có tổng quan từ vựng, theo chủ đề, theo kỹ năng, 7 ngày gần nhất.
- Sửa tràn ngang `/chu-de` ở màn hình dưới 430 px.

## Đợt Flashcard và Trắc nghiệm
- Thiết kế lại thẻ: nền phong cảnh CSS (`study-ui.ts`), nút Chưa nhớ / Đã nhớ (Quên / Nhớ trong SRS), nút nghe, lưu, xáo trộn; phím ← → Space P S T.
- Con mắt xem bản dịch ví dụ (phím T); 51 ví dụ gốc được dịch (`src/data/goethe/translations.json`).
- Trắc nghiệm (`WordQuiz.tsx`): Đức→Việt, Việt→Đức, Nghe→Việt, đáp án A-D, phím 1-4, làm lại từ sai; kết quả vào lịch ôn và sổ lỗi.
- Từ đã lưu (`savedWords.ts`, khóa `german-study:saved:v1`, có trong sao lưu).
- Âm thanh dự phòng: MP3 eSpeak 514 từ trong `public/audio/words`, rồi mới tới Google TTS.
- Nhập 286 từ từ gói Flashcart (`scripts/import-handoff.mjs`, nguồn `flashcart-handoff`, chưa kiểm).
- 5.597 ví dụ do Codex viết (`research/ex60`, gộp bằng `scripts/merge-examples.mjs`), nhãn "Ví dụ do AI viết, chưa được kiểm chứng". Chưa ai đọc lại ngữ pháp từng câu.
- Ảnh nền theo chủ đề: `public/bg/<mã chủ đề>.jpg`, thêm ảnh thì chạy `node scripts/list-bg.mjs`. Đang có 22/26; thiếu haustiere, wissenschaft, person, wirtschaft (dùng tạm ảnh Alps).
- Trắc nghiệm theo bố cục trang mẫu: vào là có câu hỏi (mặc định Đức→Việt), nhãn tiếng, nút lưu, ✓ ✕, "Xem ví dụ"; kiểu đề khác gom vào "Tuỳ chọn đề". Chấm ngay thì ghi lịch ôn từng câu; không cho nghe trước khi trả lời nếu nghe là lộ đáp án.
- Tách hai tab: "Trắc nghiệm" (luyện, chấm ngay, 5 kiểu câu hỏi) và "Đề từ vựng" (20 câu trộn dạng, trình bày như giấy thi, nộp bài mới chấm và ghi lịch ôn). Bỏ nút "Chấm ngay".
