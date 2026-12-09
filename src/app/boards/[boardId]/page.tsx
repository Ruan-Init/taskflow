import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { deleteBoard } from "@/lib/actions";
import AppHeader from "@/components/AppHeader";
import KanbanBoard from "@/components/KanbanBoard";

export const dynamic = "force-dynamic";

export default async function BoardPage({
  params,
}: {
  params: Promise<{ boardId: string }>;
}) {
  const { boardId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const board = await prisma.board.findFirst({
    where: { id: boardId, userId: user.id },
    include: {
      columns: {
        orderBy: { position: "asc" },
        include: { cards: { orderBy: { position: "asc" } } },
      },
    },
  });
  if (!board) notFound();

  const totalCards = board.columns.reduce(
    (sum, col) => sum + col.cards.length,
    0,
  );

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <AppHeader />
      <div className="flex flex-wrap items-center gap-3 border-b border-stone-200/80 bg-white/80 px-6 py-4 backdrop-blur dark:border-pine-800 dark:bg-pine-900/80">
        <Link
          href="/boards"
          className="rounded-full px-2.5 py-1 text-sm font-medium text-stone-600 transition hover:bg-stone-900/5 dark:text-stone-400 dark:hover:bg-white/10"
        >
          ← All boards
        </Link>
        <h1 className="font-display text-2xl font-semibold tracking-tight">{board.title}</h1>
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100 dark:bg-brand-900/50 dark:text-brand-300 dark:ring-brand-800">
          {board.columns.length} columns · {totalCards} cards
        </span>
        <form
          action={deleteBoard.bind(null, board.id)}
          className="ml-auto"
        >
          <button
            type="submit"
            className="rounded-full border border-red-200 bg-white/70 px-3 py-1.5 text-sm font-medium text-red-600 shadow-sm transition hover:bg-red-50 dark:border-red-900 dark:bg-pine-900/70 dark:hover:bg-red-950/70"
          >
            Delete board
          </button>
        </form>
      </div>
      <KanbanBoard boardId={board.id} columns={board.columns} />
    </div>
  );
}
