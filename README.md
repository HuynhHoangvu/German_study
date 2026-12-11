# Goethe B2 Master · Deutsch Lernsystem

Website ôn Goethe B2 Erwachsene cho người học tiếng Đức tại Việt Nam. Dự án kế thừa Deutsch Mindmap và sử dụng Next.js 16, React, TypeScript, Tailwind CSS và React Flow. Dữ liệu gốc dùng cho các trang cũ vẫn có trong `src/data`.

## Chạy trên máy

Cần Node.js 20.9 trở lên.

```sh
npm ci
npm run dev
```

Mở `http://localhost:3000/nang-cap-tu` rồi chọn **Vào Goethe B2 Master**. Có thể vào trực tiếp:

| Đường dẫn | Nội dung |
| --- | --- |
| `/goethe-b2/lo-trinh` | Lộ trình, kiểm tra đầu vào, tiến độ, sổ lỗi |
| `/goethe-b2` | Kho từ, flashcard, Redemittel, nâng cấp diễn đạt |
| `/goethe-b2/mindmap/umwelt` | Mindmap từ bộ bàn giao |
| `/goethe-b2/bai-tap` | Ngữ pháp và bài tập chủ đề |
| `/goethe-b2/de-thi/m01` | Đề tự biên soạn M01 đã nhập từ bộ bàn giao |
| `/goethe-b2/de-thi` | Ngân hàng đề |
| `/goethe-b2/sprachcoach` | Kiểm tra câu theo quy tắc |

Tiến độ, đáp án, bản nháp và lịch ôn được lưu trong trình duyệt hiện tại. Ghi âm cần quyền microphone trên localhost hoặc HTTPS. Tải tệp ghi âm trước khi rời màn hình nếu muốn giữ lại. Phần luyện Viết/Nói lưu điểm do người chấm nhập.

## Dữ liệu bàn giao và khai thác lại

Bản JSON và các schema nguyên trạng ở `src/data/goethe/handoff-v1/`. Chuyển đổi cho giao diện qua `src/data/goethe/handoff.ts`, có đối chiếu lựa chọn theo ID. 23 chủ đề khớp trực tiếp với khung ôn; ba nhánh chăm sóc, cơ thể và cấp cứu được liên kết vào Sức khỏe trong khung ôn. ID của từng nhánh nguồn vẫn được giữ. Nhóm Truyền thông, Khoa học và Kinh tế trong khung ôn dùng dữ liệu bổ sung của dự án.

Dùng `/goethe-b2/du-lieu/goethe-b2.json` để lấy kho dữ liệu có phiên bản và `/goethe-b2/du-lieu/flashcards.tsv` để đưa thẻ vào Anki. Tệp TSV có tiêu đề, phân cách tab và mã hóa UTF‑8. Dữ liệu đầy đủ gồm khóa đáp án phục vụ tự học; trang làm đề chỉ tải nội dung chữa khi được yêu cầu.

Audio Nghe là MP3 tổng hợp bằng Piper với mô hình German Thorsten CC0. Kịch bản là nội dung tự biên soạn, có thể tái tạo tệp MP3 từ kho xuất JSON bằng `scripts/render-goethe-audio.py`, Piper 1.9, FFmpeg và tệp mô hình cùng cấu hình. [Mô hình Thorsten-Voice CC0](https://huggingface.co/Thorsten-Voice/Piper-Thorsten-CC0)

## Build, kiểm thử và triển khai

```sh
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

Với máy chủ bản build đang chạy: cài Chromium bằng `npx playwright install chromium`, sau đó chạy `node tests/goethe-b2-smoke.mjs`. Có thể đặt `GOETHE_BASE_URL` nếu cổng khác 3000. Kiểm tra schema bộ nhập với `python -m pip install jsonschema` và `python tests/validate-goethe-handoff.py`.

Trên Vercel, dùng preset Next.js, thư mục gốc của repository và lệnh build mặc định. Tạo Preview từ nhánh `codex/goethe-b2-master`, thử làm đề, ghi âm, tải JSON/TSV, rồi đưa lên production theo quy trình của dự án. Bản hiện tại không cần cơ sở dữ liệu hoặc API key.

Xem [trạng thái](docs/PROJECT_STATUS.md), [kiểm kê nội dung](docs/CONTENT_INVENTORY.md) và [kiểm thử](docs/TEST_REPORT.md).
