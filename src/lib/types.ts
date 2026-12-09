import type { Board, Card, Column, Priority } from "@prisma/client";

export type { Board, Card, Column, Priority };

export type ColumnWithCards = Column & { cards: Card[] };
export type BoardWithColumns = Board & { columns: ColumnWithCards[] };
