import "dotenv/config";

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: {
      name: "ADMIN",
      description: "Full access to users, inventory and system settings.",
    },
  });

  await prisma.role.upsert({
    where: { name: "MANAGER" },
    update: {},
    create: {
      name: "MANAGER",
      description: "Can manage inventory and review dashboard data.",
    },
  });

  await prisma.role.upsert({
    where: { name: "OPERATOR" },
    update: {},
    create: {
      name: "OPERATOR",
      description: "Can register stock movements and consult inventory.",
    },
  });

  await prisma.warehouse.upsert({
    where: { name: "Main Warehouse" },
    update: {},
    create: {
      name: "Main Warehouse",
      location: "Default location",
    },
  });

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@ims.local";
  const adminName = process.env.SEED_ADMIN_NAME ?? "Admin User";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin123!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      roleId: adminRole.id,
      isActive: true,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      roleId: adminRole.id,
    },
  });

  console.log("Seed completed");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
