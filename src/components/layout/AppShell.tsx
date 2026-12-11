"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChartColumn, CircleHelp, GraduationCap, House, SpellCheck } from "lucide-react";
import JourneyBar from "@/components/layout/JourneyBar";
import Tour, { openTourEvent } from "@/components/layout/Tour";
import RandomTopicButton from "@/components/topics/RandomTopicButton";

const sections = [
  { id: "home", label: "Hôm nay", icon: House, href: "/", match: ["/hanh-trinh"], links: [{ label: "Việc hôm nay", href: "/" }, { label: "Đổi chủ đề", href: "/hanh-trinh" }] },
  {
    id: "vocab", label: "Từ vựng", icon: BookOpen, href: "/chu-de", match: ["/chu-de", "/topics", "/nang-cap-tu", "/flashcard", "=/goethe-b2"],
    links: [{ label: "Chủ đề và mindmap", href: "/chu-de" }, { label: "Nâng cấp A2 → B2", href: "/nang-cap-tu" }, { label: "Flashcard", href: "/flashcard" }, { label: "Kho từ Goethe B2", href: "/goethe-b2" }],
  },
  {
    id: "grammar", label: "Ngữ pháp", icon: SpellCheck, href: "/goethe-b2/bai-tap", match: ["/goethe-b2/bai-tap"],
    links: [{ label: "Bài tập ngữ pháp", href: "/goethe-b2/bai-tap" }],
  },
  {
    id: "exam", label: "Luyện thi", icon: GraduationCap, href: "/goethe-b2/de-thi", match: ["/goethe-b2/de-thi"],
    links: [
      { label: "Đề thi Goethe B2", href: "/goethe-b2/de-thi" },
    ],
  },
  {
    id: "progress", label: "Tiến độ", icon: ChartColumn, href: "/goethe-b2/lo-trinh", match: ["/goethe-b2/lo-trinh", "/dashboard", "/goethe-b2/mindmap"],
    links: [{ label: "Lộ trình và sổ lỗi", href: "/goethe-b2/lo-trinh" }, { label: "Tiến độ chủ đề", href: "/dashboard" }],
  },
];

function isActive(pathname: string, section: (typeof sections)[number]) {
  if (section.href === "/" && pathname === "/") return true;
  return section.match.some((prefix) => prefix.startsWith("=") ? pathname === prefix.slice(1) : pathname === prefix || pathname.startsWith(prefix + "/"));
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r border-[var(--border)] bg-[var(--surface)] p-4 md:flex">
        <Link href="/" className="px-2 text-lg font-bold tracking-tight">German Study</Link>
        <nav aria-label="Điều hướng chính" className="flex flex-col gap-4">
          {sections.map((section) => {
            const active = isActive(pathname, section);
            return (
              <div key={section.label}>
                <Link
                  href={section.href}
                  data-tour={"nav-" + section.id}
                  className={"flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold " + (active ? "bg-[var(--brand-soft)]" : "text-neutral-500 hover:bg-[var(--brand-soft)]")}
                >
                  <section.icon size={18} strokeWidth={1.75} aria-hidden />
                  {section.label}
                </Link>
                {section.links.length > 1 && (
                  <ul className="ml-4 mt-1 border-l border-[var(--border)] pl-3">
                    {section.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className={"block py-1 text-sm " + (pathname === link.href ? "font-semibold" : "text-neutral-500 hover:text-[var(--foreground)]")}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-2">
          <button type="button" onClick={() => window.dispatchEvent(new Event(openTourEvent))} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-neutral-500 hover:bg-[var(--brand-soft)]">
            <CircleHelp size={18} strokeWidth={1.75} aria-hidden />
            Hướng dẫn
          </button>
          <RandomTopicButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        {sections.filter((section) => isActive(pathname, section) && section.links.length > 1).map((section) => (
          <nav key={section.label} aria-label={section.label} className="flex gap-2 overflow-x-auto border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2 md:hidden">
            {section.links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}
                className={"shrink-0 rounded-full border px-3 py-1.5 text-sm " + (pathname === link.href ? "border-[var(--foreground)] font-semibold" : "border-[var(--border)] text-neutral-500")}>
                {link.label}
              </Link>
            ))}
          </nav>
        ))}
        <JourneyBar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--border)] py-6 text-center text-xs text-neutral-400">
          German Study · Tài liệu tự tổng hợp phục vụ ôn luyện tiếng Đức B2
        </footer>
      </div>

      <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] md:hidden">
        {sections.map((section) => {
          const active = isActive(pathname, section);
          return (
            <Link key={section.label} href={section.href} data-tour={"nav-" + section.id} aria-current={active ? "page" : undefined}
              className={"flex flex-col items-center gap-0.5 py-2 text-[11px] " + (active ? "font-semibold" : "text-neutral-500")}>
              <section.icon size={22} strokeWidth={active ? 2.25 : 1.5} aria-hidden />
              {section.label}
            </Link>
          );
        })}
      </nav>
      <Tour />
    </div>
  );
}
