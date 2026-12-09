import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createBoard, deleteBoard } from "@/lib/actions";
import AppHeader from "@/components/AppHeader";

export const dynamic = "force-dynamic";

export default async function BoardsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const boards = await prisma.board.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { columns: true } } },
  });

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">My boards</h1>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              Pick a board to open it, or create a new one.
            </p>
          </div>
          <form action={createBoard} className="flex gap-2">
            <input
              name="title"
              type="text"
              required
              placeholder="New board name…"
              className="rounded-full border border-stone-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-pine-700 dark:bg-pine-900"
            />
            <button
              type="submit"
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-500 active:scale-[0.98]"
            >
              + New board
            </button>
          </form>
        </div>

        {boards.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white/60 px-8 py-12 text-center dark:border-pine-700 dark:bg-pine-900/40">
            <span aria-hidden className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 dark:bg-brand-900/50 dark:text-brand-300 dark:ring-brand-800">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" stroke="currentColor" className="h-5 w-5">
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <path strokeLinecap="round" d="M9 4v16M15 4v16" />
              </svg>
            </span>
            <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
              You don&apos;t have any boards yet.
            </p>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Create your first one above.
            </p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => (
              <li
                key={board.id}
                className="group relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5 dark:border-pine-800 dark:bg-pine-900 dark:hover:border-brand-700"
              >
                <span aria-hidden className="block h-1.5 bg-gradient-to-r from-brand-500 via-brand-400 to-amber-300" />
                <Link href={`/boards/${board.id}`} className="block p-5 pt-4">
                  <h2 className="font-display text-lg font-semibold">{board.title}</h2>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    {board._count.columns} columns · updated{" "}
                    {board.updatedAt.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition group-hover:gap-2 dark:text-brand-400">
                    Open board <span aria-hidden>→</span>
                  </span>
                </Link>
                <form
                  action={deleteBoard.bind(null, board.id)}
                  className="absolute right-3 top-4"
                >
                  <button
                    type="submit"
                    title="Delete board"
                    aria-label={`Delete board ${board.title}`}
                    className="rounded-md px-2 py-1 text-sm text-stone-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-red-950"
                  >
                    ✕
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
