"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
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
    const passwordHash = await bcryptjs_1.default.hash(adminPassword, 10);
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
//# sourceMappingURL=seed.js.map