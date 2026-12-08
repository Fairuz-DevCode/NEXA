import React from 'react';
import type { LucideIcon } from 'lucide-react';

export interface RowActionItem {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  variant?: 'default' | 'danger';
  disabled?: boolean;
}

export interface RowActionsProps {
  actions: RowActionItem[];
  className?: string;
}

export const RowActions: React.FC<RowActionsProps> = ({ actions, className = '' }) => {
  return (
    <div className={`inline-flex items-center justify-end gap-1 ${className}`.trim()}>
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.label}
            type="button"
            disabled={action.disabled}
            onClick={action.onClick}
            title={action.label}
            aria-label={action.label}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              action.variant === 'danger'
                ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            <span>{action.label}</span>
          </button>
        );
      })}
    </div>
  );
};
