import { useRef, useState, type FormEvent } from 'react';
import { Mic, Square } from 'lucide-react';
import { QUICK_COMMANDS } from '../data/apps';

interface ControlPillProps {
  isRunning: boolean;
  isListening: boolean;
  statusHint: string | null;
  onSubmit: (command: string) => void;
  onToggleVoice: () => void;
  onStop: () => void;
}

const EQ_DELAYS = ['0s', '0.12s', '0.24s', '0.36s'];

/**
 * Minimal single floating "Control computer" pill directly matching the
 * December 16 18:06 reference video.
 */
export function ControlPill({
  isRunning,
  isListening,
  statusHint,
  onSubmit,
  onToggleVoice,
  onStop,
}: ControlPillProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isActive = isRunning || isListening;

  const openComposer = () => {
    setComposerOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
    setComposerOpen(false);
  };

  return (
    <div className="relative z-40 flex flex-col items-center">
      {/* Subtle floating contextual line strictly while active */}
      {statusHint && (
        <p
          role="status"
          aria-live="polite"
          data-testid="contextual-status"
          className="animate-panel-in mb-3 text-center text-xs font-medium text-sky-200/90"
        >
          {statusHint}
        </p>
      )}

      {/* Lightweight prompt popover when the user clicks "Control computer" */}
      {composerOpen && !isRunning && (
        <div
          className="animate-panel-in mb-3 w-[min(92vw,440px)] rounded-2xl bg-[#111318]/95 p-3 shadow-[0_24px_60px_rgba(0,0,0,0.92)] ring-1 ring-white/[0.18] backdrop-blur-xl"
        >
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <label htmlFor="siri-command-input" className="sr-only">
              Instruction for SIRI
            </label>
            <input
              ref={inputRef}
              id="siri-command-input"
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Tell SIRI what to do (simulated)..."
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent px-1.5 text-sm text-white placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-slate-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              Run
            </button>
          </form>
          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-2.5">
            {QUICK_COMMANDS.slice(0, 4).map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setComposerOpen(false);
                  onSubmit(item.command);
                }}
                className="rounded-full bg-white/[0.07] px-2.5 py-1 text-[11px] text-slate-200 transition-colors hover:bg-white/[0.14] cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setComposerOpen(false);
                onSubmit('Open Settings and simulate a permission error.');
              }}
              className="rounded-full bg-rose-500/14 px-2.5 py-1 text-[11px] text-rose-200 transition-colors hover:bg-rose-500/24 cursor-pointer whitespace-nowrap"
            >
              Test error
            </button>
          </div>
        </div>
      )}

      {/* The signature minimal floating "Control computer" pill */}
      <div
        data-testid="control-computer-pill"
        className={`flex h-14 w-[min(90vw,336px)] items-center justify-between gap-4 rounded-full bg-[#101216]/95 pl-6 pr-2.5 backdrop-blur-2xl transition-all duration-300 ${
          isActive
            ? 'ring-1 ring-white/45 shadow-[0_0_38px_rgba(56,189,248,0.22),0_18px_46px_rgba(0,0,0,0.9)]'
            : 'ring-1 ring-white/25 shadow-[0_18px_46px_rgba(0,0,0,0.88)] hover:ring-white/40'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            if (isRunning) return;
            setComposerOpen((prev) => {
              const next = !prev;
              if (next) window.setTimeout(() => inputRef.current?.focus(), 40);
              return next;
            });
          }}
          aria-expanded={composerOpen}
          className="min-w-0 flex-1 text-left text-[15px] font-medium tracking-[0.005em] text-white/95 cursor-pointer whitespace-nowrap focus:outline-none"
        >
          Control computer
        </button>

        {/* Smooth morphing dots <-> vertical white waveform bars */}
        <button
          type="button"
          onClick={openComposer}
          aria-label="Open command input"
          className="relative flex h-6 w-8 shrink-0 items-center justify-center cursor-pointer focus:outline-none"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-0 flex items-center justify-center gap-[3.5px] transition-all duration-300 ease-out ${
              isActive ? 'scale-75 opacity-0' : 'scale-100 opacity-70'
            }`}
          >
            <span className="h-[3.5px] w-[3.5px] rounded-full bg-white" />
            <span className="h-[3.5px] w-[3.5px] rounded-full bg-white" />
            <span className="h-[3.5px] w-[3.5px] rounded-full bg-white" />
            <span className="h-[3.5px] w-[3.5px] rounded-full bg-white" />
          </span>
          <span
            aria-hidden="true"
            className={`absolute inset-0 flex items-center justify-center gap-[3px] transition-all duration-300 ease-out ${
              isActive ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
          >
            {EQ_DELAYS.map((delay, idx) => (
              <span
                key={idx}
                className={`h-3.5 w-[2.5px] rounded-full bg-white ${
                  isActive ? 'animate-eq-bar' : ''
                }`}
                style={{ animationDelay: delay }}
              />
            ))}
          </span>
        </button>

        {/* Smooth morphing circular mic button <-> solid white Stop button */}
        <button
          type="button"
          onClick={isActive ? onStop : onToggleVoice}
          aria-label={isActive ? 'Stop simulated automation' : 'Start voice listening'}
          className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ease-out active:scale-90 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
            isActive
              ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.28)] scale-105'
              : 'bg-white/[0.08] text-white hover:bg-white/[0.16] scale-100'
          }`}
        >
          <Mic
            className={`absolute h-4 w-4 transition-all duration-200 ${
              isActive ? 'scale-50 rotate-45 opacity-0' : 'scale-100 rotate-0 opacity-100'
            }`}
            aria-hidden="true"
          />
          <Square
            className={`absolute h-3.5 w-3.5 fill-current transition-all duration-200 ${
              isActive ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-45 opacity-0'
            }`}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
