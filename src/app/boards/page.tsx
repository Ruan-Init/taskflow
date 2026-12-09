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
            <h1 className="text-2xl font-bold tracking-tight">My boards</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Pick a board to open it, or create a new one.
            </p>
          </div>
          <form action={createBoard} className="flex gap-2">
            <input
              name="title"
              type="text"
              required
              placeholder="New board name…"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-900"
            />
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              + New board
            </button>
          </form>
        </div>

        {boards.length === 0 ? (
          <p className="mt-10 rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
            You don&apos;t have any boards yet. Create your first one above.
          </p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => (
              <li
                key={board.id}
                className="group relative rounded-xl border border-zinc-200 bg-white p-5 shadow-sm hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700"
              >
                <Link href={`/boards/${board.id}`} className="block">
                  <h2 className="font-semibold">{board.title}</h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {board._count.columns} columns · updated{" "}
                    {board.updatedAt.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <span className="mt-4 inline-block text-sm font-medium text-indigo-600">
                    Open board →
                  </span>
                </Link>
                <form
                  action={deleteBoard.bind(null, board.id)}
                  className="absolute right-3 top-3"
                >
                  <button
                    type="submit"
                    title="Delete board"
                    aria-label={`Delete board ${board.title}`}
                    className="rounded-md px-2 py-1 text-sm text-zinc-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-red-950"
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
