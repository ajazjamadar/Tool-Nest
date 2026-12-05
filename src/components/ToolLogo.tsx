import { useEffect, useState } from 'react';

interface ToolLogoProps {
  name: string;
  logoUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<ToolLogoProps['size']>, string> = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
};

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'AI';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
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
        className={`${sizeClass} shrink-0 overflow-hidden rounded-sm border border-rule bg-stone p-1.5 flex items-center justify-center`}
      >
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="h-full w-full object-contain"
          loading="lazy"
          onError={() => setHasImageError(true)}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} shrink-0 rounded-sm border border-rule bg-stone flex items-center justify-center font-serif font-medium tracking-tight text-ink-muted select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
