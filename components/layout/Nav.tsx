import Link from "next/link";
import { chapters } from "@/content/chapters";

export function Nav() {
  return (
    <nav className="border-b border-neutral-200 dark:border-neutral-800 py-4">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
        <Link href="/" className="font-semibold">
          data-intensive-lab
        </Link>
        <span className="text-sm text-neutral-600 dark:text-neutral-400">
          {chapters.length} chapters
        </span>
      </div>
    </nav>
  );
}
