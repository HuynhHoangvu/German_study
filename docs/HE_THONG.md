# German Study: mô tả toàn bộ hệ thống

Tài liệu này ghi lại hệ thống đúng như đang chạy, để thiết kế và sắp xếp lại. Mức chắc chắn ghi cạnh các mục nghi ngờ. Bản online: https://german-study-xi.vercel.app

## 1. Là gì

Web học tiếng Đức để thi Goethe-Zertifikat B2, giao diện tiếng Việt. Không có backend, không có đăng nhập, không có cơ sở dữ liệu. Toàn bộ nội dung là file tĩnh trong repo, tiến độ học lưu trong trình duyệt (localStorage) của từng máy.

Công nghệ: Next.js 16 (App Router), React 19, Tailwind 4, lucide-react. Triển khai bằng Vercel CLI (`vercel deploy --prod --yes`), chưa nối Git tự động. Mã nguồn: github.com/HuynhHoangvu/German_study, nhánh `codex/goethe-b2-master`.

## 2. Bản đồ trang (route)

| Route | Việc của trang | Ghi chú |
|---|---|---|
| `/` | "Hôm nay": việc hiện tại trong lộ trình, nút "Đã làm xong bước này", 2 thẻ nhanh (Flashcard, Sổ lỗi) | Trang chính |
| `/hanh-trinh` | Danh sách 12 Unit, chọn Unit đang học, sao lưu/khôi phục/xoá tiến độ | |
| `/chu-de` | Lưới chủ đề (các mindmap) | Trang chủ cũ |
| `/topics/[slug]` | Một chủ đề: 3 chế độ Mindmap, Danh sách, Flashcard; trạng thái thuộc từ | Mới làm, mobile mặc định Danh sách |
| `/nang-cap-tu` | Bảng nâng cấp từ A2 sang B2, lọc theo `?chu-de=` | |
| `/tu-vung` | Kho từ vựng: tìm tiếng Đức/Việt, lọc chủ đề, loại từ, mức nhớ, phân trang 50 từ | Nạp từ `/tu-vung/du-lieu` |
| `/flashcard` | Thẻ lật, chọn bộ theo chủ đề hoặc "thẻ đến hạn", lịch ôn Quên/Khó/Nhớ/Dễ | `/goethe-b2` tự chuyển về đây |
| `/goethe-b2/bai-tap` | Bài tập ngữ pháp, từng câu một, có danh sách câu | |
| `/goethe-b2/de-thi` | Danh sách 12 đề | |
| `/goethe-b2/de-thi/[id]` | Làm đề: Lesen, Hören, Schreiben, Sprechen; chế độ thi hoặc luyện | Lesen chia 2 cột |
| `/goethe-b2/de-thi/[id]/review` | Xem lại bài | |
| `/goethe-b2/lo-trinh` | Lộ trình 51 ngày, chẩn đoán, sổ lỗi (`#so-loi`) | Trang gốc của Codex |
| `/goethe-b2/mindmap/[id]` | Sơ đồ lập luận (handoff) | |
| `/goethe-b2/du-lieu/[format]` | Xuất dữ liệu JSON | Dùng cho test |
| `/dashboard` | Tiến độ theo chủ đề | |
| `/huong-dan` | Hướng dẫn và thuật ngữ | |
| `/goethe-b2/sprachcoach` | Chấm câu viết/nói | Còn route, đã bỏ khỏi menu, chưa cấu hình |

Menu (AppShell): Hôm nay, Từ vựng (Chủ đề và mindmap, Nâng cấp A2 → B2, Flashcard), Ngữ pháp, Luyện thi, Tiến độ. Mobile: thanh 5 tab dưới cùng và một hàng chip các mục con.

## 3. Lộ trình (kịch bản học)

File `src/data/journey.ts` (dữ liệu thuần) và `src/lib/journey.ts` (hook). 12 Unit: 11 theo chủ đề (umwelt, technologie, arbeit, bildung, gesundheit, politik, freizeit, wohnen, reisen, konsum, kultur) và 1 đề tổng hợp m01. Mỗi Unit chủ đề có 6 bước: Học từ (`/topics/<slug>`), Nâng cấp từ, Ôn thẻ, Ngữ pháp, Làm đề, Ôn lỗi. Thanh JourneyBar hiện "Unit · i/N · bước" ở mọi trang trừ `/` và `/hanh-trinh`. Việc ghép chủ đề với đề thi và với mục A2 → B2 là do em chọn, sửa được trong file này.

## 4. Dữ liệu

- `src/data/topics/`: các mindmap cũ (cây `VocabNode`: label, meaning, definition, synonyms, note, examples, children). Khoảng 41 nút mỗi chủ đề. Đây là nguồn của `/topics/*`.
- `src/data/wortUpgrade/`: bảng A2 → B2.
- `src/data/goethe/`: nội dung Goethe B2.
  - `themes.ts`, `lexicon.ts`, `handoff-v1/` (26 chủ đề, 130 mục từ chuẩn hoá, 12 bài ngữ pháp, 90 bài tập, kế hoạch 51 ngày).
  - `expansion/*.json`: kho từ mở rộng, sinh index bằng `node scripts/build-expansion-index.mjs` (phải chạy lại mỗi khi thêm file). Hiện khoảng 4.100 từ gốc: 1.220 do Codex vòng 2, 2.864 từ Wortliste B1 của Goethe (file `wortliste-b1-*.json`), cộng 603 collocation và 200 Redemittel. Khoảng 88% nội dung vòng 2 còn nhãn "Chưa kiểm".
  - 12 đề thi: `environment.ts`, `digital.ts`, `work.ts`, `exam.ts`, `health.ts`, `mobility.ts`, `freizeit/wohnen/reisen/konsum/kultur.ts`, `importedExam`. Mỗi đề 30 câu Lesen, 30 Hören, 2 Schreiben, 2 Sprechen. Đề do Codex tự soạn, không phải đề thật của Goethe.
