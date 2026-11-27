import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showTagline = false }) => {
  const iconDims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <div className={`${iconDims} rounded-xl bg-blue-700 dark:bg-blue-600 flex items-center justify-center shadow-sm shrink-0`}>
        <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5 text-white" aria-hidden="true">
          <path
            d="M16 3L5 8v8c0 6.8 4.7 11.9 11 13 6.3-1.1 11-6.2 11-13V8L16 3z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 16.5l3 3 6-6.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${titleSize} font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap`}>
          ACE CBT
        </span>
        {showTagline && (
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 whitespace-nowrap">
            Practice Smart. Score Higher.
          </span>
        )}
      </div>
    </div>
  );
};
