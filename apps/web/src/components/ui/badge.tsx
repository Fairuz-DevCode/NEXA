import React from "react";
import { cva, type VariantProps } from "class-variance-authority";

export const badgeVariants = cva(
  "inline-flex items-center font-label font-bold rounded-lg transition-colors select-none",
  {
    variants: {
      variant: {
        default: "bg-gray-100 text-gray-800",
        primary: "bg-black text-white",
        blue: "bg-blue-50 text-blue-700 border border-blue-200",
        success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        warning: "bg-amber-50 text-amber-700 border border-amber-200",
        danger: "bg-red-50 text-red-700 border border-red-200",
        outline: "border border-gray-200 text-gray-700 bg-transparent",
      },
      size: {
        sm: "text-[10px] px-2 py-0.5 gap-1",
        md: "text-xs px-2.5 py-1 gap-1.5",
        lg: "text-sm px-3 py-1.5 gap-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant,
  size,
  className = "",
  ...props
}) => {
  return (
    <span className={`${badgeVariants({ variant, size })} ${className}`.trim()} {...props}>
      {children}
    </span>
  );
};

export default Badge;
