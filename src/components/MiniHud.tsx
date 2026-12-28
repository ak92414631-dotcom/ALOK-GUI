import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Maximize2,
  Mic,
  Square,
} from 'lucide-react';
import type { OrbState } from '../types/assistant';
import {
  buildDemoAnswer,
  DEMO_QUICK_PROMPTS,
  splitAnswerWords,
  type DemoAnswer,
} from '../utils/demoResponder';
import type { HistoryEntry } from '../utils/historyStore';
import { AICloudEntity } from './AICloudEntity';
import { SkydiveAnswerCard, type AnswerPhase } from './SkydiveAnswerCard';

interface MiniHudProps {
  orbState: OrbState;
  statusText: string;
  isRunning: boolean;
  isListening: boolean;
  onCycleState: () => void;
  onSetState: (state: OrbState) => void;
  onToggleVoice: () => void;
  onStop: () => void;
  onExpand: () => void;
  historyCount: number;
  onOpenHistory: () => void;
  onSaveHistory: (entry: Omit<HistoryEntry, 'id' | 'createdAt'>) => void;
  restoredEntry: HistoryEntry | null;
  onClearRestoredEntry: () => void;
}

const CONTEXT_LINE: Record<OrbState, string> = {
  idle: '',
  listening: 'Listening… (simulated)',
  thinking: 'Thinking…',
  planning: 'Planning…',
  executing: 'Working…',
  completed: 'Done',
  error: 'Needs attention',
};

const EQ_BARS = [
  { delay: '0s', height: 'h-3' },
  { delay: '0.12s', height: 'h-4' },
  { delay: '0.24s', height: 'h-3.5' },
  { delay: '0.36s', height: 'h-2.5' },
];

/**
 * Compact floating Assistant Mode featuring the exact video-matched
 * pill animation: 4 calm dots smoothly morphing into live white audio waveform
 * bars, translucent mic circle smoothly morphing into a solid white Stop button,
 * and a soft glowing border blooming around the pill underneath the cloud icon.
 */
