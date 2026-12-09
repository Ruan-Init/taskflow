import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Local SQLite file. The .db file itself is gitignored (see .gitignore).
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  },
});
