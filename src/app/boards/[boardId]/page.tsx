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
      <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <Link
          href="/boards"
          className="rounded-lg px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          ← All boards
        </Link>
        <h1 className="text-xl font-bold tracking-tight">{board.title}</h1>
        <span className="text-sm text-zinc-500">
          {board.columns.length} columns · {totalCards} cards
        </span>
        <form
          action={deleteBoard.bind(null, board.id)}
          className="ml-auto"
        >
          <button
            type="submit"
            className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
          >
            Delete board
          </button>
        </form>
      </div>
      <KanbanBoard boardId={board.id} columns={board.columns} />
    </div>
  );
}
