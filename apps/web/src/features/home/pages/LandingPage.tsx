import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, RotateCcw, Headset, LockKeyhole, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui';

import CategorySection from '../components/CategorySection';
import FeatureGrid from '../components/FeatureGrid';
import TopProductsSection from '../components/TopProductsSection';

import heroBootsSky from '@/assets/img/home/hero-boots-sky.webp';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white dark:bg-[#111827] text-gray-900 dark:text-slate-100 font-body transition-colors duration-200">
      
      {/* ── 1. HERO SECTION (Boots in the Sky Editorial Layout) ── */}
      <section className="-mt-16 lg:-mt-18 xl:-mt-20 relative isolate w-full min-h-screen flex flex-col justify-between items-stretch pt-24 sm:pt-28 lg:pt-28 xl:pt-30 pb-8 sm:pb-12 overflow-hidden bg-white dark:bg-[#111827]">
        
        {/* Full Sky & Boots Editorial Photography Background extending behind Navbar */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src={heroBootsSky}
            alt="NEXA Streetwear - Kick in the Sky"
            className="w-full h-full object-cover object-[25%_center] md:object-center filter brightness-[1.02] dark:brightness-[0.85] dark:contrast-[1.03] transition-all duration-300"
          />
          {/* Balanced soft overlay: smooth bottom dissolve to page base + gentle light/dark scrim on the right text area */}
          <div className="absolute inset-0 bg-white/10 dark:bg-slate-950/15" />
          <div className="absolute bottom-0 inset-x-0 h-44 bg-linear-to-t from-[#F6F7F9] via-[#F6F7F9]/50 to-transparent dark:from-[#111827] dark:via-[#111827]/55 dark:to-transparent" />
          <div className="absolute inset-y-0 right-0 w-full sm:w-1/2 lg:w-5/12 bg-linear-to-l from-white/35 via-white/15 to-transparent dark:from-slate-950/40 dark:via-slate-950/15 dark:to-transparent" />
        </div>

        {/* ── MAIN CONTENT CONTAINER (Left: Open Boots View, Right: Giant Stacked Title & CTA) ── */}
        <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 z-10 w-full flex-1 flex flex-col justify-between py-2 sm:py-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center w-full my-auto">
            
            {/* ── LEFT COLUMN: Open Area showcasing the boots in the sky (Unobstructed) ── */}
            <div className="lg:col-span-6 xl:col-span-6 min-h-55 sm:min-h-75 lg:min-h-110 relative order-2 lg:order-1" />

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
                  className="rounded-full bg-white/90 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 text-gray-800 dark:text-slate-100 border-gray-200/90 dark:border-slate-700 shadow-xs hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 backdrop-blur-xs"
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
            <div className="max-w-md text-right space-y-2 bg-white/50 dark:bg-slate-950/50 lg:bg-transparent dark:lg:bg-transparent backdrop-blur-xs lg:backdrop-blur-none p-3 lg:p-0 rounded-2xl">
              <p className="text-xs sm:text-sm text-gray-700 dark:text-slate-200 font-body leading-relaxed">
                Koleksi sneaker eksklusif NEXA. Perpaduan siluet streetwear kontemporer, bahan premium bernapas, dan kenyamanan sol ultra-responsif yang dirancang untuk pergerakan harian tanpa kompromi.
              </p>
              <div className="flex items-center justify-end gap-3 text-[11px] font-bold text-gray-600 dark:text-slate-300 pt-0.5">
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

      {/* MAIN SECTIONS CONTAINER (Matches Catalog background #F6F7F9 / dark #111827) */}
      <div className="w-full bg-[#F6F7F9] dark:bg-[#111827] pt-6 sm:pt-10 pb-20 transition-colors duration-200">
        <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 space-y-12 md:space-y-16">
          
          {/* 1. KATEGORI PILIHAN (STAGGERED CAROUSEL) */}
          <section>
            <CategorySection />
          </section>

          {/* 2. TOP PRODUCTS / PRODUK TERLARIS */}
          <section>
            <TopProductsSection />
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
