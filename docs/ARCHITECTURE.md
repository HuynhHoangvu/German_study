# Kiến trúc German_study

Next.js 16 (App Router) + React 19 + Tailwind 4. Không có backend và không có database. Tiến độ học lưu trong localStorage của trình duyệt. Hầu hết trang được tạo sẵn thành HTML tĩnh khi build.

## Các khu vực

| Khu vực | Route | Nội dung |
|---|---|---|
| Trang chủ | `/` | Danh sách chủ đề từ vựng, ngữ pháp, giới từ |
| Dashboard | `/dashboard` | Tiến độ toàn khoá, gợi ý học tiếp, chiến lược 4 kỹ năng, lộ trình 4 tuần |
| Chủ đề (mindmap) | `/topics/[slug]` | 47 mindmap từ vựng, ngữ pháp, giới từ |
| Đề thi thử cũ | `/de-thi`, `/de-thi/[examId]` | Đề mock Arbeit, Umwelt (chấm bằng checklist) |
| Nâng cấp từ | `/nang-cap-tu` | Bảng A1/A2 → B2, 566 cặp từ, bút dạ quang |
| Goethe B2 Master | `/goethe-b2/*` | Hub, lộ trình, đề thi 4 kỹ năng, bài tập, Sprachcoach, mindmap bàn giao, tải dữ liệu |

Routes của Goethe B2: `/goethe-b2`, `/lo-trinh`, `/de-thi`, `/de-thi/[id]`, `/de-thi/[id]/review` (API chấm), `/bai-tap`, `/sprachcoach`, `/mindmap/[id]`, `/du-lieu/[format]` (json, tsv).

## Cấu trúc thư mục

```
src/
  app/          Trang và route (một thư mục mỗi khu vực)
  components/
    mindmap/    MindMap, VocabNode, NodeDetailPanel
    topics/     TopicCard, RandomTopicButton, SuggestionCard, VisitTracker
    wort-upgrade/  WortUpgradeTable
    exam/       ChecklistScorer, QuestionList (đề thi cũ)
    goethe/     GoetheBank, MasterDashboard, ExamPractice, Coach, HandoffExercises
  data/
    topics/     47 file chủ đề, index.ts gom nhóm
    wortUpgrade/  Dữ liệu bảng nâng cấp từ, chia theo từ loại
    mockExams/  Đề thi thử cũ
    goethe/     Ngân hàng Goethe B2, handoff-v1/ là bộ dữ liệu bàn giao gốc (JSON, CSV)
    examPrep.ts Chiến lược kỹ năng, Redemittel, lộ trình 4 tuần
  lib/          progress, goetheProgress, examProgress, layout (bố cục mindmap), speech, icons, shuffle
  types/        topic.ts, exam.ts
public/goethe-audio/   56 file mp3 theo đề (m01, digital-02, ...)
scripts/               Tạo audio
tests/                 Smoke test Playwright, kiểm tra dữ liệu bàn giao
docs/                  Tài liệu
```

## Luồng dữ liệu

- Dữ liệu là file TypeScript hoặc JSON trong `src/data`, được import trực tiếp vào trang lúc build.
- Tiến độ: `lib/progress.ts` (chủ đề), `lib/goetheProgress.ts` (Goethe), `lib/examProgress.ts` (đề cũ). Tất cả ghi localStorage.
- Phát âm: `lib/speech.ts` dùng Web Speech API của trình duyệt. Audio nghe đề dùng mp3 trong `public/goethe-audio`.
- Chỉ có 3 route chạy động: `/de-thi/[examId]`, `/goethe-b2/bai-tap`, `/goethe-b2/de-thi/[id]/review`.

## Vấn đề hiện tại (đầu vào cho việc thiết kế lại)

1. Có hai bộ "đề thi" riêng (`/de-thi` cũ và `/goethe-b2/de-thi` mới), người dùng dễ nhầm.
2. Có hai "dashboard": `/dashboard` (tiến độ chủ đề) và `MasterDashboard` trong Goethe (lộ trình). Chưa có một trang tổng.
3. `/nang-cap-tu` vừa là bảng từ vựng, vừa là cổng vào Goethe B2 Master.
4. Menu trên cùng phẳng, chưa chia mục: Gợi ý học, Đề thi thử, Goethe B2, A2 → B2, Chủ đề.
5. Tiến độ chỉ ở localStorage, không đồng bộ giữa các máy.

## Gợi ý chia mục cho dashboard mới

- **Hôm nay**: nhiệm vụ trong ngày (từ lộ trình), nút Học ngẫu nhiên.
- **Từ vựng**: chủ đề, nâng cấp A2 → B2, flashcard ôn ngắt quãng.
- **Ngữ pháp**: ngữ pháp, giới từ, bài tập.
- **Luyện thi**: đề 4 kỹ năng (gộp đề cũ vào), chiến lược, Sprachcoach.
- **Tiến độ**: tiến độ toàn khoá, sổ lỗi.
