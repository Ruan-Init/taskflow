import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logOut } from "@/lib/actions";

export default async function AppHeader() {
  const user = await getCurrentUser();

  return (
    <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-3 dark:border-zinc-800 dark:bg-zinc-900">
      <Link href="/boards" className="text-lg font-bold tracking-tight">
        Task<span className="text-indigo-600">flow</span>
      </Link>
      <div className="flex items-center gap-4">
        {user && (
          <span className="hidden text-sm text-zinc-600 sm:block dark:text-zinc-400">
            {user.name}
          </span>
        )}
        <form action={logOut}>
          <button
            type="submit"
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Log out
          </button>
        </form>
      </div>
    </header>
  );
}
