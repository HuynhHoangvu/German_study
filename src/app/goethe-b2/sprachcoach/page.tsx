import Link from "next/link";
import Coach from "@/components/goethe/Coach";

export const metadata = { title: "Sprachcoach · Goethe B2 Master" };

export default function CoachPage() {
  return <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
    <Link href="/goethe-b2/lo-trinh" className="underline">Lộ trình</Link>
    <Coach />
  </div>;
}
