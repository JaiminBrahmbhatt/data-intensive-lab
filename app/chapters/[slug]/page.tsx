import { notFound } from "next/navigation";
import { getChapterBySlug, chapters } from "@/content/chapters";

export function generateStaticParams() {
  return chapters.map((c) => ({ slug: c.slug }));
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const chapter = getChapterBySlug(slug);
  if (!chapter) notFound();

  const { default: ChapterContent } = await import(
    `@/content/chapters/${chapter.slug}.mdx`
  );

  return (
    <article className="prose dark:prose-invert max-w-3xl mx-auto py-12">
      <h1>
        Chapter {chapter.number}: {chapter.title}
      </h1>
      <ChapterContent />
    </article>
  );
}
