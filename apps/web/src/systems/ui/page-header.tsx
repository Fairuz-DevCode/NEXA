import React from 'react';

export interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  eyebrow,
  actions,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border ${className}`.trim()}
    >
      <div className="space-y-1">
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 font-label">
            {eyebrow}
          </p>
        )}
        <h1 className="text-xl sm:text-2xl font-black font-headline tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-muted-foreground font-body max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
};
