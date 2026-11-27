import React from 'react';
import { ProfileWishlistTab } from '../components';

export const WishlistPage: React.FC = () => {
  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 lg:py-10 font-body">
      <div className="bg-white rounded-3xl p-7 sm:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80">
        <ProfileWishlistTab />
      </div>
    </div>
  );
};

export default WishlistPage;
