import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';

// Create a pool from DATABASE_URL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Create Prisma adapter
const adapter = new PrismaPg(pool);

// Initialize PrismaClient using adapter
const prisma = new PrismaClient({ adapter });

async function main() {
  // Upsert demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      password: 'demo1234', // hash in production
      name: 'Demo User',
    },
  });

  // Create 25 products
  const products = Array.from({ length: 25 }, (_, i) => ({
    userId: demoUser.id,
    name: `Product ${i + 1}`,
    price: (Math.random() * 90 + 10).toFixed(2),
    quantity: Math.floor(Math.random() * 20),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * i),
  }));

  await prisma.product.createMany({
    data: products,
    skipDuplicates: true,
  });

  console.log(`✅ Seeded 25 products for demo user: ${demoUser.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
