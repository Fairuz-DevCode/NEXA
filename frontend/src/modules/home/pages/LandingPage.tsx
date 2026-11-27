import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, RotateCcw, Headset, LockKeyhole, ArrowRight } from 'lucide-react';
import { Button } from '../../../shared';

import CategorySection from '../components/CategorySection';
import FeatureGrid from '../components/FeatureGrid';
import ProductCard from '../../catalog/components/ProductCard';
import { getProducts } from '../../catalog/services/catalogApi';

import heroShoeImg from '../../../assets/img/hero-image.webp';
import heroBlueWave from '../../../assets/img/hero-blue-wave.webp';
import heroBootsSky from '../../../assets/img/hero-boots-sky.webp';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loadingTop, setLoadingTop] = useState(true);

  // Ambil top products langsung dari database via API (5 produk)
  useEffect(() => {
    let isMounted = true;
    setLoadingTop(true);
    getProducts(1, 5)
      .then((data: any) => {
        if (isMounted) {
          const list = data?.products || (Array.isArray(data) ? data : []);
          const withRatings = list.map((item: any, idx: number) => {
            const currentPrice = Number(item.price || 0);
            // Anchor Pricing: harga coret naik 10% (dibulatkan ke kelipatan Rp 1.000 terdekat)
            const anchorPrice = Math.round((currentPrice * 1.1) / 1000) * 1000;
            return {
              ...item,
              original_price: anchorPrice,
              discount: 10,
              rating: item.rating ?? (4.8 + (idx % 2 === 0 ? 0.1 : 0)).toFixed(1),
            };
          });
          setTopProducts(withRatings);
        }
      })
      .catch((err) => {
        console.error('Failed to load top products from DB:', err);
      })
      .finally(() => {
        if (isMounted) setLoadingTop(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 font-body">
      
      {/* ── 1. HERO SECTION (Boots in the Sky Editorial Layout) ── */}
      <section className="-mt-16 lg:-mt-18 xl:-mt-20 relative isolate w-full min-h-screen flex flex-col justify-between items-stretch pt-24 sm:pt-28 lg:pt-28 xl:pt-30 pb-8 sm:pb-12 overflow-hidden bg-white">
        
        {/* Full Sky & Boots Editorial Photography Background extending behind Navbar */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src={heroBootsSky}
            alt="NEXA Streetwear - Kick in the Sky"
            className="w-full h-full object-cover object-[25%_center] md:object-center filter brightness-[1.02]"
          />
          {/* Balanced soft white overlay: smooth bottom dissolve + gentle light on the right text area */}
          <div className="absolute inset-0 bg-white/10" />
          <div className="absolute bottom-0 inset-x-0 h-44 bg-gradient-to-t from-white via-white/50 to-transparent" />
          <div className="absolute inset-y-0 right-0 w-full sm:w-1/2 lg:w-5/12 bg-gradient-to-l from-white/35 via-white/15 to-transparent" />
        </div>

        {/* ── MAIN CONTENT CONTAINER (Left: Open Boots View, Right: Giant Stacked Title & CTA) ── */}
        <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 z-10 w-full flex-1 flex flex-col justify-between py-2 sm:py-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center w-full my-auto">
            
            {/* ── LEFT COLUMN: Open Area showcasing the boots in the sky (Unobstructed) ── */}
            <div className="lg:col-span-6 xl:col-span-6 min-h-[220px] sm:min-h-[300px] lg:min-h-[440px] relative order-2 lg:order-1" />

            {/* ── RIGHT COLUMN: Giant Stacked Title & CTA Buttons ── */}
            <div className="lg:col-span-6 xl:col-span-6 space-y-6 sm:space-y-8 text-left lg:pl-6 z-10 order-1 lg:order-2 py-6 lg:py-0">
              <h1 className="text-4xl sm:text-4xl md:text-5xl lg:text-7xl xl:text-8xl font-black font-headline tracking-tight text-gray-950 leading-[0.98]">
                A new standard <br />
                for sneakers <br />
                crafted with <br />
                <span className="font-serif italic font-normal text-blue-600">greater style</span>
              </h1>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button
                  variant="blue"
                  size="xl"
                  className="rounded-full shadow-xl shadow-blue-600/35 hover:scale-105"
                  onClick={() => navigate('/product')}
                  iconRight={ArrowRight}
                >
                  Shop Collection
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  className="rounded-full bg-white/90 hover:bg-white text-gray-800 border-gray-200/90 shadow-xs hover:border-blue-400 hover:text-blue-600 backdrop-blur-xs"
                  onClick={() => navigate('/product')}
                >
                  Explore Catalog
                </Button>
              </div>
            </div>

          </div>

          {/* ── BOTTOM ROW: Curated Drop Info on Right ── */}
          <div className="w-full pt-4 sm:pt-6 flex justify-end mt-4 sm:mt-6 z-10">
            {/* Right Tag & Description */}
            <div className="max-w-md text-right space-y-2 bg-white/50 lg:bg-transparent backdrop-blur-xs lg:backdrop-blur-none p-3 lg:p-0 rounded-2xl">
              <p className="text-xs sm:text-sm text-gray-700 font-body leading-relaxed">
                Koleksi sneaker eksklusif NEXA. Perpaduan siluet streetwear kontemporer, bahan premium bernapas, dan kenyamanan sol ultra-responsif yang dirancang untuk pergerakan harian tanpa kompromi.
              </p>
              <div className="flex items-center justify-end gap-3 text-[11px] font-bold text-gray-600 pt-0.5">
                <span>100% Authentic</span>
                <span className="text-blue-500">•</span>
                <span>Ultra-Cushioning</span>
                <span className="text-blue-500">•</span>
                <span>Limited Silhouette</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN SECTIONS CONTAINER (Matches Catalog background #F6F7F9) */}
      <div className="w-full bg-[#F6F7F9] border-t border-gray-100/80 pt-10 sm:pt-14 pb-20">
        <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 space-y-12 md:space-y-16">
          
          {/* 1. KATEGORI PILIHAN (STAGGERED CAROUSEL) */}
          <section>
            <CategorySection />
          </section>

          {/* 2. TOP PRODUCTS / PRODUK TERLARIS */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black font-headline tracking-tight text-gray-900">
                  Top Products
                </h2>
                <p className="text-xs text-gray-400 font-label mt-0.5">
                  Produk paling laris dengan ulasan terbaik minggu ini
                </p>
              </div>
              <button
                onClick={() => navigate('/product')}
                className="text-xs font-extrabold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Lihat Semua Produk</span>
                <span>→</span>
              </button>
            </div>

            {/* 1 Baris Grid 5 Kartu */}
            {loadingTop ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-72 bg-gray-200/80 rounded-3xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
                {topProducts.map((p: any) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </section>

          {/* 3. FEATURED COLLECTIONS (FEATURE GRID) */}
          <section>
            <FeatureGrid />
          </section>

        </div>
      </div>
    </div>
  );
};

export default LandingPage;
