import { useEffect, useState } from 'react';

interface ToolLogoProps {
  name: string;
  logoUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<ToolLogoProps['size']>, string> = {
  sm: 'h-10 w-10 text-sm rounded-lg',
  md: 'h-12 w-12 text-base rounded-xl',
  lg: 'h-14 w-14 text-lg rounded-xl',
};

const PALETTES = [
  'bg-indigo-100 text-indigo-700 ring-indigo-200',
  'bg-sky-100 text-sky-700 ring-sky-200',
  'bg-emerald-100 text-emerald-700 ring-emerald-200',
  'bg-amber-100 text-amber-700 ring-amber-200',
  'bg-rose-100 text-rose-700 ring-rose-200',
  'bg-violet-100 text-violet-700 ring-violet-200',
];

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'AI';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function getPaletteClass(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return PALETTES[hash % PALETTES.length];
}

export function ToolLogo({ name, logoUrl, size = 'md' }: ToolLogoProps) {
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [logoUrl]);

  const sizeClass = SIZE_CLASSES[size];

  if (logoUrl && !hasImageError) {
    return (
      <div
        className={`${sizeClass} shrink-0 overflow-hidden border border-slate-200 bg-white p-1 flex items-center justify-center`}
      >
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="h-full w-full object-contain rounded-md"
          loading="lazy"
          onError={() => setHasImageError(true)}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} ${getPaletteClass(name)} shrink-0 flex items-center justify-center font-semibold tracking-tight ring-1 ring-inset select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
