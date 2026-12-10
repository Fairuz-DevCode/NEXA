import React from "react";
import { LucideIcon } from "lucide-react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      icon: Icon,
      iconRight: IconRight,
      rightElement,
      className = "",
      containerClassName = "",
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-bold font-label text-gray-700 tracking-tight"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {Icon && (
            <div className="absolute left-3.5 pointer-events-none text-gray-400">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={`w-full rounded-xl border font-body text-xs sm:text-sm transition-all duration-200 outline-none placeholder:text-gray-400 ${
              Icon ? "pl-10" : "pl-3.5"
            } ${rightElement || IconRight ? "pr-10" : "pr-3.5"} py-3 ${
              error
                ? "border-red-400 dark:border-red-500/80 bg-red-50/40 dark:bg-red-950/30 text-red-900 dark:text-red-100 placeholder:text-red-400/70 focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-500/25"
                : "border-gray-200 bg-white text-gray-900 hover:border-gray-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            } disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed ${className}`}
            {...props}
          />
          {rightElement ? (
            <div className="absolute right-2.5 flex items-center">{rightElement}</div>
          ) : IconRight ? (
            <div className="absolute right-3.5 pointer-events-none text-gray-400">
              <IconRight className="w-4 h-4" />
            </div>
          ) : null}
        </div>
        {error ? (
          <span className="text-[11px] font-medium text-red-600 dark:text-red-400">{error}</span>
        ) : helperText ? (
          <span className="text-[11px] text-gray-500">{helperText}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
