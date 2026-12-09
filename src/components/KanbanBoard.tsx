"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Card, ColumnWithCards, Priority } from "@/lib/types";
import {
  createCard,
  createColumn,
  deleteCard,
  deleteColumn,
  moveCard,
  renameColumn,
  updateCard,
} from "@/lib/actions";

const PRIORITY_STYLE: Record<Priority, string> = {
  LOW: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  MEDIUM: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  HIGH: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

type Props = { boardId: string; columns: ColumnWithCards[] };

export default function KanbanBoard({ boardId, columns }: Props) {
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | Priority>("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  const filtersActive =
    search.trim() !== "" || priorityFilter !== "ALL" || assigneeFilter !== "ALL";

  const assignees = useMemo(() => {
    const set = new Set<string>();
    for (const col of columns)
      for (const card of col.cards) if (card.assignee) set.add(card.assignee);
    return [...set].sort();
  }, [columns]);

  const visible = (card: Card) => {
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${card.title} ${card.description} ${card.assignee}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (priorityFilter !== "ALL" && card.priority !== priorityFilter)
      return false;
    if (assigneeFilter !== "ALL" && card.assignee !== assigneeFilter)
      return false;
    return true;
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || filtersActive) return;

    const cardId = String(active.id).replace("card-", "");
    const overId = String(over.id);

    let targetColumnId: string;
    let targetIndex: number;

    if (overId.startsWith("column-")) {
      targetColumnId = overId.replace("column-", "");
      const col = columns.find((c) => c.id === targetColumnId);
      targetIndex = col ? col.cards.length : 0;
    } else {
      const overCardId = overId.replace("card-", "");
      const col = columns.find((c) =>
        c.cards.some((card) => card.id === overCardId),
      );
      if (!col) return;
      targetColumnId = col.id;
      targetIndex = col.cards.findIndex((card) => card.id === overCardId);
    }

    const sourceCol = columns.find((c) =>
      c.cards.some((card) => card.id === cardId),
    );
    if (
      sourceCol &&
      sourceCol.id === targetColumnId &&
      sourceCol.cards.findIndex((c) => c.id === cardId) === targetIndex
    ) {
      return; // dropped in the same spot
    }
    await moveCard(cardId, targetColumnId, targetIndex);
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 bg-white px-6 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search cards…"
          aria-label="Search cards"
          className="min-w-48 flex-1 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 sm:max-w-xs dark:border-zinc-700"
        />
        <select
          value={priorityFilter}
          onChange={(e) =>
            setPriorityFilter(e.target.value as "ALL" | Priority)
          }
          aria-label="Filter by priority"
          className="rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
        >
          <option value="ALL">All priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          aria-label="Filter by assignee"
          className="rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
        >
          <option value="ALL">All assignees</option>
          {assignees.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        {filtersActive && (
          <p className="text-xs text-zinc-500">
            Drag &amp; drop is paused while filters are active.
          </p>
        )}
      </div>

      {/* Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-1 items-start gap-4 overflow-x-auto p-6">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              filtersActive={filtersActive}
              visible={visible}
              onEditCard={setEditingCard}
            />
          ))}
          <AddColumnForm boardId={boardId} />
        </div>
      </DndContext>

      {editingCard && (
        <CardModal card={editingCard} onClose={() => setEditingCard(null)} />
      )}
    </div>
  );
}

/* --------------------------------- column --------------------------------- */

function KanbanColumn({
  column,
  filtersActive,
  visible,
  onEditCard,
}: {
  column: ColumnWithCards;
  filtersActive: boolean;
  visible: (card: Card) => boolean;
  onEditCard: (card: Card) => void;
}) {
  const { setNodeRef } = useDroppable({ id: `column-${column.id}` });
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState(false);

  const shownCards = column.cards.filter(visible);

  return (
    <section
      ref={setNodeRef}
      className="flex w-72 shrink-0 flex-col rounded-xl border border-zinc-200 bg-zinc-100/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/70"
    >
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        {renaming ? (
          <form
            action={async (fd: FormData) => {
              await renameColumn(column.id, String(fd.get("title") ?? ""));
              setRenaming(false);
            }}
            className="flex flex-1 gap-1"
          >
            <input
              name="title"
              defaultValue={column.title}
              autoFocus
              required
              aria-label="Column title"
              className="w-full rounded-md border border-indigo-400 px-2 py-1 text-sm outline-none dark:bg-zinc-800"
            />
            <button
              type="submit"
              className="rounded-md bg-indigo-600 px-2 text-sm font-medium text-white"
            >
              Save
            </button>
          </form>
        ) : (
          <>
            <h2 className="truncate text-sm font-semibold">
              {column.title}{" "}
              <span className="font-normal text-zinc-500">
                {shownCards.length}
              </span>
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRenaming(true)}
                title="Rename column"
                aria-label={`Rename column ${column.title}`}
                className="rounded px-1.5 py-0.5 text-xs text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 dark:hover:bg-zinc-800"
              >
                ✎
              </button>
              <form action={deleteColumn.bind(null, column.id)}>
                <button
                  type="submit"
                  title="Delete column (cards inside are deleted too)"
                  aria-label={`Delete column ${column.title}`}
                  className="rounded px-1.5 py-0.5 text-xs text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                >
                  ✕
                </button>
              </form>
            </div>
          </>
        )}
      </div>

      <SortableContext
        items={shownCards.map((c) => `card-${c.id}`)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="flex min-h-10 flex-col gap-2">
          {shownCards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              disabled={filtersActive}
              onEdit={() => onEditCard(card)}
            />
          ))}
        </ul>
      </SortableContext>

      {shownCards.length === 0 && (
        <p className="py-3 text-center text-xs text-zinc-500">
          {column.cards.length === 0 ? "No cards yet." : "No cards match the filters."}
        </p>
      )}

      {adding ? (
        <form
          action={async (fd: FormData) => {
            const res = await createCard(column.id, fd);
            if (res.ok) setAdding(false);
          }}
          className="mt-2 space-y-2 rounded-lg bg-white p-3 shadow-sm dark:bg-zinc-800"
        >
          <input
            name="title"
            required
            autoFocus
            placeholder="Card title"
            aria-label="Card title"
            className="w-full rounded-md border border-zinc-300 bg-transparent px-2 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700"
          />
          <input
            name="assignee"
            placeholder="Assignee (optional)"
            aria-label="Assignee"
            className="w-full rounded-md border border-zinc-300 bg-transparent px-2 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700"
          />
          <select
            name="priority"
            defaultValue="MEDIUM"
            aria-label="Priority"
            className="w-full rounded-md border border-zinc-300 bg-transparent px-2 py-1.5 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="LOW">Low priority</option>
            <option value="MEDIUM">Medium priority</option>
            <option value="HIGH">High priority</option>
          </select>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Add card
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="rounded-md px-3 py-1.5 text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="mt-2 rounded-lg px-3 py-2 text-left text-sm text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          + Add a card
        </button>
      )}
    </section>
  );
}

/* ---------------------------------- card ---------------------------------- */

function KanbanCard({
  card,
  disabled,
  onEdit,
}: {
  card: Card;
  disabled: boolean;
  onEdit: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `card-${card.id}`, disabled });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-lg border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-800 ${
        isDragging ? "opacity-50 shadow-lg" : ""
      } ${disabled ? "" : "cursor-grab active:cursor-grabbing"}`}
    >
      <div {...attributes} {...listeners}>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium leading-snug">{card.title}</h3>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_STYLE[card.priority]}`}
          >
            {card.priority}
          </span>
        </div>
        {card.description && (
          <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
            {card.description}
          </p>
        )}
        {card.assignee && (
          <p className="mt-2 text-xs text-zinc-500">
            <span className="mr-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {card.assignee.charAt(0).toUpperCase()}
            </span>
            {card.assignee}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="mt-2 text-xs font-medium text-indigo-600 hover:underline"
      >
        Edit
      </button>
    </li>
  );
}

/* ------------------------------ add column -------------------------------- */

function AddColumnForm({ boardId }: { boardId: string }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-72 shrink-0 rounded-xl border border-dashed border-zinc-300 px-4 py-3 text-left text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
      >
        + Add another column
      </button>
    );
  }
  return (
    <form
      action={async (fd: FormData) => {
        const res = await createColumn(boardId, fd);
        if (res.ok) setOpen(false);
      }}
      className="w-72 shrink-0 space-y-2 rounded-xl border border-zinc-200 bg-zinc-100/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/70"
    >
      <input
        name="title"
        required
        autoFocus
        placeholder="Column title"
        aria-label="Column title"
        className="w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Add column
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md px-3 py-1.5 text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

/* ------------------------------- card modal ------------------------------- */

function CardModal({ card, onClose }: { card: Card; onClose: () => void }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Edit card"
    >
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-semibold">Edit card</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded px-2 py-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            ✕
          </button>
        </div>
        <form
          action={async (fd: FormData) => {
            const res = await updateCard(card.id, fd);
            if (res.ok) onClose();
          }}
          className="mt-4 space-y-4"
        >
          <div>
            <label htmlFor="edit-title" className="mb-1 block text-sm font-medium">
              Title
            </label>
            <input
              id="edit-title"
              name="title"
              defaultValue={card.title}
              required
              className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700"
            />
          </div>
          <div>
            <label htmlFor="edit-description" className="mb-1 block text-sm font-medium">
              Description
            </label>
            <textarea
              id="edit-description"
              name="description"
              defaultValue={card.description}
              rows={3}
              className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-priority" className="mb-1 block text-sm font-medium">
                Priority
              </label>
              <select
                id="edit-priority"
                name="priority"
                defaultValue={card.priority}
                className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label htmlFor="edit-assignee" className="mb-1 block text-sm font-medium">
                Assignee
              </label>
              <input
                id="edit-assignee"
                name="assignee"
                defaultValue={card.assignee}
                placeholder="Who is on it?"
                className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700"
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            {confirmDelete ? (
              <span className="flex items-center gap-2 text-sm">
                Delete this card?
                <button
                  type="button"
                  onClick={async () => {
                    await deleteCard(card.id);
                    onClose();
                  }}
                  className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-500"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-md px-2.5 py-1 text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800"
                >
                  Keep it
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
              >
                Delete card
              </button>
            )}
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
