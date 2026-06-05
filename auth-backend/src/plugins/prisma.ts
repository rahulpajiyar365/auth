import fp from "fastify-plugin";
import { FastifyInstance } from "fastify";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { env } from "../config/env.js";

declare module "fastify" {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

export default fp(async (app: FastifyInstance) => {
  const pool = new pg.Pool({
    connectionString: env.DATABASE_URL,
  });

  const adapter = new PrismaPg(pool);

  const prisma = new PrismaClient({ adapter });

  await prisma.$connect();

  app.decorate("prisma", prisma);

  // 6. Clean up everything when the server stops
  app.addHook("onClose", async (instance) => {
    await instance.prisma.$disconnect();
    await pool.end(); // Safely unplug the phone lines
  });
});
