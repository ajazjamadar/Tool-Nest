import { useEffect, useState, type PointerEvent } from 'react';
import { Code2, Image as ImageIcon, LayoutGrid, Sparkles, Type } from 'lucide-react';

export function ToolNestMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
    >
      <rect
        x="7"
        y="3"
        width="13"
        height="14"
        rx="2.5"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.3"
      />
      <rect
        x="4"
        y="7"
        width="13"
        height="14"
        rx="2.5"
        fill="var(--tn-surface)"
        stroke="var(--tn-accent)"
        strokeWidth="1.4"
      />
      <path
        d="M7.5 12h6M7.5 15.5h4"
        stroke="var(--tn-accent)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface ArchiveCardsArtworkProps {
  toolCount?: number;
}

export function ArchiveCardsArtwork({ toolCount }: ArchiveCardsArtworkProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: normX * 10, y: normY * 8 });
  };

  const handlePointerLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="archive-enter-4 relative mx-auto h-[250px] w-full max-w-[470px] select-none sm:h-[310px] lg:h-[330px]"
    >
      {/* Subtle desk lighting underneath the layered smoked-glass plates */}
      <div
        className="pointer-events-none absolute bottom-4 left-6 right-4 h-16 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(ellipse at center, var(--tn-accent-tint) 0%, transparent 72%)',
        }}
      />

      {/* Horizontal archive surface line */}
      <div
        className="pointer-events-none absolute bottom-6 left-4 right-2 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--tn-border-strong) 30%, var(--tn-accent-border) 65%, transparent 100%)',
        }}
      />

      {/* Plate 5 (back) — Code */}
      <div
        className="archive-panel absolute right-0 top-2 flex h-[138px] w-[180px] flex-col justify-between rounded-xl p-4 opacity-48 transition-transform duration-300 ease-out sm:h-[164px] sm:w-[220px]"
        style={{
          transform: `translate3d(${offset.x * 0.25}px, ${offset.y * 0.25}px, 0) perspective(900px) rotateY(-12deg)`,
        }}
      >
        <div className="flex items-center justify-end text-accent/80">
          <Code2 className="h-4 w-4" />
        </div>
        <div className="space-y-2">
          <div className="h-1.5 w-2/3 rounded-full bg-divider" />
          <div className="h-1.5 w-1/2 rounded-full bg-divider" />
        </div>
      </div>

      {/* Plate 4 — Visual */}
      <div
        className="archive-panel absolute right-8 top-6 flex h-[144px] w-[188px] flex-col justify-between rounded-xl p-4 opacity-62 transition-transform duration-300 ease-out sm:right-12 sm:h-[172px] sm:w-[230px]"
        style={{
          transform: `translate3d(${offset.x * 0.45}px, ${offset.y * 0.45}px, 0) perspective(900px) rotateY(-12deg)`,
        }}
      >
        <div className="flex items-center justify-end text-accent/85">
          <ImageIcon className="h-4 w-4" />
        </div>
        <div className="space-y-2">
          <div className="h-1.5 w-3/4 rounded-full bg-divider" />
          <div className="h-1.5 w-2/5 rounded-full bg-divider" />
        </div>
      </div>

      {/* Plate 3 — Text / Writing */}
      <div
        className="archive-panel absolute right-16 top-11 flex h-[150px] w-[196px] flex-col justify-between rounded-xl p-4 opacity-76 transition-transform duration-300 ease-out sm:right-24 sm:h-[178px] sm:w-[240px]"
        style={{
          transform: `translate3d(${offset.x * 0.65}px, ${offset.y * 0.65}px, 0) perspective(900px) rotateY(-12deg)`,
        }}
      >
        <div className="flex items-center justify-end text-accent/90">
          <Type className="h-4 w-4" />
        </div>
        <div className="space-y-2">
          <div className="h-1.5 w-4/5 rounded-full bg-divider-strong" />
          <div className="h-1.5 w-1/2 rounded-full bg-divider" />
        </div>
      </div>

      {/* Plate 2 — Index */}
      <div
        className="archive-panel absolute right-24 top-16 flex h-[154px] w-[204px] flex-col justify-between rounded-xl p-4 opacity-88 transition-transform duration-300 ease-out sm:right-36 sm:h-[184px] sm:w-[250px]"
        style={{
          transform: `translate3d(${offset.x * 0.85}px, ${offset.y * 0.85}px, 0) perspective(900px) rotateY(-12deg)`,
        }}
      >
        <div className="flex items-center justify-end text-accent">
          <LayoutGrid className="h-4 w-4" />
        </div>
        <div className="space-y-2">
          <div className="h-1.5 w-4/5 rounded-full bg-divider-strong" />
          <div className="h-1.5 w-3/5 rounded-full bg-divider" />
        </div>
      </div>

      {/* Plate 1 (front) — AI Tool */}
      <div
        className="archive-panel absolute bottom-8 left-1 flex h-[160px] w-[212px] flex-col justify-between rounded-xl border-accent-border p-5 transition-transform duration-300 ease-out sm:left-2 sm:h-[192px] sm:w-[262px]"
        style={{
          transform: `translate3d(${offset.x * 1.1}px, ${offset.y * 1.1}px, 0) perspective(900px) rotateY(-10deg)`,
          boxShadow: '0 20px 44px -12px rgba(0, 0, 0, 0.38)',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent-border bg-accent-tint text-accent">
            <Sparkles className="h-4 w-4" />
          </div>
          {typeof toolCount === 'number' && (
            <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
              {toolCount} {toolCount === 1 ? 'entry' : 'entries'}
            </span>
          )}
        </div>

        <div>
          <p className="font-sans text-2xl tracking-tight text-ink">AI Tool</p>
          <div className="mt-2.5 space-y-2">
            <div className="h-1.5 w-5/6 rounded-full bg-divider-strong" />
            <div className="h-1.5 w-2/3 rounded-full bg-divider" />
          </div>
        </div>
      </div>
    </div>
  );
}
