import prisma from '../../src/config/prisma';
import { seedCategory } from './category';
import { seedProducts } from './product';
import { seedStore } from './store';
import { seedUsers } from './user';
import { seedVouchers } from './voucher';

async function main() {
  console.log('[Start] Database seeding...');

  await seedStore();
  await seedCategory();
  await seedProducts();
  await seedUsers();
  await seedVouchers();

  console.log('[Success] All database seeders completed');
}

main()
  .catch((e) => {
    console.error('[Error] Master seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });