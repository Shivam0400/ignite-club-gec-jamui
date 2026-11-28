import fs from "node:fs";
import path from "node:path";

const dbUrl = process.env.DATABASE_URL || "";
const root = process.cwd();
const targetSchema = path.join(root, "prisma", "schema.prisma");
const pgSchema = path.join(root, "prisma", "schema.postgresql.prisma");

if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
  fs.copyFileSync(pgSchema, targetSchema);
  console.log("[prepare-prisma] Configured Prisma schema for PostgreSQL.");
} else {
  console.log("[prepare-prisma] Using default SQLite Prisma schema for local dev.");
}
