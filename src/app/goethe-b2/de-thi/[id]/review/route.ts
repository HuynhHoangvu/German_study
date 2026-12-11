import { bank } from "@/data/goethe";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const skill = new URL(request.url).searchParams.get("skill");
  const paper = bank.exams.find((item) => item.id === id);
  if (!paper || (skill !== "lesen" && skill !== "hoeren" && skill !== "schreiben" && skill !== "sprechen")) {
    return Response.json({ error: "Không tìm thấy nội dung chữa bài." }, { status: 404 });
  }
  if (skill === "lesen" || skill === "hoeren") {
    return Response.json({
      answers: paper[skill].map((part) => part.questions.map(({ answer, evidence }) => ({ answer, evidence }))),
      scripts: skill === "hoeren" ? paper.hoeren.map((part) => part.texts) : [],
    });
  }
  return Response.json(paper[skill].map(({ sample, hints }) => ({ sample, hints })));
}
