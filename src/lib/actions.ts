"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Priority } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";

/* ---------------------------------- types --------------------------------- */

export type ActionResult = { ok: boolean; error?: string };

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Loads a board and verifies it belongs to the current user. */
async function requireBoard(boardId: string) {
  const user = await requireUser();
  const board = await prisma.board.findFirst({
    where: { id: boardId, userId: user.id },
  });
  if (!board) throw new Error("Board not found");
  return { user, board };
}

/* ---------------------------------- auth ---------------------------------- */

export async function signUp(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2) return { ok: false, error: "Please enter your name." };
  if (!/^\S+@\S+\.\S+$/.test(email))
    return { ok: false, error: "Please enter a valid email address." };
  if (password.length < 6)
    return { ok: false, error: "Password must be at least 6 characters." };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing)
    return { ok: false, error: "An account with this email already exists." };

  const user = await prisma.user.create({
    data: { name, email, password: await hashPassword(password) },
  });

  // Seed a starter board so the first login is not an empty screen.
  const board = await prisma.board.create({
    data: { title: "My first board", userId: user.id },
  });
  const todo = await prisma.column.create({
    data: { title: "To Do", position: 0, boardId: board.id },
  });
  const doing = await prisma.column.create({
    data: { title: "In Progress", position: 1, boardId: board.id },
  });
  await prisma.column.create({
    data: { title: "Done", position: 2, boardId: board.id },
  });
  await prisma.card.createMany({
    data: [
      {
        title: "Welcome to Taskflow",
        description: "Drag this card to another column to try drag & drop.",
        priority: Priority.MEDIUM,
        assignee: name,
        position: 0,
        columnId: todo.id,
      },
      {
        title: "Create your first card",
        description: "Use the '+ Add a card' button at the bottom of a column.",
        priority: Priority.LOW,
        assignee: "",
        position: 1,
        columnId: todo.id,
      },
      {
        title: "Try the filters",
        description: "Filter by text, priority or assignee above the board.",
        priority: Priority.HIGH,
        assignee: name,
        position: 0,
        columnId: doing.id,
      },
    ],
  });

  await createSession(user.id);
  redirect("/boards");
}

export async function logIn(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.password))) {
    return { ok: false, error: "Invalid email or password." };
  }

  await createSession(user.id);
  redirect("/boards");
}

export async function logOut(): Promise<void> {
  await destroySession();
  redirect("/login");
}

/* --------------------------------- boards --------------------------------- */

export async function createBoard(formData: FormData): Promise<void> {
  const user = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const board = await prisma.board.create({
    data: { title, userId: user.id },
  });
  await prisma.column.createMany({
    data: [
      { title: "To Do", position: 0, boardId: board.id },
      { title: "In Progress", position: 1, boardId: board.id },
      { title: "Done", position: 2, boardId: board.id },
    ],
  });
  revalidatePath("/boards");
}

export async function deleteBoard(boardId: string): Promise<void> {
  const { board } = await requireBoard(boardId);
  await prisma.board.delete({ where: { id: board.id } });
  revalidatePath("/boards");
  redirect("/boards");
}

/* --------------------------------- columns -------------------------------- */

export async function createColumn(
  boardId: string,
  formData: FormData,
): Promise<ActionResult> {
  const { board } = await requireBoard(boardId);
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { ok: false, error: "Column title is required." };

  const count = await prisma.column.count({ where: { boardId: board.id } });
  await prisma.column.create({
    data: { title, position: count, boardId: board.id },
  });
  revalidatePath(`/boards/${board.id}`);
  return { ok: true };
}

export async function renameColumn(
  columnId: string,
  title: string,
): Promise<ActionResult> {
  const column = await prisma.column.findUnique({
    where: { id: columnId },
    include: { board: true },
  });
  if (!column) return { ok: false, error: "Column not found." };
  await requireBoard(column.boardId);
  const clean = title.trim();
  if (!clean) return { ok: false, error: "Column title is required." };
  await prisma.column.update({ where: { id: columnId }, data: { title: clean } });
  revalidatePath(`/boards/${column.boardId}`);
  return { ok: true };
}

export async function deleteColumn(columnId: string): Promise<void> {
  const column = await prisma.column.findUnique({ where: { id: columnId } });
  if (!column) return;
  const { board } = await requireBoard(column.boardId);
  await prisma.column.delete({ where: { id: columnId } });
  // Compact the remaining positions.
  const rest = await prisma.column.findMany({
    where: { boardId: board.id },
    orderBy: { position: "asc" },
  });
  await prisma.$transaction(
    rest.map((c, i) =>
      prisma.column.update({ where: { id: c.id }, data: { position: i } }),
    ),
  );
  revalidatePath(`/boards/${board.id}`);
}

