import { Check } from 'lucide-react';
import type { AutomationPhase } from '../types/assistant';
import { AUTOMATION_PHASES, getPhaseIndex } from '../utils/assistantEngine';

interface AutomationTimelineProps {
  activePhase: AutomationPhase | null;
  isRunning: boolean;
  isCompleted: boolean;
}

/**
 * Minimal 5-stage automation readout rendered during live simulated runs.
 */
export function AutomationTimeline({
  activePhase,
  isRunning,
  isCompleted,
}: AutomationTimelineProps) {
  if (!isRunning && !isCompleted) return null;

  const currentIdx = isCompleted ? AUTOMATION_PHASES.length : getPhaseIndex(activePhase);

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="automation-timeline"
      className="animate-panel-in glass-obsidian mx-auto mb-3 flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full px-2.5 py-1.5 ring-1 ring-white/[0.1]"
    >
      {AUTOMATION_PHASES.map((phase, idx) => {
        const isDone = idx < currentIdx;
        const isCurrent = !isCompleted && idx === currentIdx;

        return (
          <div key={phase.id} className="flex shrink-0 items-center">
            <div
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors duration-300 ${
                isCurrent
                  ? 'bg-cyan-400/18 text-cyan-100 ring-1 ring-cyan-300/35'
                  : isDone
                  ? 'text-teal-200/90'
                  : 'text-slate-500'
              }`}
            >
              {isDone ? (
                <Check className="h-3 w-3 shrink-0 text-teal-300" aria-hidden="true" />
              ) : (
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isCurrent ? 'bg-cyan-300' : 'bg-slate-600'
                  }`}
                />
              )}
              <span className="hidden whitespace-nowrap sm:inline">{phase.label}</span>
              <span className="whitespace-nowrap sm:hidden">{phase.shortLabel}</span>
            </div>
            {idx < AUTOMATION_PHASES.length - 1 && (
              <span
                aria-hidden="true"
                className="mx-0.5 h-[1px] w-2.5 shrink-0 bg-white/[0.1]"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
