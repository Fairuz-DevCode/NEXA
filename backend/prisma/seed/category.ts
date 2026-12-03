import prisma from "../../src/config/prisma.js";

interface CategorySeed {
  name: string;
  slug: string;
  parentSlug: string | null;
}

const rawCategories: CategorySeed[] = [
  // 1. 4 Kategori Induk Utama (Untuk 4 Grid di Home)
  { name: "Sneakers & Kasual", slug: "sneakers-kasual", parentSlug: null },
  { name: "Formal & Dress Shoes", slug: "formal-dress-shoes", parentSlug: null },
  { name: "High Heels & Flats", slug: "heels-flats", parentSlug: null },
  { name: "Athletic", slug: "athletic", parentSlug: null },

  // 2. Sub-Kategori di bawah Sneakers & Kasual
  { name: "Low-Top", slug: "low-top", parentSlug: "sneakers-kasual" },
  { name: "High-Top", slug: "high-top", parentSlug: "sneakers-kasual" },
  { name: "Slip-On", slug: "slip-on", parentSlug: "sneakers-kasual" },
  { name: "Chelsea Boots", slug: "chelsea-boots", parentSlug: "sneakers-kasual" },
  { name: "Chukka / Desert Boots", slug: "chukka-desert-boots", parentSlug: "sneakers-kasual" },
  { name: "Work / Combat Boots", slug: "work-combat-boots", parentSlug: "sneakers-kasual" },

  // 3. Sub-Kategori di bawah Formal & Dress Shoes
  { name: "Oxford", slug: "oxford", parentSlug: "formal-dress-shoes" },
  { name: "Derby", slug: "derby", parentSlug: "formal-dress-shoes" },
  { name: "Loafers", slug: "loafers", parentSlug: "formal-dress-shoes" },
  { name: "Monk Strap", slug: "monk-strap", parentSlug: "formal-dress-shoes" },

  // 4. Sub-Kategori di bawah High Heels & Flats
  { name: "High Heels / Stiletto", slug: "high-heels-stiletto", parentSlug: "heels-flats" },
  { name: "Flat Shoes / Ballerina", slug: "flat-shoes-ballerina", parentSlug: "heels-flats" },
  { name: "Wedges / Block Heels", slug: "wedges-block-heels", parentSlug: "heels-flats" },

  // 5. Sub-Kategori di bawah Athletic
  { name: "Running", slug: "running", parentSlug: "athletic" },
  { name: "Basketball", slug: "basketball", parentSlug: "athletic" },
  { name: "Training / Gym", slug: "training-gym", parentSlug: "athletic" },
];

export async function seedCategory() {
  console.log("[Start] Seeding Category...");

  const slugToIdMap = new Map<string, number>();

  for (const cat of rawCategories) {
    const parentId = cat.parentSlug ? slugToIdMap.get(cat.parentSlug) ?? null : null;

    const record = await prisma.categories.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        parent_id: parentId,
        deleted_at: null,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        parent_id: parentId,
      },
      select: { id: true, slug: true },
    });

    slugToIdMap.set(record.slug, record.id);
  }

  console.log(`[Success] ${rawCategories.length} category seeded.`);
}

if (process.argv[1]?.includes('category.ts')) {
  seedCategory()
    .catch((e) => {
      console.error('[Error] Failed to seed store settings:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}