- `public/goethe-audio/<id>/<phần>-<bài>.mp3`: 96 file nghe, tạo bằng Piper (giọng Thorsten) qua `scripts/render-goethe-audio.py`.
- Nút "Nghe" cho từ vựng dùng `src/lib/speech.ts`: giọng Đức của trình duyệt, nếu máy không có thì phát âm thanh Google Translate (chưa kiểm trên máy người dùng). Không có file âm thanh riêng cho từng từ.

## 5. Trạng thái và tiến độ (localStorage)

| Khoá | Nội dung |
|---|---|
| `german-study:journey:v1` | Bước đã xong, Unit đang học |
| `deutsch-mindmap:goethe-b2:v1` | Lịch ôn thẻ, sổ lỗi, bài làm của phần Goethe |
| `german-mindmap-progress` | Nút mindmap đã xem, lần ghé chủ đề |
| `german-study:vocab-status:v1` | Cũ, chỉ còn để chuyển sang `reviews` một lần |
| `german-study:resume:v1`, `german-study:flashcard-last:v1` | Vị trí đang học (chủ đề, nhóm, từ, bộ thẻ, số thẻ) |
| `wort-upgrade-highlights` | Đánh dấu bảng A2 → B2 |
| `german-study:tour:v1` | Đã xem hướng dẫn mở đầu |

Hậu quả: đổi trình duyệt hoặc xoá dữ liệu là mất tiến độ. Có sao lưu JSON thủ công ở `/hanh-trinh` (gồm cả khoá `vocab-status`; khoá `german-mock-exam-results` là của hệ thi cũ đã xoá).

## 6. Cấu trúc mã

- `src/app/`: trang. `src/components/{layout,mindmap,topics,wort-upgrade,goethe}`: giao diện. `src/lib/`: hook và tiện ích (journey, progress, goetheProgress, speech, icons). `src/data/`: nội dung. `scripts/`: sinh index và âm thanh. `tests/goethe-b2-smoke.mjs`: test Playwright chạy với `GOETHE_BROWSER` và `GOETHE_BASE_URL`.
- `AppShell`, `JourneyBar`, `Tour` bọc mọi trang. Palette đơn sắc, màu chức năng chỉ cho trạng thái (xanh dương chọn, xanh lá đúng, đỏ sai, vàng cờ) trong `globals.css`.

## 7. Vấn đề đã biết (nên cân nhắc khi thiết kế lại)

1. **Hai hệ từ vựng chạy song song, chưa nối nhau.** Mindmap `/topics` (khoảng 41 nút, tiến độ riêng) và kho Goethe (flashcard, lịch ôn riêng). Từ ở mindmap và từ ở flashcard không chung dữ liệu, không chung tiến độ. Đây là chỗ rối nhất.
2. Hai kiểu "đã thuộc": trạng thái từ mới (3 mức) và lịch ôn Quên/Khó/Nhớ/Dễ. Chưa thống nhất.
3. Kho 4.100 từ chỉ xem được qua Flashcard theo chủ đề. Không còn trang tìm kiếm, lọc theo loại từ, danh sách. Chủ đề "sprache" chứa 737 từ do gom từ chung chung.
4. Từ vựng B1 chiếm phần lớn kho mới; Goethe không công bố Wortliste B2 nên không chứng minh được phủ hết B2. Nghĩa tiếng Việt do Codex viết, chưa đối chiếu từ điển.
5. Không có tài khoản, không đồng bộ giữa máy tính và điện thoại.
6. Trang `/dashboard` (tiến độ chủ đề) và `/goethe-b2/lo-trinh` (lộ trình, sổ lỗi) cùng nói về tiến độ nhưng tách hai nơi.
7. Còn route Sprachcoach không dùng.
8. Trang Flashcard nặng khoảng 840 KB do truyền toàn bộ thẻ.
9. Chưa có phát âm riêng từng từ, chưa có chế độ Hören có bảng số câu.
10. Chưa nối Vercel với GitHub (cần thêm Login Connection ở tài khoản Vercel), mỗi lần phải deploy tay.

## 8. Gợi ý hướng sắp xếp (để anh quyết)

- Gộp thành một mô hình từ duy nhất (mỗi từ một id, một trạng thái, một lịch ôn), mindmap, danh sách và flashcard chỉ là ba cách xem cùng dữ liệu.
- Một trang "Tiến độ" duy nhất gộp `/dashboard` và phần lộ trình.
- Đưa kho từ mở rộng vào mindmap hoặc danh sách có tìm kiếm, lọc loại từ.
- Thêm đồng bộ (tài khoản hoặc xuất/nhập tự động) nếu cần học trên nhiều máy.
