import prisma from "../../src/config/prisma.js";
import { gender_type } from "@prisma/client";
import { seedCategory } from "./category.js";


export interface ProductVariantData {
  size: string;
  stock: number;
}

export interface RawProductData {
  categorySlug: string;
  sku: string;
  name: string;
  slug: string;
  gender: gender_type;
  description: string;
  price: number;
  variants: ProductVariantData[];
}

const rawProducts: RawProductData[] = [
  // --- SNEAKERS (3 Produk) ---
  {
    categorySlug: "sneakers",
    sku: "SNK-LOW-01",
    name: "Classic Street Low Top",
    slug: "classic-street-low-top",
    gender: "unisex",
    description: "Low top streetwear sneaker with vulcanized rubber sole and breathable canvas.",
    price: 650000,
    variants: [
      { size: "39", stock: 12 },
      { size: "40", stock: 15 },
      { size: "41", stock: 20 },
      { size: "42", stock: 25 },
      { size: "43", stock: 10 },
    ],
  },
  {
    categorySlug: "sneakers",
    sku: "SNK-HIGH-02",
    name: "Retro High Top Runner",
    slug: "retro-high-top-runner",
    gender: "men",
    description: "Vintage inspired silhouette high top with premium leather upper.",
    price: 890000,
    variants: [
      { size: "40", stock: 10 },
      { size: "41", stock: 12 },
      { size: "42", stock: 18 },
      { size: "43", stock: 14 },
    ],
  },
  {
    categorySlug: "sneakers",
    sku: "SNK-SLIP-03",
    name: "Urban Slip-On Minimalist",
    slug: "urban-slip-on-minimalist",
    gender: "unisex",
    description: "Easy-to-wear everyday slip on sneaker with padded collar and cushion insole.",
    price: 520000,
    variants: [
      { size: "38", stock: 8 },
      { size: "39", stock: 10 },
      { size: "40", stock: 15 },
      { size: "41", stock: 20 },
    ],
  },

  // --- BOOTS (6 Produk) ---
  {
    categorySlug: "boots",
    sku: "BOT-CHEL-M-06",
    name: "Heritage Chelsea Boots Men",
    slug: "heritage-chelsea-boots-men",
    gender: "men",
    description: "Classic Chelsea boots crafted from hand-finished genuine pull-up leather.",
    price: 1250000,
    variants: [
      { size: "40", stock: 8 },
      { size: "41", stock: 15 },
      { size: "42", stock: 12 },
      { size: "43", stock: 6 },
    ],
  },
  {
    categorySlug: "boots",
    sku: "BOT-CHEL-W-07",
    name: "Sleek Chelsea Ankle Boots Women",
    slug: "sleek-chelsea-ankle-boots-women",
    gender: "women",
    description: "Refined pointed Chelsea boots with elastic gussets and low stacked heel.",
    price: 1100000,
    variants: [
      { size: "36", stock: 6 },
      { size: "37", stock: 10 },
      { size: "38", stock: 14 },
      { size: "39", stock: 8 },
    ],
  },
  {
    categorySlug: "boots",
    sku: "BOT-CHK-M-08",
    name: "Desert Chukka Suede Men",
    slug: "desert-chukka-suede-men",
    gender: "men",
    description: "Casual two-eyelet suede chukka boots with durable crepe-textured rubber sole.",
    price: 980000,
    variants: [
      { size: "40", stock: 10 },
      { size: "41", stock: 12 },
      { size: "42", stock: 14 },
    ],
  },
  {
    categorySlug: "boots",
    sku: "BOT-CHK-W-09",
    name: "Mid-Ankle Chukka Boots Women",
    slug: "mid-ankle-chukka-boots-women",
    gender: "women",
    description: "Comfortable mid-ankle chukka boots featuring soft microfiber lining.",
    price: 920000,
    variants: [
      { size: "36", stock: 5 },
      { size: "37", stock: 8 },
      { size: "38", stock: 12 },
    ],
  },
  {
    categorySlug: "boots",
    sku: "BOT-WRK-M-10",
    name: "Heavy-Duty Work Boots Men",
    slug: "heavy-duty-work-boots-men",
    gender: "men",
    description: "Rugged waterproof work boots equipped with lugged non-slip outsole.",
    price: 1350000,
    variants: [
      { size: "41", stock: 10 },
      { size: "42", stock: 16 },
      { size: "43", stock: 12 },
    ],
  },
  {
    categorySlug: "boots",
    sku: "BOT-WRK-W-11",
    name: "Tough Combat Work Boots Women",
    slug: "tough-combat-work-boots-women",
    gender: "women",
    description: "Edgy lace-up combat boots with side zipper and cushioned collar.",
    price: 1180000,
    variants: [
      { size: "37", stock: 8 },
      { size: "38", stock: 14 },
      { size: "39", stock: 10 },
    ],
  },

  // --- ATHLETIC (6 Produk) ---
  {
    categorySlug: "athletic",
    sku: "ATH-RUN-M-12",
    name: "Pro Speed Carbon Runner Men",
    slug: "pro-speed-carbon-runner-men",
    gender: "men",
    description: "High-performance marathon running shoes with embedded carbon plate.",
    price: 1550000,
    variants: [
      { size: "40", stock: 10 },
      { size: "41", stock: 16 },
      { size: "42", stock: 20 },
      { size: "43", stock: 8 },
    ],
  },
  {
    categorySlug: "athletic",
    sku: "ATH-RUN-W-13",
    name: "Aeroflow Cloud Runner Women",
    slug: "aeroflow-cloud-runner-women",
    gender: "women",
    description: "Featherlight running sneakers engineered for superior shock absorption.",
    price: 1420000,
    variants: [
      { size: "36", stock: 6 },
      { size: "37", stock: 12 },
      { size: "38", stock: 18 },
      { size: "39", stock: 10 },
    ],
  },
  {
    categorySlug: "athletic",
    sku: "ATH-BSK-M-14",
    name: "Air Pivot Basketball High Men",
    slug: "air-pivot-basketball-high-men",
    gender: "men",
    description: "Reinforced ankle support high-top basketball shoes with herringbone grip.",
    price: 1390000,
    variants: [
      { size: "41", stock: 10 },
      { size: "42", stock: 15 },
      { size: "43", stock: 12 },
      { size: "44", stock: 6 },
    ],
  },
  {
    categorySlug: "athletic",
    sku: "ATH-BSK-W-15",
    name: "Fastbreak Basketball Shoes Women",
    slug: "fastbreak-basketball-shoes-women",
    gender: "women",
    description: "Agile court sneakers designed for quick cuts and responsive cushioning.",
    price: 1290000,
    variants: [
      { size: "37", stock: 8 },
      { size: "38", stock: 14 },
      { size: "39", stock: 10 },
    ],
  },
  {
    categorySlug: "athletic",
    sku: "ATH-GYM-M-16",
    name: "Powerlift Gym Trainer Men",
    slug: "powerlift-gym-trainer-men",
    gender: "men",
    description: "Stable flat sole workout shoes built for heavy squats and cross training.",
    price: 880000,
    variants: [
      { size: "40", stock: 12 },
      { size: "41", stock: 18 },
      { size: "42", stock: 14 },
    ],
  },
  {
    categorySlug: "athletic",
    sku: "ATH-GYM-W-17",
    name: "Flex Matrix Workout Shoes Women",
    slug: "flex-matrix-workout-shoes-women",
    gender: "women",
    description: "Flexible studio workout shoes with supportive midfoot strap.",
    price: 790000,
    variants: [
      { size: "36", stock: 8 },
      { size: "37", stock: 15 },
      { size: "38", stock: 12 },
    ],
  },

  // --- FORMAL (4 Produk) ---
  {
    categorySlug: "formal",
    sku: "FRM-OXF-18",
    name: "Heritage Oxford Cap-Toe",
    slug: "heritage-oxford-cap-toe",
    gender: "men",
    description: "Handcrafted full-grain leather oxford with Goodyear welt construction.",
    price: 1450000,
    variants: [
      { size: "40", stock: 8 },
      { size: "41", stock: 12 },
      { size: "42", stock: 10 },
    ],
  },
  {
    categorySlug: "formal",
    sku: "FRM-DRB-19",
    name: "Classic Derby Blucher",
    slug: "classic-derby-blucher",
    gender: "men",
    description: "Open-laced formal derby shoe made from polished calfskin leather.",
    price: 1350000,
    variants: [
      { size: "40", stock: 6 },
      { size: "41", stock: 10 },
      { size: "42", stock: 8 },
    ],
  },
  {
    categorySlug: "formal",
    sku: "FRM-LOA-20",
    name: "Penny Loafers Hand-Stitched",
    slug: "penny-loafers-hand-stitched",
    gender: "men",
    description: "Timeless slip-on penny loafers in polished leather with moc-toe detailing.",
    price: 1250000,
    variants: [
      { size: "40", stock: 10 },
      { size: "41", stock: 15 },
      { size: "42", stock: 12 },
    ],
  },
  {
    categorySlug: "formal",
    sku: "FRM-MONK-21",
    name: "Double Monk Strap Formal",
    slug: "double-monk-strap-formal",
    gender: "men",
    description: "Sophisticated double buckle monk shoe in rich burnished brown finish.",
    price: 1500000,
    variants: [
      { size: "40", stock: 8 },
      { size: "41", stock: 11 },
      { size: "42", stock: 9 },
    ],
  },

  // --- HIGH HEELS & FLATS (4 Produk) ---
  {
    categorySlug: "heels-flats",
    sku: "HLS-STIL-22",
    name: "Elegance Stiletto High Heels",
    slug: "elegance-stiletto-high-heels",
    gender: "women",
    description: "Graceful 8cm stiletto pumps with pointed toe and comfortable padded footbed.",
    price: 890000,
    variants: [
      { size: "36", stock: 6 },
      { size: "37", stock: 12 },
      { size: "38", stock: 14 },
    ],
  },
  {
    categorySlug: "heels-flats",
    sku: "HLS-WDG-23",
    name: "Casual Comfort Wedge",
    slug: "casual-comfort-wedge",
    gender: "women",
    description: "Espadrille-style wedge sandals offering all-day stability and summer style.",
    price: 680000,
    variants: [
      { size: "36", stock: 8 },
      { size: "37", stock: 10 },
      { size: "38", stock: 10 },
    ],
  },
  {
    categorySlug: "heels-flats",
    sku: "FLT-CAS-M-24",
    name: "Casual Flat Slip Shoes Men",
    slug: "casual-flat-slip-shoes-men",
    gender: "men",
    description: "Comfort-first canvas flat shoes ideal for weekend leisure and casual walks.",
    price: 450000,
    variants: [
      { size: "40", stock: 12 },
      { size: "41", stock: 15 },
      { size: "42", stock: 12 },
    ],
  },
  {
    categorySlug: "heels-flats",
    sku: "FLT-BAL-W-25",
    name: "Classic Ballet Flats Women",
    slug: "classic-ballet-flats-women",
    gender: "women",
    description: "Ultra-flexible soft leather ballet flats with round toe and bow detail.",
    price: 420000,
    variants: [
      { size: "36", stock: 10 },
      { size: "37", stock: 14 },
      { size: "38", stock: 12 },
    ],
  },

  // --- TOP BRANDS COLLECTION (6 Produk) ---
  {
    categorySlug: "sneakers",
    sku: "BRD-NIKE-DUNK-01",
    name: "Nike Dunk Low Retro White Black",
    slug: "nike-dunk-low-retro-white-black",
    gender: "unisex",
    description: "Iconic 80s basketball silhouette with classic color blocking and premium leather upper.",
    price: 1549000,
    variants: [
      { size: "39", stock: 15 },
      { size: "40", stock: 20 },
      { size: "41", stock: 25 },
      { size: "42", stock: 30 },
      { size: "43", stock: 15 },
    ],
  },
  {
    categorySlug: "sneakers",
    sku: "BRD-ADI-SAMBA-02",
    name: "Adidas Samba OG Cloud White Core Black",
    slug: "adidas-samba-og-cloud-white-core-black",
    gender: "unisex",
    description: "Timeless street-style icon featuring a soft full-grain leather upper, suede T-toe, and signature gum sole.",
    price: 1800000,
    variants: [
      { size: "39", stock: 12 },
      { size: "40", stock: 18 },
      { size: "41", stock: 22 },
      { size: "42", stock: 20 },
      { size: "43", stock: 10 },
    ],
  },
  {
    categorySlug: "sneakers",
    sku: "BRD-RBK-CLUBC-03",
    name: "Reebok Club C 85 Vintage Chalk",
    slug: "reebok-club-c-85-vintage-chalk",
    gender: "unisex",
    description: "Classic court heritage sneaker with supple garment leather upper and vintage terry lining.",
    price: 1399000,
    variants: [
      { size: "39", stock: 10 },
      { size: "40", stock: 15 },
      { size: "41", stock: 20 },
      { size: "42", stock: 15 },
      { size: "43", stock: 8 },
    ],
  },
  {
    categorySlug: "athletic",
    sku: "BRD-HOKA-CLIF-04",
    name: "Hoka Clifton 9 All White",
    slug: "hoka-clifton-9-all-white",
    gender: "unisex",
    description: "Ultralight everyday road running shoe with maximum cushioning and signature Meta-Rocker geometry.",
    price: 2599000,
    variants: [
      { size: "40", stock: 12 },
      { size: "41", stock: 18 },
      { size: "42", stock: 20 },
      { size: "43", stock: 14 },
      { size: "44", stock: 10 },
    ],
  },
  {
    categorySlug: "sneakers",
    sku: "BRD-CNV-CHUCK-05",
    name: "Converse Chuck 70 Vintage High Top Black",
    slug: "converse-chuck-70-vintage-high-top-black",
    gender: "unisex",
    description: "Premium high-top canvas sneaker crafted with 12oz organic canvas, winged tongue stitching, and vintage license plate.",
    price: 1199000,
    variants: [
      { size: "39", stock: 15 },
      { size: "40", stock: 20 },
      { size: "41", stock: 25 },
      { size: "42", stock: 20 },
      { size: "43", stock: 12 },
    ],
  },
  {
    categorySlug: "athletic",
    sku: "BRD-910-GEIST-06",
    name: "910 Nineten Geist Ekiden Hyperpulse",
    slug: "910-nineten-geist-ekiden-hyperpulse",
    gender: "unisex",
    description: "High-performance marathon road racing shoe by 910 Nineten featuring carbon energy plate and breathable engineered mesh.",
    price: 699000,
    variants: [
      { size: "39", stock: 20 },
      { size: "40", stock: 25 },
      { size: "41", stock: 30 },
      { size: "42", stock: 30 },
      { size: "43", stock: 15 },
    ],
  },
];

