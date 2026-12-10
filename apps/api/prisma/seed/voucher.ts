import prisma from './client.js';

export async function seedVouchers() {
  console.log('[Start] Seeding vouchers...');

  const vouchers = [
    {
      code: 'NEXAWELCOME',
      description: 'Diskon 15% untuk pembelian pertama di NEXA Streetwear',
      discount_type: 'Persentase (%)',
      discount_label: '15%',
      discount_value: 15,
      max_discount: 75000,
      min_purchase: 150000,
      quota: 100,
      period_label: 'Always On',
      valid_until: new Date('2027-12-31T23:59:59Z'),
      is_active: true,
      distribution_type: 'all_users',
    },
    {
      code: 'STREET50K',
      description: 'Potongan langsung Rp 50.000 minimal belanja Rp 400.000',
      discount_type: 'Nominal (Rp)',
      discount_label: 'Rp 50.000',
      discount_value: 50000,
      max_discount: 50000,
      min_purchase: 400000,
      quota: 50,
      period_label: 'Always On',
      valid_until: new Date('2027-12-31T23:59:59Z'),
      is_active: true,
      distribution_type: 'all_users',
    },
    {
      code: 'FREESHIP',
      description: 'Gratis ongkir hingga Rp 30.000 minimal belanja Rp 200.000',
      discount_type: 'Gratis Ongkir',
      discount_label: 'Gratis Ongkir',
      discount_value: 30000,
      max_discount: 30000,
      min_purchase: 200000,
      quota: 100,
      period_label: 'Always On',
      valid_until: new Date('2027-12-31T23:59:59Z'),
      is_active: true,
      distribution_type: 'all_users',
    },
  ];

  for (const v of vouchers) {
    await prisma.vouchers.upsert({
      where: { code: v.code },
      update: v,
      create: v,
    });
  }

  console.log(`[Success] ${vouchers.length} vouchers seeded`);
}

if (process.argv[1]?.includes('voucher.ts')) {
  seedVouchers()
    .catch((e) => {
      console.error('[Error] Failed to seed vouchers settings:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}