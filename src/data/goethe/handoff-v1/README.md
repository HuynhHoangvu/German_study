# Goethe B2 Erwachsene · dữ liệu Đức–Việt 1.0.0

Bộ ôn cấp tốc dành cho người lớn và dữ liệu nhập cho agent Codex. Bắt đầu với lộ trình 7 ngày trong `data/study_plans.json` nếu sắp thi. Chọn `plan_days = 14` hoặc `30` nếu có thêm thời gian. Cả ba lộ trình đều đi qua 26 chủ đề của dự án. Mức A2/B1/B2 trong các thang nâng cấp là gợi ý giảng dạy theo cách dùng cụ thể.

## Dùng ngay

- Mở `data/topics.csv` để xem chủ đề, rồi lọc `data/lexicon.csv` và `data/exercises.csv` theo `topic_id`. Mỗi chủ đề có 5 mục từ/cụm được gắn loại, 1 thang nâng cấp và 3 bài tập.
- Dùng `data/grammar.json` và `data/redemittel.json` để soát bài viết hoặc chuẩn bị thảo luận.
- Đề M01 trong `exam/candidate.json` có Đọc 5 phần, Nghe 4 phần, Viết 2 nhiệm vụ và Nói 2 phần. Chọn một trong hai chủ đề thuyết trình trên thẻ của mình, hỏi đáp theo cặp, rồi thảo luận chung.
- Khi làm Đọc, tự bấm 65 phút. Với Nghe, nhờ người đọc hoặc dùng TTS tiếng Đức và làm theo số lượt của từng đoạn. Chỉ mở đáp án sau khi nộp.
- Dùng 75 phút cho Viết. Bài mẫu khoảng 150 từ cho bài diễn đàn và 100 từ cho tin nhắn trang trọng. Dùng 15 phút chuẩn bị và khoảng 15 phút thi Nói theo cặp. Nhờ người chấm áp dụng rubric và ghi bằng chứng cho từng tiêu chí.
- Nếu đã xem đề, dùng [Goethe B2 Erwachsene Modellsatz](https://www.goethe.de/ins/de/de/prf/gzb2/ue9.html) cho lần đo tiếp theo. Trang này có bản nghe khớp với đề chính thức của Goethe.

## Inventory

| Dữ liệu | Số lượng và phạm vi |
|---|---|
| Chủ đề và tiểu chủ đề | 26 chủ đề theo slug của dự án, 365 node nhánh |
| Mindmap | 1.345 node, gồm 26 gốc, 365 nhánh, 954 mục lá, cùng 1.476 cạnh |
| Từ/cụm có trường chuẩn hóa | 130 mục biên soạn, 26 mục mỗi loại gồm danh từ, động từ + giới từ, cụm danh từ, cụm động từ, kết hợp danh từ–động từ |
| Nâng cấp từ | 566 cặp từ nguồn dự án và 26 thang A2 → B1 → B2 có lưu ý cách dùng |
| Redemittel và ngữ pháp | 16 mẫu diễn đạt, 12 điểm ngữ pháp có ví dụ Đức–Việt |
| Bài tập | 90 mục gồm 26 mạo từ/số nhiều, 26 giới từ/cách, 26 câu luyện lập luận và 12 câu điền ngữ pháp |
| Lộ trình | 7, 14, 30 ngày, tổng 51 bản ghi |
| Đề M01 | 30 Đọc, 30 Nghe, 8 đoạn kịch bản, 2 bài Viết, 4 lựa chọn thuyết trình trên hai thẻ, 1 đề thảo luận chung |

Các tổng trên có thể giao nhau. Ví dụ, 365 tiểu chủ đề là một phần của 1.345 node. Xem `inventory.json` để biết số mục theo từng chủ đề và loại.

## Nhập dữ liệu

1. Đọc `sources.json`, `reference_site_audit.json`, `inventory.json` và `qa_report.json`. Dùng `schemas/*.schema.json` theo JSON Schema Draft 2020-12. Tên schema `data-*.schema.json` hoặc `exam-*.schema.json` ánh xạ theo thư mục và tên tệp. Kiểm toàn vẹn tham chiếu ngoài kiểm schema.
2. Ưu tiên JSON Unicode UTF-8. CSV có BOM, dùng dấu phẩy và quy tắc quote chuẩn. Ô mảng, đối tượng và boolean chứa JSON, còn ô rỗng đại diện cho trường vắng hoặc null. Dùng schema và tệp JSON tương ứng để giữ đúng kiểu.
3. Upsert theo `id`. Giữ nguyên slug trong `topics.id` để nối dự án. Nạp `mindmap_nodes` và `lexicon` trước `mindmap_edges`. Các ID node đã gồm slug và đường dẫn của node trong cây. `contains` là cạnh cây cha → con. `related_topic` là liên kết gợi ý một chiều giữa hai gốc. `has_study_entry` nối gốc với mục ôn chuẩn hóa.
4. `subtopics.id` trùng ID node tương ứng, vì đây là danh mục con tham chiếu cùng thực thể. Các lá nguồn giữ nhãn, nghĩa, ví dụ, ghi chú sẵn có. Trường thiếu được giữ null hoặc mảng rỗng. Trong 130 mục chuẩn hóa, `plural_de` là dạng viết đầy đủ chưa kèm mạo từ, `plural_status=rare` nhắc rằng dạng số nhiều ít dùng. `governed_case` dùng `Akk` và `Dat`. `noun_verb_connection` là nhãn học theo nghĩa rộng, gồm cả kết hợp từ thông dụng.
5. `upgrade_site` giữ bậc gợi ý và quan hệ đã có từ dự án. `upgrade_a2_b2` có một dòng mỗi chủ đề với bối cảnh chuyển cách diễn đạt. Hai nguồn có ID riêng. Dùng `usage_note_vi` để trình bày khác biệt sắc thái, nhất là khi hai cụm chỉ gần nghĩa.
6. Trong `exercises`, `ref_id` có thể trỏ sang từ/cụm, node mindmap hoặc ngữ pháp. Các bài mở có `answer=null`, `cues_de` và tiêu chí tự kiểm. Các bài điền và chọn dạng có khóa tường minh. Khi so đáp án tiếng Đức, trim khoảng trắng và chuẩn hóa Unicode NFC. Giữ chính tả, chữ hoa trong danh từ và dấu tiếng Đức cho bước nhận xét.
7. Đọc `study_plans.activities[].resource_ids` theo thứ tự. Tài nguyên có tiền tố `M01:` là bộ định vị theo mô-đun đề, gồm `M01:objective` cho Đọc/Nghe và `M01:review` cho buổi chữa. Tài nguyên source:goethe_practice trỏ sang URL trong sources.json. Các ID còn lại trỏ sang bài tập hoặc ngữ pháp.
8. Với mô phỏng thi, chỉ gửi `exam/candidate.json` tới màn hình thí sinh. Tải `exam/answer_key.json` ở chế độ chấm hoặc chữa bài. `item.options` là lựa chọn riêng cho câu. Nếu thiếu, dùng `part.options`. Chọn theo `option.id`, không suy từ vị trí. `exam/listening_scripts.json` dành cho người đọc, TTS hoặc chế độ xem lại.
9. Điểm Đọc/Nghe lấy trực tiếp từ `objective.score_by_raw[correct]`. Mốc kiểm thử gồm 0 → 0, 17 → 57, 18 → 60, 29 → 97, 30 → 100. Đạt từ 60/100 theo từng mô-đun. Với Viết/Nói, mỗi người chấm theo bậc A–E, áp dụng điều kiện phần bị 0 rồi cộng tiêu chí. Phát âm là một tiêu chí chung của phần Nói. Làm tròn kết quả sau khi tính trung bình hai lượt chấm. Quy trình chấm lần ba của Viết đưa sang người phụ trách. Mọi bài chưa có đánh giá của người chấm để `pending_human_review` và điểm null.

## Căn cứ và giới hạn

- Cấu trúc dựa trên bản Modellsatz Erwachsene và quy định Goethe hiệu lực từ ngày 1 tháng 9 năm 2025. Đề M01 do bộ dữ liệu này biên soạn. Độ khó, độ dài từng văn bản và khả năng phân loại thí sinh chưa được hiệu chuẩn.
- Phần Nghe có 8 đoạn với khoảng 1.821 từ kịch bản và khoảng 2.814 từ qua các lượt đọc, tính theo khoảng trắng và gồm nhãn người nói. `40` phút là mốc thời lượng Goethe. Thời lượng thực tế phụ thuộc tốc độ đọc và khoảng ngừng. Có 0 tệp audio. Luôn ghi rõ nếu phát bằng TTS và chỉ dùng audio của đề Goethe khi làm đúng đề Goethe.
- Đối chiếu triển khai với 566 cặp gốc → nâng cấp của bản cục bộ, đủ 30 mục nhóm nhỏ trong HTML. Phần bấm phát âm và tương tác chưa được kiểm bằng trình duyệt. Dữ liệu nhập từ cây và bảng cũ chưa qua biên tập từng dòng.
- Thang điểm Viết/Nói dùng mức điểm từ phiếu chấm. Mô tả bằng tiếng Việt là hướng dẫn luyện tập và không tạo điểm AI. Chấm phát âm cần bản thu hoặc nghe trực tiếp.
- Dữ liệu đề và mẫu trả lời giữ tiếng Đức để mô phỏng bài thi. Nghĩa, hướng dẫn học và giải thích tiêu chí dùng tiếng Việt. Đáp án khách quan có dẫn chứng ngắn bằng tiếng Đức.

