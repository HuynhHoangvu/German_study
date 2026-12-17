import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.GOETHE_BASE_URL ?? "http://localhost:3100";
const browser = await chromium.launch({ executablePath: process.env.GOETHE_BROWSER });
const errors = [];
const context = await browser.newContext({ viewport: { width: 390, height: 800 } });
await context.addInitScript(() => {
  localStorage.setItem("german-study:tour:v1", "done");
  if (!localStorage.getItem("seeded")) {
    localStorage.setItem("seeded", "1");
    localStorage.setItem("german-study:vocab-status:v1", JSON.stringify({ gesundheit: { "bewegungsmangel": "known" } }));
  }
});
const page = await context.newPage();
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => message.type() === "error" && errors.push(message.text()));

try {
  await page.goto(base + "/topics/gesundheit");
  await page.getByRole("button", { name: /Schlechte Gewohnheiten/ }).first().waitFor();
  const reviews = await page.evaluate(() => JSON.parse(localStorage.getItem("deutsch-mindmap:goethe-b2:v1") ?? "{}").reviews ?? {});
  assert.ok(Object.keys(reviews).some((id) => id.startsWith("gesundheit:")), "migration của trạng thái từ cũ phải tạo lịch ôn");

  await page.getByRole("button", { name: /Học riêng nhóm này/ }).first().click();
  await page.getByRole("button", { name: "Bấm để lật thẻ" }).click();
  await page.getByRole("button", { name: "Chưa nhớ", exact: true }).click();
  const errorNotebook = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("deutsch-mindmap:goethe-b2:v1")).errors));
  assert.ok(errorNotebook.some((id) => id.startsWith("vocab:gesundheit:")), "chấm Quên phải vào sổ lỗi");

  await page.getByRole("button", { name: "Ngẫu nhiên" }).click();
  await page.getByRole("button", { name: /^Chưa thuộc/ }).click();
  await page.getByText(/^\d+ \/ \d+$/).first().waitFor();
  await page.getByRole("button", { name: /^Tất cả/ }).click();
  await page.goto(base + "/topics/praep-an");
  await page.getByRole("button", { name: /Học riêng nhóm này/ }).first().click();
  let eyeTested = false;
  for (let card = 0; card < 8 && !eyeTested; card++) {
    await page.getByRole("button", { name: "Bấm để lật thẻ" }).click();
    const eye = page.getByRole("button", { name: "Xem bản dịch ví dụ" });
    if (await eye.count()) {
      const before = await page.locator("p[lang=vi]").count();
      await eye.click();
      assert.equal(await page.locator("p[lang=vi]").count(), before + 1, "bấm mắt phải hiện thêm bản dịch ví dụ");
      await page.getByRole("button", { name: "Ẩn bản dịch ví dụ" }).click();
      assert.equal(await page.locator("p[lang=vi]").count(), before, "bấm mắt lần nữa phải ẩn lại");
      eyeTested = true;
    } else await page.getByRole("button", { name: "Đã nhớ" }).click();
  }
  assert.ok(eyeTested, "phải có thẻ có ví dụ để thử nút mắt");

  await page.goto(base + "/flashcard");
  const weak = page.getByRole("button", { name: /Ôn lại thẻ Quên và Khó/ });
  await weak.waitFor();
  assert.match(await weak.innerText(), /[1-9]\d* thẻ/, "thẻ vừa chấm Quên phải nằm trong bộ Quên và Khó");
  await weak.click();
  await page.getByRole("button", { name: "Bấm để lật thẻ" }).waitFor();

  // Trắc nghiệm: vào là có câu hỏi, chấm ngay, ghi lịch ôn từ câu đầu, không lộ đáp án qua nút nghe
  await page.goto(base + "/flashcard?chu-de=wissenschaft");
  await page.getByRole("button", { name: "Trắc nghiệm", exact: true }).click();
  const reviewCount = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("deutsch-mindmap:goethe-b2:v1")).reviews).length);
  const before = await reviewCount();
  await page.keyboard.press("1");
  await page.getByRole("status").filter({ hasText: /Chính xác|Đáp án đúng/ }).waitFor();
  assert.equal(await reviewCount(), before + 1, "chấm ngay phải ghi lịch ôn");
  await page.getByText("Xem ví dụ").click();
  await page.getByRole("button", { name: "Câu tiếp theo" }).click();
  await page.locator("main button[lang=vi]").first().click(); // bấm chuột rồi Enter vẫn phải sang câu
  await page.keyboard.press("Enter");
  await page.getByText("Câu 3 / 20").waitFor();
  await page.getByText(/^Kiểu câu hỏi/).click();
  await page.getByRole("button", { name: "Việt → Đức", exact: true }).click();
  assert.equal(await page.getByRole("button", { name: "Nghe", exact: true }).count(), 0, "Việt → Đức không được nghe trước khi trả lời");

  // Đề từ vựng: không chấm từng câu, nộp bài mới có điểm và mới ghi lịch ôn
  await page.getByRole("button", { name: "Đề từ vựng", exact: true }).click();
  const beforeExam = await reviewCount();
  await page.keyboard.press("1");
  assert.equal(await page.getByRole("status").filter({ hasText: /Chính xác|Đáp án đúng/ }).count(), 0, "đề thi không được chấm trước khi nộp");
  assert.equal(await reviewCount(), beforeExam, "chưa nộp thì chưa ghi lịch ôn");
  await page.getByRole("button", { name: /^Nộp bài và chấm/ }).click();
  await page.getByText(/^\d+\/20$/).waitFor();
  assert.ok((await reviewCount()) > beforeExam, "nộp bài phải ghi lịch ôn");

  await page.goto(base + "/goethe-b2/bai-tap?topic=umwelt");
  await page.getByRole("button", { name: "Câu tiếp theo" }).click();
  await page.reload();
  assert.match(await page.getByText(/^Câu \d+\/\d+$/).innerText(), /^Câu 2\//, "vị trí bài tập phải được nhớ sau khi tải lại");

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(base + "/topics/gesundheit");
  await page.getByRole("button", { name: "Mindmap", exact: true }).click();
  await page.getByRole("button", { name: "Mở rộng tất cả" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Mindmap", exact: true }).click();
  await page.getByRole("button", { name: "Thu gọn tất cả" }).waitFor();

  assert.deepEqual(errors, [], "không được có lỗi console");
  console.log("PASS · migration, sổ lỗi từ vựng, nhớ vị trí bài tập, nhớ trạng thái mở nhánh mindmap.");
} finally {
  await browser.close();
}
