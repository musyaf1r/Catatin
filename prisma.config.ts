import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrasi memakai koneksi langsung (tanpa "-pooler").
  datasource: { url: process.env.DATABASE_URL_UNPOOLED },
});