/* ---------------------------------- cards --------------------------------- */

function parsePriority(value: FormDataEntryValue | null): Priority {
  if (value === "LOW" || value === "MEDIUM" || value === "HIGH") return value;
  return Priority.MEDIUM;
}

export async function createCard(
  columnId: string,
  formData: FormData,
): Promise<ActionResult> {
  const column = await prisma.column.findUnique({ where: { id: columnId } });
  if (!column) return { ok: false, error: "Column not found." };
  await requireBoard(column.boardId);

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { ok: false, error: "Card title is required." };

  const count = await prisma.card.count({ where: { columnId } });
  await prisma.card.create({
    data: {
      title,
      description: String(formData.get("description") ?? "").trim(),
      priority: parsePriority(formData.get("priority")),
      assignee: String(formData.get("assignee") ?? "").trim(),
      position: count,
      columnId,
    },
  });
  revalidatePath(`/boards/${column.boardId}`);
  return { ok: true };
}

export async function updateCard(
  cardId: string,
  formData: FormData,
): Promise<ActionResult> {
  const card = await prisma.card.findUnique({
    where: { id: cardId },
    include: { column: true },
  });
  if (!card) return { ok: false, error: "Card not found." };
  await requireBoard(card.column.boardId);

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { ok: false, error: "Card title is required." };

  await prisma.card.update({
    where: { id: cardId },
    data: {
      title,
      description: String(formData.get("description") ?? "").trim(),
      priority: parsePriority(formData.get("priority")),
      assignee: String(formData.get("assignee") ?? "").trim(),
    },
  });
  revalidatePath(`/boards/${card.column.boardId}`);
  return { ok: true };
}

export async function deleteCard(cardId: string): Promise<void> {
  const card = await prisma.card.findUnique({
    where: { id: cardId },
    include: { column: true },
  });
  if (!card) return;
  const { board } = await requireBoard(card.column.boardId);
  const columnId = card.columnId;
  await prisma.card.delete({ where: { id: cardId } });
  const rest = await prisma.card.findMany({
    where: { columnId },
    orderBy: { position: "asc" },
  });
  await prisma.$transaction(
    rest.map((c, i) =>
      prisma.card.update({ where: { id: c.id }, data: { position: i } }),
    ),
  );
  revalidatePath(`/boards/${board.id}`);
}

/**
 * Moves a card to `targetColumnId` at `targetIndex` (0-based, within the
 * visible ordering of that column) and re-numbers positions in both columns.
 */
export async function moveCard(
  cardId: string,
  targetColumnId: string,
  targetIndex: number,
): Promise<ActionResult> {
  const card = await prisma.card.findUnique({
    where: { id: cardId },
    include: { column: true },
  });
  if (!card) return { ok: false, error: "Card not found." };
  const { board } = await requireBoard(card.column.boardId);

  const targetColumn = await prisma.column.findFirst({
    where: { id: targetColumnId, boardId: board.id },
  });
  if (!targetColumn) return { ok: false, error: "Target column not found." };

  const sourceCards = await prisma.card.findMany({
    where: { columnId: card.columnId },
    orderBy: { position: "asc" },
  });
  const targetCards =
    card.columnId === targetColumnId
      ? sourceCards
      : await prisma.card.findMany({
          where: { columnId: targetColumnId },
          orderBy: { position: "asc" },
        });

  const moving = sourceCards.find((c) => c.id === cardId);
  if (!moving) return { ok: false, error: "Card not found." };

  const withoutMoving = targetCards.filter((c) => c.id !== cardId);
  const index = Math.max(0, Math.min(targetIndex, withoutMoving.length));
  const ordered = [
    ...withoutMoving.slice(0, index),
    moving,
    ...withoutMoving.slice(index),
  ];

  const updates: Array<ReturnType<typeof prisma.card.update>> = [];
  if (card.columnId !== targetColumnId) {
    const remaining = sourceCards.filter((c) => c.id !== cardId);
    remaining.forEach((c, i) =>
      updates.push(
        prisma.card.update({ where: { id: c.id }, data: { position: i } }),
      ),
    );
  }
  ordered.forEach((c, i) =>
    updates.push(
      prisma.card.update({
        where: { id: c.id },
        data: { position: i, columnId: targetColumnId },
      }),
    ),
  );
  await prisma.$transaction(updates);
  revalidatePath(`/boards/${board.id}`);
  return { ok: true };
}
