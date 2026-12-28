import { useId } from 'react';
import type { OrbState } from '../types/assistant';

interface AICloudEntityProps {
  state: OrbState;
  size?: 'lg' | 'sm';
  onClick?: () => void;
  ariaLabel?: string;
}

const CLOUD_PALETTE: Record<
  OrbState,
  {
    highlight: string;
    core: string;
    mid: string;
    edge: string;
    deep: string;
    glow: string;
  }
> = {
  idle: {
    highlight: '#e6f9ff',
    core: '#94e4ff',
    mid: '#4fb8ff',
    edge: '#2d8eff',
    deep: '#1a64f0',
    glow: 'rgba(56, 168, 255, 0.42)',
  },
  listening: {
    highlight: '#f2fdff',
    core: '#b8f5ff',
    mid: '#3ec7ff',
    edge: '#1696ff',
    deep: '#0c68f0',
    glow: 'rgba(34, 211, 238, 0.56)',
  },
  thinking: {
    highlight: '#f0f5ff',
    core: '#c2dcff',
    mid: '#5ea4ff',
    edge: '#4f7cff',
    deep: '#3f4be0',
    glow: 'rgba(99, 130, 255, 0.52)',
  },
  planning: {
    highlight: '#ebf8ff',
    core: '#acecff',
    mid: '#40b3ff',
    edge: '#267dff',
    deep: '#1d4fd8',
    glow: 'rgba(56, 189, 248, 0.48)',
  },
  executing: {
    highlight: '#f5fdff',
    core: '#c9f6ff',
    mid: '#33bdff',
    edge: '#1a84ff',
    deep: '#1850f2',
    glow: 'rgba(46, 196, 255, 0.62)',
  },
  completed: {
    highlight: '#effffa',
    core: '#b5fae5',
    mid: '#32d2b8',
    edge: '#10a6bc',
    deep: '#0b7398',
    glow: 'rgba(45, 212, 191, 0.48)',
  },
  error: {
    highlight: '#fff2f4',
    core: '#ffcad4',
    mid: '#f4728c',
    edge: '#d9486f',
    deep: '#9a244b',
    glow: 'rgba(244, 63, 94, 0.4)',
  },
};

/**
 * Seamless, velvety, unified cloud-shaped AI entity matching the December 16 18:06 reference.
 * All shading is applied globally across the merged cloud silhouette so there are zero
 * per-circle ball seams — producing one continuous plush luminous blue cloud.
 */
