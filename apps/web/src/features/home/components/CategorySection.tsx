import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { MARQUEE_ITEMS } from '../definitions';

export const CategorySection: React.FC = () => {
  const navigate = useNavigate();

  const handleCategoryClick = (slug: string) => {
    navigate(`/product?category=${encodeURIComponent(slug)}`);
  };

  return (
    <div className="w-full relative select-none">
      {/* Clean Header: Title, Subtitle & "Lihat Semua" */}
      <div className="flex justify-between items-end mb-5 md:mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-headline tracking-tight text-gray-900">
            Kategori Pilihan
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 font-label mt-1">
            Pilihan kategori favorit untuk gaya kasual, formal & performa olahraga
          </p>
        </div>

        <button
          onClick={() => navigate('/product')}
          className="text-xs sm:text-sm font-extrabold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1.5 cursor-pointer transition-colors pb-0.5"
        >
          <span>Lihat Semua</span>
          <span>→</span>
        </button>
      </div>

      {/* Infinite Gliding Staggered ("Naik Turun") Carousel Container */}
      <div className="w-full overflow-hidden pt-2 pb-2 -mx-2 px-2">
        <div className="category-marquee-track gap-5 sm:gap-6">
          {MARQUEE_ITEMS.map((cat, index) => {
            // Perfect alternating wave: even = top, odd = down across both sets
            const isShiftedDown = index % 2 !== 0;

            return (
              <div
                key={cat.uid}
                onClick={() => handleCategoryClick(cat.slug)}
                className={`group flex flex-col shrink-0 w-64 sm:w-72 md:w-80 cursor-pointer transition-all duration-300 ${
                  isShiftedDown ? 'mt-8 sm:mt-12 md:mt-14' : 'mt-0'
                }`}
              >
                {/* Image Container with Rounded Corners & Hover Glow */}
                <div className="relative w-full aspect-4/5 rounded-[28px] overflow-hidden bg-white border border-gray-150/80 shadow-sm group-hover:shadow-xl group-hover:border-blue-400/50 transition-all duration-500">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  {/* Subtle hover gradient */}
                  <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Top Badge (Item Count) */}
                  <div className="absolute top-3.5 left-3.5 z-10">
                    <span className="px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-[11px] font-black text-gray-800 dark:text-slate-100 shadow-xs border border-white/60 dark:border-slate-700/70">
                      {cat.itemCount}
                    </span>
                  </div>

                  {/* Circular Explore Icon Floating on Hover */}
                  <div className="absolute top-3.5 right-3.5 z-10">
                    <div className="w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/85 group-hover:bg-blue-600 text-gray-700 dark:text-slate-200 group-hover:text-white backdrop-blur-md flex items-center justify-center shadow-xs group-hover:scale-110 transition-all duration-300">
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </div>

                {/* Text Description underneath the card */}
                <div className="pt-3.5 px-1.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm sm:text-base font-black font-headline text-gray-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {cat.name}
                    </h3>
                    <span className="text-xs text-blue-600 font-extrabold opacity-0 group-hover:opacity-100 transition-opacity group-hover:translate-x-1 duration-300">
                      Explore →
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-body leading-relaxed line-clamp-2">
                    {cat.tagline}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategorySection;
