import React from 'react';
import lifestyleImg from '../../../assets/img/feature-lifestyle.webp';
import { AuthHeroBannerProps } from '../../../types';

export const AuthHeroBanner: React.FC<AuthHeroBannerProps> = ({
  headline,
  description,
  kicker = 'Your journey starts here.',
}) => {
  return (
    <div className="relative hidden lg:flex lg:w-1/3 min-h-screen overflow-hidden flex-col justify-end p-8 lg:p-10 xl:p-12 pb-12 lg:pb-16 border-r border-gray-200/80 shrink-0">
      <img
        src={lifestyleImg}
        alt="NEXA Streetwear Lifestyle"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-linear-to-t from-gray-950/95 via-gray-950/40 to-transparent" />

      <div className="relative z-10 text-white space-y-3 max-w-sm">
        <h2 className="text-2xl sm:text-3xl xl:text-4xl font-black font-headline tracking-tight leading-tight uppercase">
          {headline}
        </h2>
        <p className="text-xs sm:text-sm text-gray-200 font-body leading-relaxed">
          {description}
        </p>
        <p className="text-[11px] font-bold text-blue-300 tracking-wider uppercase pt-1">
          {kicker}
        </p>
      </div>
    </div>
  );
};