export function MiniHud({
  orbState,
  statusText,
  isRunning,
  isListening,
  onCycleState,
  onSetState,
  onToggleVoice,
  onStop,
  onExpand,
  historyCount,
  onOpenHistory,
  onSaveHistory,
  restoredEntry,
  onClearRestoredEntry,
}: MiniHudProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [demoAnswer, setDemoAnswer] = useState<DemoAnswer | null>(null);
  const [answerPhase, setAnswerPhase] = useState<AnswerPhase>('done');
  const [streamedText, setStreamedText] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const thinkTimerRef = useRef<number | null>(null);
  const streamTimerRef = useRef<number | null>(null);

  const clearAnswerTimers = useCallback(() => {
    if (thinkTimerRef.current !== null) {
      window.clearTimeout(thinkTimerRef.current);
      thinkTimerRef.current = null;
    }
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAnswerTimers, [clearAnswerTimers]);

  useEffect(() => {
    if (!restoredEntry) return;
    clearAnswerTimers();
    setDrawerOpen(false);
    setDemoAnswer({
      id: restoredEntry.id,
      query: restoredEntry.query,
      title: restoredEntry.title,
      body: restoredEntry.body,
      actions: restoredEntry.actions,
      appLabel: restoredEntry.appLabel,
    });
    setStreamedText(restoredEntry.body);
    setAnswerPhase('done');
    onSetState('completed');
    onClearRestoredEntry();
  }, [clearAnswerTimers, onClearRestoredEntry, onSetState, restoredEntry]);

  const isAnswerBusy =
    demoAnswer !== null && (answerPhase === 'thinking' || answerPhase === 'streaming');

  const isActive =
    isRunning ||
    isListening ||
    isAnswerBusy ||
    orbState === 'thinking' ||
    orbState === 'planning' ||
    orbState === 'executing';

  const topHint =
    isAnswerBusy
      ? answerPhase === 'thinking'
        ? 'Thinking…'
        : 'Answering…'
      : isRunning && statusText
      ? statusText
      : CONTEXT_LINE[orbState];

  const triggerDemoAnswer = useCallback(
    (rawPrompt: string) => {
      const trimmed = rawPrompt.trim();
      if (!trimmed) return;

      clearAnswerTimers();
      const nextAnswer = buildDemoAnswer(trimmed);
      const words = splitAnswerWords(nextAnswer.body);

      setDrawerOpen(false);
      setPrompt('');
      setDemoAnswer(nextAnswer);
      setAnswerPhase('thinking');
      setStreamedText('');
      onSetState('thinking');

      thinkTimerRef.current = window.setTimeout(() => {
        setAnswerPhase('streaming');
        onSetState('executing');

        let idx = 0;
        streamTimerRef.current = window.setInterval(() => {
          idx += 1;
          setStreamedText(words.slice(0, idx).join(' '));
          if (idx >= words.length) {
            if (streamTimerRef.current !== null) {
              window.clearInterval(streamTimerRef.current);
              streamTimerRef.current = null;
            }
            setAnswerPhase('done');
            onSetState('completed');
            onSaveHistory({
              query: nextAnswer.query,
              title: nextAnswer.title,
              body: nextAnswer.body,
              actions: nextAnswer.actions,
              appLabel: nextAnswer.appLabel,
              source: 'assistant',
            });
          }
        }, 38);
      }, 650);
    },
    [clearAnswerTimers, onSaveHistory, onSetState]
  );

  const handleStopOrReset = () => {
    clearAnswerTimers();
    if (isAnswerBusy) {
      if (answerPhase === 'thinking') {
        setDemoAnswer(null);
        setStreamedText('');
      }
      setAnswerPhase('done');
    }
    if (isRunning) {
      onStop();
    } else {
      onSetState('idle');
    }
  };

  const handleDismissAnswer = () => {
    clearAnswerTimers();
    setDemoAnswer(null);
    setStreamedText('');
    setAnswerPhase('done');
    if (orbState === 'completed' || isAnswerBusy) {
      onSetState('idle');
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    triggerDemoAnswer(prompt);
  };

  return (
    <div
      data-testid="mini-hud-view"
      className="relative flex min-h-screen w-full flex-col items-center justify-start overflow-hidden bg-[#06080d] px-4 pt-6 pb-16"
    >
      {/* Subtle darkened desktop backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background: isActive
              ? 'radial-gradient(ellipse 65% 44% at 50% 0%, rgba(56, 168, 255, 0.22) 0%, transparent 62%)'
              : 'radial-gradient(ellipse 65% 42% at 50% 0%, rgba(56, 168, 255, 0.12) 0%, transparent 60%)',
          }}
        />
        <div className="mx-auto mt-56 hidden max-w-5xl grid-cols-12 gap-5 px-8 opacity-[0.12] md:grid">
          <div className="col-span-3 h-80 rounded-2xl border border-white/25 bg-white/[0.03]" />
          <div className="col-span-9 h-80 rounded-2xl border border-white/25 bg-white/[0.03]" />
        </div>
      </div>

      {/* Unobtrusive top-right History & Full view buttons */}
      <div className="fixed right-5 top-5 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenHistory}
          aria-label="Open local history"
          className="flex h-8 items-center gap-1.5 rounded-full bg-white/[0.06] px-3 text-[11px] font-medium text-white/80 ring-1 ring-white/[0.12] backdrop-blur-xl transition-colors hover:bg-white/[0.12] hover:text-white cursor-pointer"
        >
          <Clock className="h-3 w-3 text-sky-300" aria-hidden="true" />
          <span>History</span>
          {historyCount > 0 && (
            <span className="text-[10px] text-white/50 tabular-nums">
              {historyCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onExpand}
          aria-label="Return to full spatial view"
          className="flex h-8 items-center gap-1.5 rounded-full bg-white/[0.07] px-3 text-[11px] font-medium text-white/85 ring-1 ring-white/[0.14] backdrop-blur-xl transition-colors hover:bg-white/[0.14] hover:text-white cursor-pointer"
        >
          <Maximize2 className="h-3 w-3 text-sky-300" aria-hidden="true" />
          <span>Full view</span>
        </button>
      </div>

      {/* Top-center floating cloud + video-matched animated Control computer pill */}
      <div className="animate-panel-in relative z-20 flex w-full max-w-[380px] flex-col items-center">
        {/* Small floating luminous blue cloud entity */}
        <div className="relative z-20 mb-2">
          <AICloudEntity
            state={orbState}
            size="sm"
            onClick={onCycleState}
            ariaLabel="Cycle floating assistant state"
          />
        </div>

        {/* Live contextual status line above the pill (matches video!) */}
        <div className="mb-2 h-5 flex items-center justify-center">
          <p
            role="status"
            aria-live="polite"
            data-testid="hud-bubble-text"
            className={`text-xs font-medium tracking-[0.01em] transition-all duration-300 ${
              topHint
                ? 'translate-y-0 opacity-100 text-white/85'
                : 'translate-y-1 opacity-0 pointer-events-none'
            }`}
          >
            {topHint || 'Ready'}
          </p>
        </div>

        {/* Sleek animated Control computer pill — exact morph animation from video */}
        <div
          data-testid="hud-control-pill"
          className={`flex h-14 w-full max-w-[344px] items-center justify-between gap-3 rounded-full bg-[#101216]/95 pl-6 pr-2.5 backdrop-blur-2xl transition-all duration-300 ease-out ${
            isActive
              ? 'ring-1 ring-white/55 shadow-[0_0_40px_rgba(56,189,248,0.28),0_18px_46px_rgba(0,0,0,0.92)]'
              : 'ring-1 ring-white/22 shadow-[0_18px_46px_rgba(0,0,0,0.88)] hover:ring-white/38'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              if (isRunning) return;
              if (isActive) {
                setDrawerOpen(true);
                window.setTimeout(() => inputRef.current?.focus(), 40);
              } else {
                onToggleVoice();
              }
            }}
            className="min-w-0 flex-1 truncate text-left text-[15px] font-medium tracking-[0.005em] text-white/95 cursor-pointer focus:outline-none"
          >
            Control computer
          </button>

          {/* Animated dots <-> vertical white waveform bars (smooth morph!) */}
          <div
            aria-hidden="true"
            data-testid="hud-waveform"
            className="relative flex h-6 w-8 shrink-0 items-center justify-center"
          >
            {/* Calm 4 dots (idle) */}
            <div
              className={`absolute inset-0 flex items-center justify-center gap-[3.5px] transition-all duration-300 ease-out ${
                isActive ? 'scale-75 opacity-0' : 'scale-100 opacity-70'
              }`}
            >
              <span className="h-[3.5px] w-[3.5px] rounded-full bg-white" />
              <span className="h-[3.5px] w-[3.5px] rounded-full bg-white" />
              <span className="h-[3.5px] w-[3.5px] rounded-full bg-white" />
              <span className="h-[3.5px] w-[3.5px] rounded-full bg-white" />
            </div>

            {/* Lively vertical waveform bars (active) */}
            <div
              className={`absolute inset-0 flex items-center justify-center gap-[3px] transition-all duration-300 ease-out ${
                isActive ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              }`}
            >
              {EQ_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  className={`${bar.height} w-[2.5px] rounded-full bg-white ${
                    isActive ? 'animate-eq-bar' : ''
                  }`}
                  style={{ animationDelay: bar.delay }}
                />
              ))}
            </div>
          </div>

          {/* Smooth morphing Mic circle <-> solid white Stop button */}
          <button
            type="button"
            onClick={isActive ? handleStopOrReset : onToggleVoice}
            aria-label={isActive ? 'Stop listening' : 'Start voice listening'}
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ease-out active:scale-90 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
              isActive
                ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.28)] scale-105'
                : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.16] scale-100'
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

        {/* Skydive-style floating answer card (appears only after asking or choosing a demo prompt) */}
        {demoAnswer && !drawerOpen && (
          <SkydiveAnswerCard
            answer={demoAnswer}
            phase={answerPhase}
            streamedText={streamedText}
            onDismiss={handleDismissAnswer}
          />
        )}

        {/* Quiet caption + optional expandable command drawer */}
        <div className="mt-2.5 flex items-center gap-3">
          <span className="text-[10.5px] text-white/35">Simulated desktop preview</span>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen((prev) => {
                const next = !prev;
                if (next) window.setTimeout(() => inputRef.current?.focus(), 40);
                return next;
              });
            }}
            aria-expanded={drawerOpen}
            className="flex items-center gap-0.5 text-[10.5px] font-medium text-white/55 transition-colors hover:text-white cursor-pointer"
          >
            <span>{drawerOpen ? 'Hide' : 'Type'}</span>
            {drawerOpen ? (
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>

        {drawerOpen && (
          <div className="animate-panel-in mt-3 w-full max-w-[356px] rounded-2xl bg-[#11141b]/95 p-3 ring-1 ring-white/[0.14] backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <label htmlFor="hud-command-input" className="sr-only">
                Ask SIRI
              </label>
              <input
                ref={inputRef}
                id="hud-command-input"
                type="text"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Ask SIRI (simulated)..."
                className="min-w-0 flex-1 bg-transparent px-1 text-xs text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-black hover:bg-slate-200 cursor-pointer whitespace-nowrap"
              >
                Run
              </button>
            </form>
            <div className="mt-2.5 flex flex-col gap-0.5 border-t border-white/[0.07] pt-2">
              {DEMO_QUICK_PROMPTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => triggerDemoAnswer(item.prompt)}
                  className="rounded-lg px-2 py-1.5 text-left text-[11.5px] text-white/68 transition-colors hover:bg-white/[0.07] hover:text-white cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-1 border-t border-white/[0.07] pt-2">
              {(['listening', 'thinking', 'executing'] as OrbState[]).map((st) => {
                const label =
                  st === 'listening' ? 'Listening' : st === 'thinking' ? 'Thinking' : 'Working';
                const active = orbState === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onSetState(st)}
                    className={`rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-400/22 text-sky-100 ring-1 ring-sky-300/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Subtle simulated Windows taskbar at the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 flex h-11 items-center justify-center border-t border-white/[0.06] bg-black/60 backdrop-blur-xl"
      >
        <div className="flex items-center gap-3 opacity-45">
          <span className="h-4 w-4 rounded bg-sky-400/60" />
          <span className="h-4 w-4 rounded bg-amber-300/45" />
          <span className="h-4 w-4 rounded bg-violet-400/50" />
          <span className="h-4 w-4 rounded bg-emerald-400/50" />
          <span className="h-4 w-4 rounded bg-slate-300/35" />
        </div>
      </div>
    </div>
  );
}
