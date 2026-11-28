import React from 'react';
import { Button } from '../../../shared';
import { CatalogEmptyStateProps } from '../../../types';

export const CatalogEmptyState: React.FC<CatalogEmptyStateProps> = ({
  onResetFilters,
}) => {
  return (
    <div className="text-center py-20 bg-white rounded-3xl border border-gray-200/80 shadow-xs">
      <p className="text-base font-bold font-headline text-gray-700">
        Tidak ada produk yang cocok dengan filter kamu.
      </p>
      <Button
        variant="blue"
        size="sm"
        className="mt-4 rounded-full shadow-md shadow-blue-600/20"
        onClick={onResetFilters}
      >
        Reset Semua Filter
      </Button>
    </div>
  );
};

export default CatalogEmptyState;
