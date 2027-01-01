import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Not env(): `prisma generate` runs on npm install, before .env exists.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});