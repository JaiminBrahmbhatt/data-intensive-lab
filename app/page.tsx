import { chapters } from "@/content/chapters";
import {
  ChapterGroupRows,
  HeroCTAs,
  SignInNote,
} from "@/components/home/HomeClientSections";

const PARTS = [
  "Foundations of Data Systems",
  "Distributed Data",
  "Derived Data",
] as const;

export default function Home() {
  const firstChapter = chapters[0];

  return (
    <main className="max-w-5xl mx-auto px-4">
      <section className="pt-20 pb-14 md:pt-24 md:pb-16">
        <span className="block text-[13px] uppercase tracking-[0.08em] text-accent mb-4">
          12 chapters · distributed &amp; data systems
        </span>
        <h1 className="font-heading font-extrabold text-[clamp(38px,5.6vw,68px)] leading-[1.05] tracking-[-0.02em] max-w-[16ch] mb-6 text-primary">
          Designing data-intensive systems, by building them.
        </h1>
        <p className="text-lg leading-relaxed max-w-[56ch] text-secondary mb-8">
          Each chapter pairs a clear explanation with a working simulation, a
          quiz, and flashcards — all twelve, built and ready.
        </p>
        <HeroCTAs firstChapterSlug={firstChapter.slug} />
        <SignInNote />
      </section>

      <hr className="border-t-2 border-[color:var(--color-border-default)]" />

      <section id="chapters" className="pt-12 pb-24 space-y-10">
        {PARTS.map((part) => (
          <div key={part}>
            <span className="block text-[13px] uppercase tracking-[0.08em] text-accent mb-2">
              {part}
            </span>
            <ChapterGroupRows
              chapters={chapters.filter((c) => c.part === part)}
            />
          </div>
        ))}
      </section>
    </main>
  );
}
