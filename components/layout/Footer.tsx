const BOOK_PDF_URL =
  "https://0-lucas.github.io/digital-garden/99.-Books/Martin-Kleppmann---Designing-Data-Intensive-Applications_-O%E2%80%99Reilly-Media-(2017).pdf";

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 py-6 text-sm text-neutral-600 dark:text-neutral-400">
      <div className="max-w-5xl mx-auto px-4 flex justify-between">
        <span>data-intensive-lab</span>
        <a
          href={BOOK_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-neutral-900 dark:hover:text-neutral-200"
        >
          Read the book (external PDF)
        </a>
      </div>
    </footer>
  );
}
