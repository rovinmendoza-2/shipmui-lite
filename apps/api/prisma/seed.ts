/**
 * Development seed: creates a demo user with a few items if they do not exist yet.
 * Safe to run more than once (never deletes data).
 *
 * Demo account: demo@shipmui.local / Password123!
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://shipmui:shipmui@localhost:5432/shipmui?schema=public",
  }),
});

const DEMO_EMAIL = "demo@shipmui.local";

async function main() {
  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: { email: DEMO_EMAIL, name: "Demo User", passwordHash: await bcrypt.hash("Password123!", 12) },
  });

  if ((await prisma.item.count({ where: { ownerId: user.id } })) === 0) {
    await prisma.item.createMany({
      data: [
        { ownerId: user.id, title: "Set up the project", description: "Install dependencies and run migrations.", status: "DONE", priority: "HIGH" },
        { ownerId: user.id, title: "Design the landing page", description: "Hero, features and pricing sections.", status: "IN_PROGRESS", priority: "MEDIUM" },
        { ownerId: user.id, title: "Add a Clients module", description: "Try the add-crud-module skill with your AI agent.", status: "BACKLOG", priority: "LOW" },
        { ownerId: user.id, title: "Write onboarding emails", status: "BACKLOG", priority: "MEDIUM" },
        { ownerId: user.id, title: "Deploy to production", status: "BACKLOG", priority: "HIGH" },
      ],
    });
  }

  console.log("Seed complete.");
  console.log(`  ${DEMO_EMAIL} / Password123!`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
