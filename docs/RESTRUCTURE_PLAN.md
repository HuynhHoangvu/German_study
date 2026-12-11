# Kế hoạch tái cấu trúc German Study

Trạng thái mỗi phase: Not started / In progress / Completed / Blocked. Cập nhật lần cuối sau phase 3a.
Mốc an toàn: tag git `checkpoint-pre-restructure`. Chưa deploy production cho đợt này, chờ anh xem giao diện.

## 1. Kết quả audit (đọc từ mã thực tế)

Đang chạy tốt: lộ trình 12 Unit, Flashcard thẻ lật có lịch ôn, 12 đề thi (Lesen 2 cột, Hören 96 file audio), bài tập ngữ pháp từng câu, sổ lỗi, sao lưu JSON, tsc/eslint/build sạch, smoke test PASS.

Trùng lặp hoặc rời rạc:
- Hai hệ từ vựng không chung ID: mindmap (`src/data/topics`, id dạng `gesundheit/...`) và kho Goethe (`src/data/goethe`, id `exp:...`, `hv1:...`).
- Hai kiểu trạng thái từ: `vocabStatus` (mindmap, 3 mức) và lịch ôn `goetheProgress.reviews` (Quên/Khó/Nhớ/Dễ).
- Tiến độ chủ đề ở `/dashboard` (localStorage `german-mindmap-progress`) và lộ trình ở `/goethe-b2/lo-trinh`.
- Route còn nhưng không có trong menu: `/goethe-b2/sprachcoach`, `/goethe-b2/mindmap/[id]` (chỉ vào qua liên kết).
- `/goethe-b2` redirect về `/flashcard`, tab Ngữ pháp, Redemittel, Sơ đồ lập luận của trang Kho cũ không còn lối vào (dữ liệu vẫn còn).

Hiệu suất: trang Flashcard ~840 KB do server truyền toàn bộ thẻ của 26 chủ đề xuống client. Chưa đo lại sau thay đổi.

Rủi ro mất nội dung: không xoá dữ liệu nào trong các phase đã làm. Khoá localStorage đã liệt kê ở `docs/HE_THONG.md` mục 5, thêm `german-study:resume:v1` và `german-study:flashcard-last:v1`.

## 2. Phase và trạng thái

| Phase | Nội dung | Trạng thái |
|---|---|---|
| 0 | Audit, checkpoint, baseline build/test | Completed |
| 1 | Hợp nhất dữ liệu và tiến độ | In progress: mới nối trạng thái, chưa hợp nhất ID |
| 2 | AppShell và Design System | In progress: menu, bottom nav, token màu đã có; chưa có sidebar thu gọn, chưa tách component dùng chung |
| 3 | Trải nghiệm từ vựng | In progress (3a xong, 3b chưa) |
| 4 | Lộ trình, trang Hôm nay | In progress: có thẻ "Tiếp tục đang học dở" |
| 5 | Ngữ pháp, luyện thi, sổ lỗi | Not started |
| 6 | Dashboard tiến độ | Not started |
| 7 | Tối ưu và QA | Not started |

### Đã làm trong đợt này (3a, 1 một phần, 4 một phần)
- `src/lib/resume.ts`: lưu vị trí đang học (chủ đề, nhóm, từ gần nhất; bộ Flashcard và số thẻ).
- Trang chủ đề: nhóm đang học tự mở lại, từ gần nhất có vòng đánh dấu.
- Flashcard: mở lại đúng thẻ đang học dở trong bộ đó, bộ chưa có vị trí thì mở ở thẻ chưa ôn đầu tiên.
- Hôm nay: thẻ "Tiếp tục đang học dở" trỏ thẳng về chủ đề và bộ thẻ, số từ đã thuộc lấy từ dữ liệu thật.
- Nối trạng thái: Flashcard của chủ đề mindmap, khi chấm Nhớ/Dễ thì từ thành "Đã thuộc", Quên/Khó thì "Đang nhớ" (trạng thái từ mindmap và lịch ôn cập nhật cùng lúc).
- Sao lưu `/hanh-trinh` gồm cả hai khoá mới.

### Chưa làm, theo thứ tự đề xuất
1. Hợp nhất ID và kho từ duy nhất (bảng ánh xạ ID cũ → mới, báo cáo trùng/thiếu), kho tìm kiếm, bộ lọc, danh sách phân trang cho 4.100 từ.
2. Một nơi lưu tiến độ duy nhất (schema v2 có migration chạy lại an toàn từ các khoá cũ).
3. Mindmap desktop phân tầng hai phía, Focus Mode theo nhóm, lưu trạng thái mở/đóng nhánh.
4. Hợp nhất `/dashboard` và lộ trình thành trang Tiến độ; sổ lỗi gom từ mọi nguồn.
5. Chia nhỏ dữ liệu Flashcard theo bộ (tải theo yêu cầu) để giảm trọng lượng trang.
6. Hören: bảng số câu; Schreiben: tự lưu bản nháp, đếm từ; Sprechen: đồng hồ, dàn ý.
7. Kiểm thử mọi kích thước (320 đến 1920 px), hydration, hiệu suất trước/sau.

## 3. Mâu thuẫn cần anh quyết

- Prompt muốn sidebar chỉ mở nhóm đang dùng; trước đó anh đã phàn nàn "giấu ẩn" nên menu hiện mở sẵn mọi mục con. Em giữ mở sẵn cho đến khi anh nói đổi.
- Prompt muốn bỏ hàng chip mục con trên mobile; hiện đó là lối vào duy nhất tới Nâng cấp A2 → B2, Flashcard từ mobile. Em giữ cho đến khi có điều hướng thay thế trong từng trang.

## 4. Tiêu chí nghiệm thu mỗi phase
tsc, eslint, build sạch; smoke test PASS; kiểm tra bằng trình duyệt ở 390 px và 1280 px; không có lỗi console; dữ liệu cũ vẫn đọc được.
