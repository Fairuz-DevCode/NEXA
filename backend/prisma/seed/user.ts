import { user_role } from '@prisma/client';
import prisma from '../../src/config/prisma';
import { hashPassword } from '../../src/utils/password';

export async function seedUsers() {
  console.log('[Start] Seeding users and addresses...');

  const hashedPassword = await hashPassword('password123');

  const admin = await prisma.users.upsert({
    where: { email: 'admin@nexa.com' },
    update: {},
    create: {
      name: 'Super Admin NEXA',
      email: 'admin@nexa.com',
      password: hashedPassword,
      phone: '081234567890',
      role: user_role.admin,
    },
  });

  const customer = await prisma.users.upsert({
    where: { email: 'user@nexa.com' },
    update: {},
    create: {
      name: 'User NEXA',
      email: 'user@nexa.com',
      password: hashedPassword,
      phone: '08337488334',
      role: user_role.user,
    },
  });

  const existingAddresses = await prisma.addresses.count({
    where: { user_id: customer.id, deleted_at: null },
  });

  if (existingAddresses === 0) {
    await prisma.addresses.createMany({
      data: [
        {
          user_id: customer.id,
          label: 'Rumah',
          recipient_name: 'User NEXA',
          phone: '08337488334',
          street_address: 'Jl. Panglima Sudirman No. 12',
          district: 'Kebomas',
          city: 'Gresik',
          province: 'Jawa Timur',
          postal_code: '61116',
          country: 'Indonesia',
          is_default: true,
          latitude: -7.1654,
          longitude: 112.6421,
        },
        {
          user_id: customer.id,
          label: 'Kantor',
          recipient_name: 'User NEXA',
          phone: '08637373488',
          street_address: 'Jl. Veteran No. 88, Gending',
          district: 'Kebomas',
          city: 'Gresik',
          province: 'Jawa Timur',
          postal_code: '61122',
          country: 'Indonesia',
          is_default: false,
          latitude: -7.1688,
          longitude: 112.6580,
        },
      ],
    });
  }

  console.log(`[Success] Users seeded: ${admin.email}, ${customer.email}`);
}

if (process.argv[1]?.includes('user.ts')) {
  seedUsers()
    .catch((e) => {
      console.error('[Error] Failed to seed users settings:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}