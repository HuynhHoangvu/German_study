import { bank, flashcardTsv } from "@/data/goethe";

export function generateStaticParams() {
  return [{ format: "goethe-b2.json" }, { format: "flashcards.tsv" }];
}

export async function GET(_: Request, { params }: { params: Promise<{ format: string }> }) {
  const { format } = await params;
  if (format === "goethe-b2.json") {
    return new Response(JSON.stringify(bank, null, 2), {
      headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="goethe-b2.json"' },
    });
  }
  if (format === "flashcards.tsv") {
    return new Response(flashcardTsv(), {
      headers: { "Content-Type": "text/tab-separated-values; charset=utf-8", "Content-Disposition": 'attachment; filename="flashcards.tsv"' },
    });
  }
  return new Response("Định dạng không tồn tại.", { status: 404 });
}
