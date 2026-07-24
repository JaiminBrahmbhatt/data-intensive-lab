import Link from "next/link";
import { Badge } from "@astryxdesign/core";
import { chapters } from "@/content/chapters";
import { SignInButton } from "@/components/auth/SignInButton";

export function Nav() {
  return (
    <nav className="border-b border-[color:var(--color-border-default)] bg-surface py-4">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
        <Link href="/" className="font-semibold text-primary">
          data-intensive-lab
        </Link>
        <div className="flex items-center gap-4">
          <Badge variant="neutral" label={`${chapters.length} chapters`} />
          <SignInButton />
        </div>
      </div>
    </nav>
  );
}
