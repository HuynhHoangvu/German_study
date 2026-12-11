import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.GOETHE_BASE_URL || "http://localhost:3000";

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.GOETHE_BROWSER || undefined,
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, permissions: ["microphone"] });
    await page.addInitScript(() => window.localStorage.setItem("german-study:tour:v1", "done"));
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    await page.goto(base + "/nang-cap-tu");
    await page.getByText("566 cặp từ", { exact: false }).first().waitFor();
    await page.goto(base + "/goethe-b2/lo-trinh");
    await page.getByRole("heading", { name: "Lộ trình", exact: true }).waitFor();
    await page.getByLabel("Thời gian ôn").selectOption("7");
    await page.getByLabel("Phút mỗi ngày").selectOption("90");
    await page.getByRole("button", { name: "Lưu lộ trình", exact: true }).click();
    await page.getByText("90 phút/ngày", { exact: false }).waitFor();
    await page.getByRole("heading", { name: "Nội dung ngày 1 · Lộ trình 7 ngày" }).waitFor();
    await page.getByLabel("Hoàn thành Học từ mới theo chủ đề").check();
    await page.reload();
    await page.getByText("Hôm nay · 1/4 nhiệm vụ").waitFor();
    await page.getByText("Mở bài kiểm tra", { exact: true }).click();
    await page.getByLabel("über", { exact: true }).check();
    await page.getByRole("button", { name: "Chấm kiểm tra đầu vào" }).click();
    await page.getByText("0/12 câu đúng").waitFor();
    const error = page.locator("#so-loi li").filter({ hasText: "Viele Teilnehmer verzichten" });
    await error.getByText("Đối chiếu đáp án").click();
    await error.getByRole("button", { name: "Đã sửa · ôn sau 7 ngày" }).click();
    assert.equal(await error.count(), 0);

    await page.goto(base + "/goethe-b2");
    await page.getByRole("heading", { name: "Kho học Goethe B2" }).waitFor();
    assert.equal(await page.locator("#goethe-topic option").count(), 26);
    await page.locator("#goethe-topic").selectOption("wissenschaft");
    await page.getByRole("button", { name: "Sơ đồ lập luận" }).click();
    await page.getByText("Sollen Forschungsergebnisse leichter zugänglich sein?").waitFor();
    await page.getByRole("button", { name: "Flashcard & bài tập" }).click();
    await page.getByLabel("Tìm trong chủ đề").fill("mau khao sat");
    await page.getByRole("button", { name: "Gõ tiếng Đức" }).click();
    await page.getByLabel("Đáp án tiếng Đức").fill("die Stichprobe");
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await page.getByText("Khớp đáp án.").waitFor();
    await page.getByRole("button", { name: "Good", exact: true }).click();
    await page.getByText("Lần ôn tiếp theo:", { exact: false }).waitFor();

    await page.getByRole("link", { name: "Luyện đề 4 kỹ năng" }).click();
    await page.getByRole("listitem").filter({ hasText: "Umwelt und Nachhaltigkeit" }).getByRole("link", { name: "Mở đề" }).click();
    await page.getByRole("heading", { name: "Umwelt und Nachhaltigkeit" }).waitFor();
    await page.getByRole("button", { name: /Prüfungsmodus/ }).click();
    await page.getByRole("button", { name: "Bắt đầu thi", exact: true }).click();
    await page.getByLabel("Nils", { exact: true }).first().check();
    await page.getByRole("button", { name: "Đánh dấu xem lại" }).first().click();
    await page.reload();
    await page.getByRole("button", { name: /Prüfungsmodus/ }).click();
    assert.ok(await page.getByLabel("Nils", { exact: true }).first().isChecked());
    await page.getByText("Đã trả lời 1/30 · 1 đánh dấu").waitFor();
    await page.getByRole("button", { name: "Nộp kỹ năng" }).click();
    await page.getByRole("button", { name: "Xác nhận nộp" }).click();
    await page.getByRole("status").filter({ hasText: "1/30 câu đúng · 3/100" }).waitFor();

    await page.getByRole("button", { name: "Hören", exact: true }).click();
    await page.getByRole("button", { name: "Bắt đầu thi", exact: true }).click();
    assert.equal(await page.getByText("Bản chép lời", { exact: true }).count(), 0);
    const audioResponse = page.waitForResponse((response) => response.url().endsWith("/goethe-audio/umwelt-01/1-1.mp3"));
    await page.getByRole("button", { name: "Phát đoạn 1", exact: true }).click();
    assert.ok([200, 206].includes((await audioResponse).status()));
    await page.getByRole("button", { name: /Đang phát đoạn 1.*1 lượt/ }).waitFor();
    assert.ok(await page.getByRole("button", { name: /Đang phát đoạn 1/ }).isDisabled());
    await page.getByRole("button", { name: "Schreiben", exact: true }).click();
    await page.getByRole("button", { name: "Bắt đầu viết", exact: true }).click();
    await page.getByLabel("Bài viết của bạn").first().fill("Ich lerne gern hier.");
    await page.getByText("4 từ", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Sprechen", exact: true }).click();
    await page.getByRole("button", { name: "Ghi âm bài nói" }).first().click();
    await page.getByRole("button", { name: "Dừng ghi âm" }).click();
    await page.getByRole("link", { name: "Tải bản ghi" }).waitFor();
    await page.getByRole("button", { name: "Schreiben", exact: true }).click();
    assert.equal(await page.getByLabel("Bài viết của bạn").first().inputValue(), "Ich lerne gern hier.");

    await page.evaluate(() => {
      const key = "deutsch-mindmap:goethe-b2:v1";
      const progress = JSON.parse(localStorage.getItem(key));
      progress.attempts["umwelt-01:simulation:hoeren"].deadline = Date.now() - 3000;
      localStorage.setItem(key, JSON.stringify(progress));
    });
    await page.reload();
    await page.getByRole("button", { name: /Prüfungsmodus/ }).click();
    await page.getByRole("button", { name: "Hören", exact: true }).click();
    await page.getByRole("status").filter({ hasText: "0/30 câu đúng · 0/100" }).waitFor();

    const examM01 = await fetch(base + "/goethe-b2/de-thi/m01");
    const initialHtml = await examM01.text();
    assert.ok(!initialHtml.includes("Jannis nahm den Umzug zum Anlass"), "M01 leaks key to initial page");
    assert.ok(!initialHtml.includes("Der Rückgabeautomat bleibt nach Schließung") || !initialHtml.includes("Sie hatten vor, heute Ihre ausgeliehenen Bücher"), "M01 leaks transcript to initial page");
    await page.goto(base + "/goethe-b2/de-thi/m01");
    await page.getByRole("button", { name: /Prüfungsmodus/ }).click();
    await page.getByRole("button", { name: "Bắt đầu thi", exact: true }).click();
    await page.getByLabel("b · Jannis", { exact: true }).first().check();
    const stableChoice = await page.evaluate(() => JSON.parse(localStorage.getItem("deutsch-mindmap:goethe-b2:v1"))
      .attempts["m01:simulation:lesen"].answers["M01-L01"]);
    assert.equal(stableChoice, "b");
    await page.getByRole("button", { name: "Nộp kỹ năng" }).click();
    await page.getByRole("button", { name: "Xác nhận nộp" }).click();
    await page.getByRole("status").filter({ hasText: "1/30 câu đúng · 3/100" }).waitFor();
    await page.getByRole("button", { name: "Sprechen", exact: true }).click();
    await page.getByText("Thẻ A · chọn 1 trong 2 chủ đề", { exact: true }).click();
    await page.getByText("Den Arbeitsweg anders organisieren", { exact: true }).waitFor();
    await page.goto(base + "/goethe-b2/mindmap/umwelt");
    await page.getByText(/Danh sách \d+ nhánh/).waitFor();
    await page.goto(base + "/goethe-b2/bai-tap?topic=grammar");
    await page.getByText("Nhượng bộ ·", { exact: false }).waitFor();
    const grammar = page.locator("article").filter({ hasText: "Obwohl die Miete ___, bleiben wir." });
    for (let step = 0; step < 12 && !(await grammar.count()); step++) await page.getByRole("button", { name: /Câu tiếp theo|Xem kết quả/ }).click();
    await grammar.getByLabel("Đáp án", { exact: true }).fill("steigt");
    await grammar.getByRole("button", { name: "Kiểm tra đáp án" }).click();
    await grammar.getByRole("status").filter({ hasText: "Đúng" }).waitFor();
    await page.goto(base + "/goethe-b2/sprachcoach");
    await page.getByRole("button", { name: "Dùng câu ví dụ" }).click();
    await page.getByRole("button", { name: "Kiểm tra câu" }).click();
    await page.getByText("Ich interessiere mich für den Umweltschutz, weil er sehr wichtig ist.", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Lưu vào Fehlerbuch" }).click();
    await page.getByRole("link", { name: "Xem sổ lỗi sai" }).click();
    await page.locator("#so-loi").getByText("Ich interessiere mich über den Umweltschutz, weil er sehr wichtig sein.", { exact: true }).first().waitFor();

    for (const width of [320, 360, 375, 390, 414, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      for (const path of ["/goethe-b2/lo-trinh", "/goethe-b2", "/goethe-b2/de-thi/umwelt-01"]) {
        await page.goto(base + path);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), width + "px overflow: " + path);
      }
    }
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto(base + "/goethe-b2");
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--background").trim()), "#0a0a0a");
    assert.deepEqual(failures, []);

    const response = await fetch(base + "/goethe-b2/du-lieu/goethe-b2.json");
    assert.equal(response.status, 200);
    const bank = await response.json();
    assert.equal(bank.themes.length, 26);
    assert.equal(bank.handoff.subtopics.length, 365);
    assert.equal(bank.handoff.mindmapNodes.length, 1345);
    assert.equal(bank.handoff.mindmapEdges.length, 1476);
    assert.equal(bank.handoff.lexicon.length, 130);
    assert.equal(bank.grammarLessons.length, 12);
    assert.equal(bank.exercises.length, 90);
    assert.equal(bank.studyPlans.length, 51);
    assert.equal(bank.handoff.scoring.objective.score_by_raw[18], 60);
    assert.equal(bank.exams.find((paper) => paper.id === "m01").sprechen[0].roleCards.flatMap((card) => card.options).length, 4);
    assert.equal(bank.themes.flatMap((theme) => theme.subtopics).length, 156);
    assert.equal(new Set(bank.themes.map((theme) => theme.id)).size, 26);
    assert.deepEqual(bank.exams.map((paper) => paper.id), ["umwelt-01", "digital-02", "arbeit-03", "bildung-04", "gesundheit-05", "gesellschaft-06", "m01"]);
    const texts = new Set();
    for (const paper of bank.exams) {
      assert.deepEqual(paper.lesen.map((part) => part.questions.length), [9, 6, 6, 6, 3]);
      assert.deepEqual(paper.hoeren.map((part) => part.questions.length), [10, 6, 6, 8]);
      assert.deepEqual(paper.hoeren.map((part) => part.plays), [1, 2, 1, 2]);
      assert.equal(paper.schreiben.length, 2);
      assert.equal(paper.sprechen.length, 2);
      for (const part of [...paper.lesen, ...paper.hoeren]) {
        for (const question of part.questions) {
          assert.ok((question.options ?? part.labels)[question.answer]);
          assert.ok(question.evidence);
        }
        for (const passage of part.texts) {
          assert.ok(!texts.has(passage), "Duplicate passage in " + paper.id);
          texts.add(passage);
        }
      }
      for (const [partIndex, part] of paper.hoeren.entries()) {
        for (const trackIndex of part.texts.keys()) {
          const track = await fetch(base + "/goethe-audio/" + paper.id + "/" + (partIndex + 1) + "-" + (trackIndex + 1) + ".mp3", { method: "HEAD" });
          assert.equal(track.status, 200);
          assert.ok(Number(track.headers.get("content-length")) > 1000);
        }
      }
    }
    const tsvResponse = await fetch(base + "/goethe-b2/du-lieu/flashcards.tsv");
    const lines = (await tsvResponse.text()).trimEnd().split("\r\n");
    assert.equal(lines.length, bank.counts.lexicalEntries + 1);
    assert.equal(new Set(lines.map((line) => line.split("\t")[4])).size, lines.length);
    for (const line of lines) assert.equal(line.split("\t").length, 5);
    assert.equal((await fetch(base + "/goethe-b2/du-lieu/unknown")).status, 404);
    console.log(bank.counts);
    console.log("PASS · lộ trình, chẩn đoán, ôn lỗi, flashcard, lưu bài, nộp, hết giờ, audio, ghi âm, dữ liệu, mobile và dark mode.");
  } finally {
    await browser.close();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
