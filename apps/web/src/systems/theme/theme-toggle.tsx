import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './theme-context';

export interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      title={isDark ? 'Mode Terang' : 'Mode Gelap'}
      className={`flex items-center justify-center p-2 lg:p-2 xl:p-2.5 rounded-full cursor-pointer transition-colors text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100/70 dark:hover:bg-gray-800/70 ${className}`.trim()}
    >
      {isDark ? (
        <Sun className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5" />
      ) : (
        <Moon className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5" />
      )}
    </button>
  );
};
