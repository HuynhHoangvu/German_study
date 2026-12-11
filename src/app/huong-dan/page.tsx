import type { Metadata } from "next";

export const metadata: Metadata = { title: "Hướng dẫn và thuật ngữ | German Study" };

const guide = [
  { title: "Bắt đầu", items: ["Vào Luyện thi hoặc Tiến độ, tạo lộ trình: chọn ngày thi và số phút học mỗi ngày.", "Mỗi ngày mở trang Hôm nay để xem nhiệm vụ, thẻ đến hạn và lỗi cần ôn.", "Tiến độ lưu trong trình duyệt. Đổi máy hoặc xoá dữ liệu trình duyệt sẽ mất."] },
  { title: "Mindmap từ vựng", items: ["Bấm một nhánh để mở hoặc đóng các nhánh con.", "Bấm vào từ để xem nghĩa, định nghĩa tiếng Đức, từ đồng nghĩa và câu ví dụ.", "Bấm biểu tượng loa để nghe phát âm. Từ đã mở được tính vào tiến độ chủ đề."] },
  { title: "Bảng A2 → B2", items: ["Bấm một ô để nghe phát âm và xem nghĩa. Bấm lại ô đó, bấm ra ngoài hoặc nhấn Esc để ẩn khung.", "Dùng ô tìm kiếm và các nút lọc để chọn nhóm Giao tiếp hoặc Viết.", "Nút tô dạ quang đánh dấu từ cần nhớ. Bật Đã đánh dấu để chỉ xem các từ đó."] },
  { title: "Luyện thi", items: ["Chọn một đề, làm từng kỹ năng. Đọc và Nghe được chấm tự động, Viết và Nói bạn tự chấm theo thang điểm.", "Đề có bấm giờ. Hết giờ bài tự nộp.", "Câu sai được đưa vào sổ lỗi để ôn lại."] },
];

const glossary = [
  ["Lesen", "Đọc hiểu, một trong 4 kỹ năng thi."],
  ["Hören", "Nghe hiểu."],
  ["Schreiben", "Viết, ví dụ viết thư hoặc bài nêu ý kiến."],
  ["Sprechen", "Nói, gồm thuyết trình và thảo luận."],
  ["Modelltest", "Đề thi thử mô phỏng cấu trúc đề thật."],
  ["Redemittel", "Mẫu câu dùng sẵn để diễn đạt ý, ví dụ đồng ý, phản đối, nêu ví dụ."],
  ["Collocation", "Cụm từ hay đi cùng nhau, ví dụ eine Entscheidung treffen."],
  ["Konnektor", "Liên từ nối câu, ví dụ obwohl, deshalb, außerdem."],
  ["Präposition", "Giới từ. Mỗi giới từ đi với một cách (Akkusativ, Dativ)."],
  ["Akkusativ / Dativ", "Hai cách ngữ pháp thường gặp nhất, quyết định đuôi của mạo từ."],
  ["Thẻ ôn ngắt quãng", "Thẻ nhắc lại từ theo khoảng cách tăng dần: nhớ tốt thì lâu mới gặp lại, quên thì gặp lại sớm."],
  ["Sổ lỗi (Fehlerbuch)", "Danh sách câu bạn làm sai, kèm đáp án và giải thích, để ôn lại đến khi đúng."],
  ["Sprachcoach", "Công cụ sửa lỗi câu tiếng Đức theo quy tắc, chưa dùng AI."],
  ["A2 → B2", "Bảng thay từ đơn giản (A2) bằng từ chính xác hơn (B2) để bài viết và bài nói đạt điểm cao hơn."],
];

export default function GuidePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Hướng dẫn và thuật ngữ</h1>
      {guide.map((group) => (
        <section key={group.title} className="mt-8">
          <h2 className="text-lg font-bold">{group.title}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-600 dark:text-neutral-300">
            {group.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ))}
      <section className="mt-10">
        <h2 className="text-lg font-bold">Thuật ngữ</h2>
        <dl className="mt-3 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          {glossary.map(([term, meaning]) => (
            <div key={term} className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_1fr]">
              <dt lang="de" className="font-semibold">{term}</dt>
              <dd className="text-neutral-600 dark:text-neutral-300">{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
