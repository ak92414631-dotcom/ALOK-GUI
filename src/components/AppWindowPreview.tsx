import type { AppCardId, AppLiveState } from '../types/assistant';

interface AppWindowPreviewProps {
  id: AppCardId;
  live: AppLiveState;
  expanded?: boolean;
}

/**
 * Rich, colorful miniature desktop application interfaces matching the compact
 * floating windows around the blue cloud entity in the December 16 reference.
 */
export function AppWindowPreview({ id, live, expanded = false }: AppWindowPreviewProps) {
  if (id === 'chrome') {
    const query = live.typedText || 'AI video tools';
    return (
      <div className={expanded ? 'space-y-3' : 'space-y-1.5'}>
        {/* Mini address bar */}
        <div
          className={`flex items-center gap-1.5 rounded-md bg-white/[0.08] px-2 text-slate-200 ${
            expanded ? 'py-2 text-xs' : 'py-1 text-[9.5px]'
          }`}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
          <span className="truncate font-medium">
            {live.isTyping ? live.typedText : query}
          </span>
          {live.isTyping && (
            <span className="animate-caret inline-block h-2.5 w-[1.5px] bg-sky-300" />
          )}
        </div>
        {/* Bright mini page cards inside browser */}
        <div className="grid grid-cols-2 gap-1.5">
          <div className={`rounded-md bg-gradient-to-br from-sky-500/25 to-blue-600/15 ${expanded ? 'p-3' : 'p-1.5'}`}>
            <div className="h-1.5 w-10 rounded-full bg-sky-200/80" />
            <div className="mt-1.5 h-1 w-full rounded-full bg-white/25" />
            <div className="mt-1 h-1 w-3/4 rounded-full bg-white/15" />
          </div>
          <div className={`rounded-md bg-gradient-to-br from-indigo-500/25 to-cyan-500/15 ${expanded ? 'p-3' : 'p-1.5'}`}>
            <div className="h-1.5 w-8 rounded-full bg-indigo-200/80" />
            <div className="mt-1.5 h-1 w-full rounded-full bg-white/25" />
            <div className="mt-1 h-1 w-2/3 rounded-full bg-white/15" />
          </div>
        </div>
        {expanded && (
          <p className="text-xs text-slate-400">
            Simulated browser view showing open web research tabs and live query preview.
          </p>
        )}
      </div>
    );
  }

  if (id === 'capcut') {
    const playheadPct = live.status === 'done' ? 82 : live.status === 'working' ? 56 : 36;
    return (
      <div className={expanded ? 'space-y-3' : 'space-y-1.5'}>
        {/* Vibrant mini preview monitor */}
        <div
          className={`relative flex items-center justify-center overflow-hidden rounded-md bg-gradient-to-br from-blue-600/50 via-indigo-600/45 to-violet-500/45 ${
            expanded ? 'h-28' : 'h-12'
          }`}
        >
          <span
            className={`font-semibold tracking-tight text-white/95 drop-shadow ${
              expanded ? 'text-lg' : 'text-[11px]'
            }`}
          >
            {live.typedText || 'Launch Reel'}
          </span>
          <span className="font-mono-code absolute bottom-1 right-1.5 text-[8.5px] text-white/75">
            00:42
          </span>
        </div>
        {/* Multi-track colored timeline */}
        <div className="relative space-y-1 pt-0.5">
          <div className="flex gap-1">
            <div className={`${expanded ? 'h-3.5' : 'h-2'} w-[38%] rounded-[2px] bg-violet-400/85`} />
            <div className={`${expanded ? 'h-3.5' : 'h-2'} w-[34%] rounded-[2px] bg-sky-400/85`} />
            <div className={`${expanded ? 'h-3.5' : 'h-2'} w-[28%] rounded-[2px] bg-fuchsia-400/75`} />
          </div>
          <div className="flex gap-1">
            <div className={`${expanded ? 'h-3' : 'h-1.5'} w-[58%] rounded-[2px] bg-teal-400/70`} />
            <div className={`${expanded ? 'h-3' : 'h-1.5'} w-[42%] rounded-[2px] bg-indigo-400/65`} />
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-0.5 bottom-0 w-[1.5px] bg-white transition-[left] duration-700 ease-out"
            style={{ left: `${playheadPct}%` }}
          />
        </div>
      </div>
    );
  }

  if (id === 'media') {
    const bars = expanded
      ? [34, 62, 48, 86, 72, 54, 92, 66, 44, 78, 58, 40]
      : [42, 76, 54, 92, 64, 84, 48, 70, 38];
    const progress = live.status === 'done' ? 88 : live.status === 'working' ? 62 : 44;
    return (
      <div className={expanded ? 'space-y-3' : 'space-y-1.5'}>
        <div className="flex items-baseline justify-between gap-2">
          <span className={`font-semibold text-white ${expanded ? 'text-xl' : 'text-[13px]'}`}>
            12,480
          </span>
          <span className={`font-medium text-emerald-300 ${expanded ? 'text-xs' : 'text-[9px]'}`}>
            {live.typedText || 'Ambient_Intro.wav'}
          </span>
        </div>
        <div className={`flex items-end gap-1 rounded-md bg-emerald-950/35 px-2 pb-1.5 pt-2 ${expanded ? 'h-24' : 'h-11'}`}>
          {bars.map((pct, idx) => (
            <span
              key={idx}
              className="flex-1 rounded-t-[2px] bg-gradient-to-t from-emerald-500/75 to-teal-300/95 transition-all duration-500"
              style={{
                height: `${live.status === 'working' ? Math.min(100, pct + ((idx % 2) * 14)) : pct}%`,
              }}
            />
          ))}
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  if (id === 'explorer') {
    const items = [
      { label: 'Launch_Clips', done: true },
      { label: 'Raw_Audio', done: live.status === 'working' || live.status === 'done' },
      { label: 'Final_Exports', done: live.status === 'done' },
    ];
    return (
      <div className={expanded ? 'space-y-2.5' : 'space-y-1.5'}>
        <div className={`font-semibold text-amber-200/95 ${expanded ? 'text-sm' : 'text-[10.5px]'}`}>
          Project Workspace
        </div>
        {items.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-2 text-slate-200 ${expanded ? 'text-xs py-1' : 'text-[9.5px]'}`}
          >
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
                item.done
                  ? 'border-amber-400 bg-amber-400'
                  : 'border-amber-300/50 bg-transparent'
              }`}
            />
            <span className="truncate">{item.label}</span>
          </div>
        ))}
        {expanded && live.typedText && (
          <div className="rounded-md bg-amber-500/12 px-2.5 py-1.5 text-[11px] text-amber-100">
            Active folder: {live.typedText}
          </div>
        )}
      </div>
    );
  }

  if (id === 'vscode') {
    return (
      <div
        className={`font-mono-code rounded-md bg-black/45 leading-snug ${
          expanded ? 'space-y-1.5 p-3 text-xs' : 'space-y-0.5 px-2 py-1.5 text-[8.5px]'
        }`}
      >
        <div className="flex gap-1.5">
          <span className="text-slate-600">1</span>
          <span className="text-violet-300">const</span>
          <span className="text-sky-200">cloud</span>
          <span className="text-slate-400">=</span>
          <span className="text-cyan-300">{'{'}</span>
        </div>
        <div className="flex gap-1.5">
          <span className="text-slate-600">2</span>
          <span className="truncate pl-2 text-slate-200">
            {live.isTyping ? live.typedText : 'glow: 0.92'}
          </span>
          {live.isTyping && (
            <span className="animate-caret inline-block h-2.5 w-[1.5px] bg-sky-300" />
          )}
        </div>
        <div className="flex gap-1.5">
          <span className="text-slate-600">3</span>
          <span className="pl-2 text-emerald-300/90">fluid: true</span>
        </div>
        <div className="flex gap-1.5">
          <span className="text-slate-600">4</span>
          <span className="text-cyan-300">{'}'}</span>
        </div>
      </div>
    );
  }

  // Windows Settings
  const rows = [
    { label: 'Display', on: true, color: 'bg-sky-400' },
    { label: 'Sound', on: true, color: 'bg-violet-400' },
    { label: 'Access', on: live.status !== 'error', color: 'bg-emerald-400' },
  ];

  return (
    <div className={expanded ? 'space-y-2.5' : 'space-y-1.5'}>
      {rows.map((row) => (
        <div
          key={row.label}
          className={`flex items-center justify-between text-slate-200 ${expanded ? 'rounded-lg bg-white/[0.05] px-3 py-2 text-xs' : 'text-[9.5px]'}`}
        >
          <span>{row.label}</span>
          <span
            className={`relative inline-flex h-2.5 w-5 items-center rounded-full transition-colors ${
              row.on ? row.color : 'bg-rose-500/80'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full bg-white transition-transform ${
                row.on ? 'translate-x-2.5' : 'translate-x-0.5'
              }`}
            />
          </span>
        </div>
      ))}
    </div>
  );
}
