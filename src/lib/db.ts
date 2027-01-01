import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set. Add it to your .env file.");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// Next.js reloads modules in development. Keep one client across reloads.
const store = globalThis as unknown as { prisma?: PrismaClient };

export function getDb(): PrismaClient {
  store.prisma ??= createClient();
  return store.prisma;
}