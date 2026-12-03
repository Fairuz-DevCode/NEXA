import prisma from '../../src/config/prisma';

export async function seedStore() {
  console.log('[Start] Seeding store settings...');

  const stores = [
    {
      store_name: 'NEXA Streetwear Store - Jakarta Selatan (HQ)',
      contact_name: 'NEXA Admin Jakarta',
      contact_phone: '081234567890',
      street_address: 'Jl. Jenderal Sudirman Kav. 52-53, Senayan, Kebayoran Baru',
      district: 'Kebayoran Baru',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postal_code: '12190',
      country: 'ID',
      latitude: -6.2246,
      longitude: 106.8077,
      is_primary: true,
      is_active: true,
    },
    {
      store_name: 'NEXA Streetwear Warehouse - Surabaya',
      contact_name: 'NEXA Admin Surabaya',
      contact_phone: '081234567891',
      street_address: 'Jl. Tunjungan No. 45, Genteng',
      district: 'Genteng',
      city: 'Surabaya',
      province: 'Jawa Timur',
      postal_code: '60275',
      country: 'ID',
      latitude: -7.2575,
      longitude: 112.7378,
      is_primary: false,
      is_active: true,
    },
    {
      store_name: 'NEXA Streetwear Warehouse - Bandung',
      contact_name: 'NEXA Admin Bandung',
      contact_phone: '081234567892',
      street_address: 'Jl. Braga No. 88, Sumur Bandung',
      district: 'Sumur Bandung',
      city: 'Bandung',
      province: 'Jawa Barat',
      postal_code: '40111',
      country: 'ID',
      latitude: -6.9175,
      longitude: 107.6094,
      is_primary: false,
      is_active: true,
    },
  ];

  for (const data of stores) {
    const existing = await prisma.store_settings.findFirst({
      where: { store_name: data.store_name },
    });

    if (existing) {
      await prisma.store_settings.update({
        where: { id: existing.id },
        data,
      });
    } else {
      await prisma.store_settings.create({
        data,
      });
    }
  }

  console.log(`[Success] ${stores.length} store locations seeded`);
}

if (process.argv[1]?.includes('store.ts')) {
  seedStore()
    .catch((e) => {
      console.error('[Error] Failed to seed store settings:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}