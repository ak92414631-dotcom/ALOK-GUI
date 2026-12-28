import type { CursorState } from '../types/assistant';

interface AutomationCursorProps {
  cursor: CursorState;
}

/**
 * Simulated desktop cursor visualization.
 * Purely visual prototype indicator — does not control the OS pointer.
 */
export function AutomationCursor({ cursor }: AutomationCursorProps) {
  if (!cursor.visible) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="automation-cursor"
      className="pointer-events-none absolute z-40 transition-[left,top] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        left: `${cursor.xPct}%`,
        top: `${cursor.yPct}%`,
      }}
    >
      {/* Click ripple feedback */}
      {cursor.clickSeq > 0 && cursor.clicking && (
        <span
          key={cursor.clickSeq}
          className="animate-click-ripple absolute left-1 top-1 h-12 w-12 rounded-full border-2 border-cyan-300/80 bg-cyan-400/15"
        />
      )}

      {/* Target highlight halo */}
      <span
        className={`absolute -left-5 -top-5 h-10 w-10 rounded-full bg-cyan-400/20 blur-md transition-transform duration-300 ${
          cursor.clicking ? 'scale-125' : 'scale-100'
        }`}
      />

      {/* Oversized sleek Skydive-style pointer */}
      <svg
        width="38"
        height="38"
        viewBox="0 0 38 38"
        className={`relative -left-1 -top-1 drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)] transition-transform duration-200 ${
          cursor.clicking ? 'scale-90' : 'scale-100'
        }`}
      >
        <path
          d="M7 5 L7 29.5 L13.8 22.8 L19.4 33.4 L23.5 31.3 L18 20.8 L28.2 20.8 Z"
          fill="#0b1220"
          stroke="#e0f7ff"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>

      {/* Subtle action / typing tag */}
      {cursor.label && (
        <div className="glass-obsidian absolute left-7 top-6 max-w-[210px] truncate rounded-lg px-2.5 py-1 text-[11px] font-medium text-cyan-100 ring-1 ring-cyan-300/30">
          {cursor.label}
          {cursor.typing && (
            <span className="animate-caret ml-1 inline-block h-2.5 w-[1.5px] align-middle bg-cyan-300" />
          )}
        </div>
      )}
    </div>
  );
}
