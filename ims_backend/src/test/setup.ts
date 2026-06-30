import { config } from "dotenv";
import { afterAll } from "vitest";

config({ path: ".env.test", override: true });
process.env.NODE_ENV = "test";

afterAll(async () => {
  const { prisma } = await import("../config/prisma.js");

  await prisma.$disconnect();
});
