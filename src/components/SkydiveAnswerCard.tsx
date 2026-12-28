import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { DemoAnswer } from '../utils/demoResponder';

export type AnswerPhase = 'thinking' | 'streaming' | 'done';

interface SkydiveAnswerCardProps {
  answer: DemoAnswer;
  phase: AnswerPhase;
  streamedText: string;
  onDismiss: () => void;
}

/**
 * Minimal Skydive-style floating answer card shown beneath the Control computer pill.
 * Zero chat-thread chrome: just a concise headline, softly streamed answer copy,
 * quiet checked action receipts, and Copy/Dismiss controls.
 */
export function SkydiveAnswerCard({
  answer,
  phase,
  streamedText,
  onDismiss,
}: SkydiveAnswerCardProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [answer.id]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${answer.title}\n${answer.body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable inside restricted iframe — fail silently
    }
  };

  return (
    <section
      aria-label="Assistant response"
      data-testid="skydive-answer-card"
      className="animate-panel-in relative mt-3.5 w-full max-w-[368px] overflow-hidden rounded-3xl bg-[#0e1118]/92 px-5 py-4 ring-1 ring-white/[0.15] backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_32px_rgba(56,189,248,0.10)]"
    >
      {/* Subtle top glass reflection hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      {/* Quiet query whisper & dismiss */}
      <div className="mb-2.5 flex items-start justify-between gap-3">
        <p className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-white/45">
          {answer.query}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss answer"
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/[0.1] hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Thinking shimmer state */}
      {phase === 'thinking' ? (
        <div className="space-y-2.5 py-1" role="status" aria-live="polite">
          <div className="relative h-3.5 w-2/5 overflow-hidden rounded-full bg-white/[0.08]">
            <div className="animate-skydive-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-sky-300/35 to-transparent" />
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div className="animate-skydive-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>
          <div className="relative h-2.5 w-4/5 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="animate-skydive-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>
        </div>
      ) : (
        <>
          {/* Concise Skydive headline + word-streamed body */}
          <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-white/95">
            {answer.title}
          </h2>
          <p
            data-testid="skydive-answer-text"
            className="mt-1.5 text-[13px] leading-[1.58] text-white/78"
          >
            {streamedText}
            {phase === 'streaming' && (
              <span
                aria-hidden="true"
                className="animate-caret ml-0.5 inline-block h-[13px] w-[2px] translate-y-[2px] rounded-full bg-sky-300"
              />
            )}
          </p>

          {/* Subtle checked action receipts once streaming completes */}
          {phase === 'done' && answer.actions.length > 0 && (
            <div className="mt-3.5 space-y-1.5 border-t border-white/[0.08] pt-3">
              {answer.actions.map((step) => (
                <div
                  key={step}
                  className="flex items-center gap-2 text-[11.5px] text-white/58"
                >
                  <Check
                    className="h-3 w-3 shrink-0 text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          )}

          {/* Minimal footer: source label + copy action */}
          <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[10.5px] text-white/38">
            <span>{answer.appLabel} · Simulated demo</span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy demo answer"
              className="flex items-center gap-1 font-medium text-white/55 transition-colors hover:text-white cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
