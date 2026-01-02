import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const GLOBAL_KEY = "__prisma_instance__";

export function getPrismaClient() {
  if (!globalThis[GLOBAL_KEY]) {
    console.log("[Prisma] Initializing...");
    globalThis[GLOBAL_KEY] = new PrismaClient({ adapter });
  }
  return globalThis[GLOBAL_KEY];
}
