import Link from "next/link";
import { chapters } from "@/content/chapters";

export default function Home() {
  const parts = Array.from(new Set(chapters.map((c) => c.part)));

  return (
    <main className="max-w-3xl mx-auto px-4 py-12 space-y-10">
      <h1 className="text-3xl font-bold">
        Designing Data-Intensive Applications, interactively
      </h1>
      {parts.map((part) => (
        <section key={part}>
          <h2 className="text-xl font-semibold mb-3">{part}</h2>
          <ul className="space-y-2">
            {chapters
              .filter((c) => c.part === part)
              .map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/chapters/${c.slug}`}
                    className="hover:underline"
                  >
                    {c.number}. {c.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
