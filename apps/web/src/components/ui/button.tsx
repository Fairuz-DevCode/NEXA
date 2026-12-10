import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2, LucideIcon } from "lucide-react";

export const buttonVariants = cva(
  "inline-flex items-center justify-center font-label font-bold transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none",
  {
    variants: {
      variant: {
        primary: "bg-black hover:bg-gray-800 text-white shadow-xs active:scale-[0.99]",
        blue: "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/25 active:scale-[0.99]",
        secondary: "bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-800 dark:text-slate-100",
        outline: "border border-gray-300 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-200 active:scale-[0.99]",
        "outline-blue": "border-2 border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 active:scale-[0.99]",
        ghost: "hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-200",
        danger: "bg-red-600 hover:bg-red-700 text-white active:scale-[0.99]",
        parchment: "text-parchment-DEFAULT bg-linear-to-br from-parchment-100 to-parchment-200 active:scale-[0.99]",
      },
      size: {
        sm: "text-xs py-2 px-3.5 rounded-xl gap-1.5",
        md: "text-sm py-2.5 px-4 rounded-xl gap-2",
        lg: "text-sm py-3 px-6 rounded-xl gap-2",
        xl: "text-sm sm:text-base py-3.5 px-8 rounded-2xl gap-2.5",
        icon: "p-2 rounded-xl",
      },
      fullWidth: {
        true: "w-full",
        false: "w-auto",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  children?: React.ReactNode;
  loadingText?: string;
  isLoading?: boolean;
  type?: "button" | "submit" | "reset";
  className?: string;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  loadingText,
  isLoading = false,
  type = "button",
  className = "",
  variant,
  size,
  fullWidth,
  icon: Icon,
  iconRight: IconRight,
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={isLoading || props.disabled}
      className={`${buttonVariants({ variant, size, fullWidth })} ${className}`.trim()}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{loadingText || "Memproses..."}</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4 shrink-0" />}
          {typeof children === "string" || typeof children === "number" ? (
            <span>{children}</span>
          ) : (
            children
          )}
          {IconRight && <IconRight className="w-4 h-4 shrink-0" />}
        </>
      )}
    </button>
  );
};

export default Button;
