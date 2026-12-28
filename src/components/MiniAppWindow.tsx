import { X } from 'lucide-react';
import type { AppCardConfig, AppCardId, AppLiveState } from '../types/assistant';
import { AppWindowPreview } from './AppWindowPreview';

interface MiniAppWindowProps {
  config: AppCardConfig;
  live: AppLiveState;
  selected: boolean;
  isAutomationActive: boolean;
  hasSelection: boolean;
  onSelect: (id: AppCardId) => void;
  layout?: 'spatial' | 'grid';
}

/**
 * Compact floating miniature desktop window with authentic titlebar dots,
 * slight perspective depth, subtle spatial drift, hover prominence,
 * and smooth response to active automation tasks.
 */
export function MiniAppWindow({
  config,
  live,
  selected,
  isAutomationActive,
  hasSelection,
  onSelect,
  layout = 'spatial',
}: MiniAppWindowProps) {
  const isError = live.status === 'error';
  const isWorking = live.highlighted || live.status === 'working';
  const shouldMoveCloser = isWorking || selected;
  const shouldRecede = (hasSelection || isAutomationActive) && !isWorking && !selected && live.status !== 'done';

  const leftPct = 50 + config.position.xPct + (isAutomationActive && isWorking ? config.activeOffset.dx : 0);
  const topPct = 50 + config.position.yPct + (isAutomationActive && isWorking ? config.activeOffset.dy : 0);

  const yawDeg = config.position.xPct < 0 ? 5 : config.position.xPct > 0 ? -5 : 0;

  const wrapperStyle =
    layout === 'spatial'
      ? {
          left: `${leftPct}%`,
          top: `${topPct}%`,
          width: `${config.widthPx}px`,
          transform: shouldMoveCloser
            ? `translate(-50%, -50%) perspective(900px) rotateY(0deg) rotate(0deg) scale(${
                config.depthScale * 1.1
              })`
            : `translate(-50%, -50%) perspective(900px) rotateY(${yawDeg}deg) rotate(${config.tiltDeg}deg) scale(${
                shouldRecede ? config.depthScale * 0.9 : config.depthScale
              })`,
          zIndex: isWorking ? 32 : selected ? 30 : config.zBase,
          opacity: shouldRecede ? 0.45 : 1,
        }
      : {
          opacity: shouldRecede ? 0.55 : 1,
        };

  const windowBgClass =
    config.id === 'media'
      ? 'bg-[#101815]/92'
      : config.id === 'explorer'
      ? 'bg-[#1a1815]/92'
      : 'bg-[#15171c]/92';

  return (
    <div
      style={wrapperStyle}
      className={
        layout === 'spatial'
          ? 'absolute transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]'
          : 'w-full transition-opacity duration-300'
      }
    >
      <div
        className={layout === 'spatial' ? 'card-float-anim' : ''}
        style={
          layout === 'spatial'
            ? {
                animation: `spatial-float ${config.floatDurationSec}s ease-in-out ${config.floatDelaySec}s infinite`,
              }
            : undefined
        }
      >
        <button
          type="button"
          onClick={() => onSelect(config.id)}
          aria-pressed={selected}
          aria-label={`${config.name} — ${config.subtitle}`}
          data-testid={`app-card-${config.id}`}
          data-app-status={live.status}
          className={`${windowBgClass} group relative block w-full overflow-hidden rounded-[11px] text-left backdrop-blur-xl transition-all duration-300 ease-out cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 ${
            isWorking
              ? isError
                ? 'ring-1 ring-rose-400/80 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.9),0_0_28px_rgba(244,63,94,0.28)]'
                : 'ring-1 ring-sky-300/85 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.92),0_0_32px_rgba(56,189,248,0.28)]'
              : selected
              ? 'ring-1 ring-white/40 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.92)]'
              : 'ring-1 ring-white/[0.14] shadow-[0_16px_38px_-14px_rgba(0,0,0,0.9)] hover:ring-white/[0.34] hover:scale-[1.06]'
          }`}
        >
          {/* Authentic compact desktop titlebar with tiny traffic dots */}
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5">
            <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
              <span className="h-[6px] w-[6px] rounded-full bg-[#ff5f57]/90" />
              <span className="h-[6px] w-[6px] rounded-full bg-[#febc2e]/90" />
              <span className="h-[6px] w-[6px] rounded-full bg-[#28c840]/90" />
            </div>
            <span className="truncate text-[9px] font-medium text-slate-300/85">
              {config.windowTitle}
            </span>
            <span className="w-3 shrink-0" aria-hidden="true" />
          </div>

          {/* Miniature live application interior */}
          <div className="p-2.5">
            <AppWindowPreview id={config.id} live={live} />
          </div>

          {/* Ultra-thin live progress rail strictly during working/done/error */}
          {(live.status === 'working' || live.status === 'done' || live.status === 'error') && (
            <span aria-hidden="true" className="block h-[2px] w-full bg-white/[0.06]">
              <span
                className={`block h-full transition-all duration-700 ${
                  live.status === 'error'
                    ? 'bg-rose-400'
                    : live.status === 'done'
                    ? 'bg-emerald-400'
                    : 'bg-sky-400'
                }`}
                style={{ width: `${live.status === 'done' ? 100 : Math.max(15, live.progressPct)}%` }}
              />
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

interface FocusedAppPreviewProps {
  config: AppCardConfig;
  live: AppLiveState;
  onClose: () => void;
  onRunSample: (command: string) => void;
}

/**
 * Enlarged focused desktop window preview shown when the user selects a floating window.
 */
export function FocusedAppPreview({
  config,
  live,
  onClose,
  onRunSample,
}: FocusedAppPreviewProps) {
  const sampleCommandMap: Record<AppCardId, string> = {
    chrome: 'Open Chrome and research AI video generation tools.',
    capcut: 'Trim intro in CapCut and export preview.',
    explorer: 'Sort clips inside File Explorer.',
    vscode: 'Open VS Code and tune cloud glow.',
    settings: 'Check display in Windows Settings.',
    media: 'Play track in Media Player.',
  };

  return (
    <div
      role="dialog"
      aria-label={`${config.name} focused preview`}
      data-testid="focused-window-preview"
      className="animate-panel-in fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] overflow-hidden rounded-2xl bg-[#13161d]/95 shadow-[0_32px_90px_rgba(0,0,0,0.95)] ring-1 ring-white/[0.18]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span className="text-xs font-medium text-slate-200">{config.windowTitle}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close focused preview"
            className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          <AppWindowPreview id={config.id} live={live} expanded />
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5">
            <span className="text-[11px] text-slate-400">{live.activity}</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRunSample(sampleCommandMap[config.id]);
              }}
              className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-black transition-colors hover:bg-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simulate task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
