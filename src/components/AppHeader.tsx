import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logOut } from "@/lib/actions";

export default async function AppHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200/80 bg-cream-50/85 px-6 py-3 backdrop-blur-md dark:border-pine-800 dark:bg-pine-950/85">
      <Link href="/boards" className="font-display text-lg font-semibold tracking-tight">
        Task<span className="text-brand-600 dark:text-brand-400">flow</span>
      </Link>
      <div className="flex items-center gap-3">
        {user && (
          <span className="hidden items-center gap-2 text-sm text-stone-600 sm:flex dark:text-stone-300">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 ring-1 ring-brand-200 dark:bg-brand-900/60 dark:text-brand-300 dark:ring-brand-800">
              {user.name.charAt(0).toUpperCase()}
            </span>
            {user.name}
          </span>
        )}
        <form action={logOut}>
          <button
            type="submit"
            className="rounded-full border border-stone-300 bg-white/70 px-3.5 py-1.5 text-sm font-medium shadow-sm transition hover:bg-white dark:border-pine-700 dark:bg-pine-900/70 dark:hover:bg-pine-800"
          >
            Log out
          </button>
        </form>
      </div>
    </header>
  );
}
