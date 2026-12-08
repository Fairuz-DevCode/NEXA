import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const targetTables = [
  'refresh_tokens', 'cart_items', 'carts', 'orders', 'order_items',
  'payments', 'shippings', 'product_variants', 'products',
  'product_reviews', 'wishlists', 'addresses', 'audit_logs',
  'users', 'categories',
];

async function runReindex(): Promise<void> {
  let failures = 0;
  for (const table of targetTables) {
    try {
      console.log(`Reindexing table: ${table}`);
      await prisma.$executeRawUnsafe(`REINDEX TABLE CONCURRENTLY "${table}";`);
    } catch (error) {
      failures += 1;
      console.error(`Failed to reindex ${table}: ${(error as Error).message}`);
    }
  }
  if (failures > 0) process.exitCode = 1;
}

runReindex()
  .catch((error: Error) => {
    console.error(`Reindex failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
