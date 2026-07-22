import Link from "next/link";
import { Card, Button } from "@astryxdesign/core";
import { chapters } from "@/content/chapters";

export default function Home() {
  const parts = Array.from(new Set(chapters.map((c) => c.part)));

  return (
    <main className="max-w-3xl mx-auto px-4 py-12 space-y-10">
      {/* padding is Astryx's native spacing step (8 = 32px), not Tailwind's p-8 */}
      <Card padding={8} className="space-y-4">
        <h1 className="text-3xl font-bold text-primary">
          Designing Data-Intensive Applications, interactively
        </h1>
        <p className="text-secondary">
          Twelve chapters, each with a deep explanation, a hand-built
          interactive visualization, a quiz, and flashcards. Sign in with
          Google to sync your progress across devices — or just start
          reading below.
        </p>
        <Button label="Browse chapters" variant="primary" href="#chapters" />
      </Card>

      <div id="chapters" className="space-y-10">
        {parts.map((part) => (
          <section key={part}>
            <h2 className="text-xl font-semibold mb-3 text-primary">
              {part}
            </h2>
            <ul className="space-y-2">
              {chapters
                .filter((c) => c.part === part)
                .map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/chapters/${c.slug}`}
                      className="hover:underline text-primary"
                    >
                      {c.number}. {c.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
