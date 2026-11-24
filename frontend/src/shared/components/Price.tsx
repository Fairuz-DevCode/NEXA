import React from 'react';
import { formatRupiah } from '../utils/currency';

export interface PriceProps extends React.HTMLAttributes<HTMLSpanElement> {
  amount: number | string | null | undefined;
  originalAmount?: number | string | null | undefined;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'highlight' | 'danger' | 'muted';
  className?: string;
}

const sizeClasses = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base font-bold',
  lg: 'text-lg font-black font-headline',
  xl: 'text-2xl font-black font-headline',
};

const variantClasses = {
  default: 'text-gray-900',
  highlight: 'text-emerald-600',
  danger: 'text-rose-600',
  muted: 'text-gray-500',
};

export const Price: React.FC<PriceProps> = ({
  amount,
  originalAmount,
  size = 'md',
  variant = 'default',
  className = '',
  ...props
}) => {
  const currentPriceFormatted = formatRupiah(amount);
  const originalPriceFormatted = originalAmount ? formatRupiah(originalAmount) : null;

  return (
    <span
      className={`inline-flex items-baseline gap-1.5 ${sizeClasses[size]} ${variantClasses[variant]} ${className}`.trim()}
      {...props}
    >
      <span>{currentPriceFormatted}</span>
      {originalPriceFormatted && (
        <span className="text-xs text-gray-400 line-through font-normal">
          {originalPriceFormatted}
        </span>
      )}
    </span>
  );
};

export default Price;