export async function seedProducts() {
  console.log("[Start] Seeding Products & Variants...");

  let categories = await prisma.categories.findMany({ select: { id: true, slug: true } });
  if (!categories.length) {
    await seedCategory();
    categories = await prisma.categories.findMany({ select: { id: true, slug: true } });
  }
  const catMap = new Map(categories.map((cat) => [cat.slug, cat.id]));

  for (const [i, p] of rawProducts.entries()) {
    const { categorySlug, variants, ...productFields } = p;
    const data = {
      ...productFields,
      category_id: catMap.get(categorySlug) ?? categories[0]?.id ?? 1,
      img_url: `products/product-${p.slug}.webp`,
    };

    const product = await prisma.products.upsert({
      where: { sku: p.sku },
      update: data,
      create: data,
      select: { id: true },
    });

    await prisma.product_variants.deleteMany({ where: { product_id: product.id } });
    await prisma.product_variants.createMany({
      data: variants.map((v) => ({ product_id: product.id, ...v })),
    });

    console.log(`[${i + 1}/${rawProducts.length}] ✓ ${p.name}`);
  }

  console.log("[Success] Products & variants berhasil di-seed!\n");
}

if (process.argv[1]?.includes('product.ts')) {
  seedProducts()
    .catch((e) => {
      console.error('[Error] Failed to seed product settings:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}