export function AICloudEntity({
  state,
  size = 'lg',
  onClick,
  ariaLabel = 'SIRI cloud assistant. Click to cycle state.',
}: AICloudEntityProps) {
  const reactId = useId().replace(/:/g, '');
  const id = `cloud-${size}-${reactId}`;
  const p = CLOUD_PALETTE[state];
  const isLarge = size === 'lg';
  const dimClass = isLarge ? 'h-[268px] w-[296px] sm:h-[304px] sm:w-[336px]' : 'h-12 w-14';

  const isActive =
    state === 'listening' || state === 'executing' || state === 'thinking';

  // Single continuous organic scalloped 6-lobe cloud silhouette path
  const cloudPath =
    'M 140 24 C 166 24 182 40 189 58 C 211 54 234 66 240 88 C 246 106 239 124 226 135 C 238 152 238 176 221 192 C 204 208 182 208 164 198 C 154 218 134 228 112 224 C 89 220 75 204 71 186 C 50 188 30 174 26 152 C 22 132 32 114 48 104 C 38 86 44 62 64 52 C 81 44 100 48 112 58 C 118 38 127 24 140 24 Z';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      data-testid={isLarge ? 'ai-orb' : 'mini-ai-orb'}
      data-orb-state={state}
      className={`group relative flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 focus-visible:ring-offset-4 focus-visible:ring-offset-black cursor-pointer transition-transform duration-300 ease-out active:scale-95 ${dimClass}`}
    >
      {/* Restrained soft volumetric cloud bloom */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[-12%] rounded-full blur-3xl transition-all duration-700 ${
          isActive ? 'opacity-95 scale-105' : 'opacity-70 scale-100'
        }`}
        style={{
          background: `radial-gradient(ellipse 68% 64% at 50% 50%, ${p.glow} 0%, transparent 72%)`,
        }}
      />

      {/* Soft outward pulse strictly during Listening / Executing */}
      {(state === 'listening' || state === 'executing') && (
        <span
          aria-hidden="true"
          className="animate-cloud-pulse pointer-events-none absolute inset-[8%] rounded-full"
          style={{
            background: `radial-gradient(circle, ${p.glow} 0%, transparent 68%)`,
          }}
        />
      )}

      <svg
        viewBox="0 0 268 248"
        className={`relative h-full w-full overflow-visible transition-transform duration-500 group-hover:scale-[1.03] ${
          state === 'executing'
            ? 'animate-cloud-active'
            : state === 'thinking'
            ? 'animate-cloud-think'
            : state === 'listening'
            ? 'animate-cloud-listen'
            : 'animate-cloud-breathe'
        }`}
        aria-hidden="true"
        style={{
          filter: isLarge
            ? `drop-shadow(0 16px 38px ${p.glow})`
            : `drop-shadow(0 4px 12px ${p.glow})`,
        }}
      >
        <defs>
          {/* Unified pillow gradient spanning the entire cloud */}
          <radialGradient id={`${id}-main`} cx="46%" cy="38%" r="64%">
            <stop offset="0%" stopColor={p.highlight} />
            <stop offset="32%" stopColor={p.core} />
            <stop offset="68%" stopColor={p.mid} />
            <stop offset="100%" stopColor={p.edge} />
          </radialGradient>

          {/* Deep lower-edge ambient shading */}
          <radialGradient id={`${id}-bottom`} cx="56%" cy="80%" r="58%">
            <stop offset="0%" stopColor={p.deep} stopOpacity="0.88" />
            <stop offset="52%" stopColor={p.edge} stopOpacity="0.35" />
            <stop offset="100%" stopColor={p.edge} stopOpacity="0" />
          </radialGradient>

          {/* Soft internal rim highlight */}
          <radialGradient id={`${id}-rim`} cx="28%" cy="22%" r="52%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
            <stop offset="48%" stopColor={p.core} stopOpacity="0.34" />
            <stop offset="100%" stopColor={p.mid} stopOpacity="0" />
          </radialGradient>

          <filter id={`${id}-velvet`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="12" />
          </filter>

          <filter id={`${id}-edge-soft`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>

          <clipPath id={`${id}-clip`}>
            <path d={cloudPath} />
          </clipPath>
        </defs>

        {/* Single unified continuous cloud silhouette */}
        <g clipPath={`url(#${id}-clip)`}>
          {/* Smooth global base fill */}
          <rect x="0" y="0" width="268" height="248" fill={`url(#${id}-main)`} />

          {/* Moving internal velvety light folds */}
          <g
            filter={`url(#${id}-velvet)`}
            className={
              state === 'thinking' || state === 'executing'
                ? 'animate-cloud-swirl-fast'
                : 'animate-cloud-swirl-slow'
            }
            style={{ transformOrigin: '134px 124px' }}
          >
            <ellipse
              cx="116"
              cy="92"
              rx="82"
              ry="62"
              fill={p.highlight}
              opacity={state === 'executing' ? '0.78' : '0.62'}
            />
            <ellipse
              cx="172"
              cy="158"
              rx="78"
              ry="58"
              fill={p.deep}
              opacity={state === 'thinking' ? '0.62' : '0.45'}
            />
            <ellipse
              cx="90"
              cy="166"
              rx="66"
              ry="48"
              fill={p.edge}
              opacity="0.48"
            />
          </g>

          {/* Soft lower shadow contour for plush 3D depth */}
          <rect x="0" y="0" width="268" height="248" fill={`url(#${id}-bottom)`} />

          {/* Luminous upper-left airbrushed highlight */}
          <rect x="0" y="0" width="268" height="248" fill={`url(#${id}-rim)`} />

          {/* Subtle glowing outer inner-rim halo */}
          <path
            d={cloudPath}
            fill="none"
            stroke={p.highlight}
            strokeWidth="12"
            strokeOpacity="0.22"
            filter={`url(#${id}-velvet)`}
          />
        </g>

        {/* Ultra-soft feathered silhouette kiss so edges glow softly against pure black */}
        <path
          d={cloudPath}
          fill="none"
          stroke={p.mid}
          strokeWidth="2.5"
          strokeOpacity="0.22"
          filter={`url(#${id}-edge-soft)`}
        />
      </svg>
    </button>
  );
}
