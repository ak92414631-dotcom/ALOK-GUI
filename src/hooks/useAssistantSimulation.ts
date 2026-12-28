import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_CARD_MAP, APP_CARDS } from '../data/apps';
import type {
  AppCardId,
  AppLiveState,
  AutomationPhase,
  AutomationPlan,
  CursorState,
  OrbState,
} from '../types/assistant';
import {
  calculateStepProgressPct,
  createAutomationPlan,
  mapPhaseToOrbState,
  nextOrbState,
} from '../utils/assistantEngine';

function createInitialAppStates(): Record<AppCardId, AppLiveState> {
  return APP_CARDS.reduce(
    (acc, card) => {
      acc[card.id] = {
        activity: card.defaultActivity,
        status: 'standby',
        highlighted: false,
        typedText: '',
        isTyping: false,
        lastClickAt: null,
        progressPct: 0,
      };
      return acc;
    },
    {} as Record<AppCardId, AppLiveState>
  );
}

const INITIAL_CURSOR: CursorState = {
  visible: false,
  xPct: 50,
  yPct: 48,
  clicking: false,
  clickSeq: 0,
  label: '',
  typing: false,
};

export interface AssistantSimulationState {
  orbState: OrbState;
  statusText: string;
  activePhase: AutomationPhase | null;
  activeStepLabel: string;
  activePlan: AutomationPlan | null;
  activeStepIndex: number;
  progressPct: number;
  isRunning: boolean;
  isListening: boolean;
  selectedApp: AppCardId | null;
  lastError: string | null;
  lastSummary: string | null;
  appStates: Record<AppCardId, AppLiveState>;
  cursor: CursorState;
  cycleOrbState: () => void;
  setOrbStateDirect: (next: OrbState) => void;
  setSelectedApp: (id: AppCardId | null) => void;
  toggleVoiceListening: () => void;
  runCommand: (command: string) => void;
  stopRun: () => void;
  clearFeedback: () => void;
}

/**
 * Simulated desktop orchestration hook.
 * Structured around discrete phase/step transitions so a future Tauri v2
 * Rust event stream (`listen("siri://event", ...)`) can replace the timer runner.
 */
export function useAssistantSimulation(): AssistantSimulationState {
  const [orbState, setOrbState] = useState<OrbState>('idle');
  const [statusText, setStatusText] = useState<string>('Ready');
  const [activePhase, setActivePhase] = useState<AutomationPhase | null>(null);
  const [activeStepLabel, setActiveStepLabel] = useState<string>('');
  const [activePlan, setActivePlan] = useState<AutomationPlan | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(-1);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [selectedApp, setSelectedAppState] = useState<AppCardId | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [appStates, setAppStates] = useState<Record<AppCardId, AppLiveState>>(
    createInitialAppStates
  );
  const [cursor, setCursor] = useState<CursorState>(INITIAL_CURSOR);

  const timersRef = useRef<number[]>([]);
  const typingTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const setSelectedApp = useCallback((id: AppCardId | null) => {
    setSelectedAppState((prev) => (prev === id ? null : id));
  }, []);

  const clearFeedback = useCallback(() => {
    setLastError(null);
    setLastSummary(null);
  }, []);

  const stopRun = useCallback(() => {
    clearTimers();
    setIsRunning(false);
    setIsListening(false);
    setActivePhase(null);
    setActiveStepLabel('');
    setActiveStepIndex(-1);
    setOrbState('idle');
    setStatusText('Stopped');
    setCursor((prev) => ({ ...prev, visible: false, clicking: false, typing: false }));
    setAppStates((prev) => {
      const next = { ...prev };
      for (const card of APP_CARDS) {
        next[card.id] = {
          ...next[card.id],
          highlighted: false,
          isTyping: false,
          status: next[card.id].status === 'working' ? 'standby' : next[card.id].status,
        };
      }
      return next;
    });
  }, [clearTimers]);

  const cycleOrbState = useCallback(() => {
    clearTimers();
    setIsRunning(false);
    setActivePhase(null);
    setActiveStepLabel('');
    setActiveStepIndex(-1);
    setCursor((prev) => ({ ...prev, visible: false, clicking: false, typing: false }));

    setOrbState((current) => {
      const next = nextOrbState(current);
      setIsListening(next === 'listening');
      if (next === 'error') {
        setLastError('Simulated warning state. Ready to retry when you are.');
        setLastSummary(null);
        setStatusText('Needs attention');
      } else if (next === 'completed') {
        setLastSummary('All simulated checks completed.');
        setLastError(null);
        setStatusText('Completed');
      } else {
        setLastError(null);
        if (next === 'idle') {
          setStatusText('Ready');
          setLastSummary(null);
        } else if (next === 'listening') {
          setStatusText('Listening');
        } else if (next === 'thinking') {
          setStatusText('Thinking');
        } else if (next === 'planning') {
          setStatusText('Planning');
        } else if (next === 'executing') {
          setStatusText('Working');
        }
      }
      return next;
    });
  }, [clearTimers]);

  const setOrbStateDirect = useCallback(
    (next: OrbState) => {
      clearTimers();
      setIsRunning(false);
      setActivePhase(null);
      setActiveStepLabel('');
      setActiveStepIndex(-1);
      setCursor((prev) => ({ ...prev, visible: false, clicking: false, typing: false }));
      setOrbState(next);
      setIsListening(next === 'listening');
      if (next === 'error') {
        setLastError('Simulated warning state. Ready to retry when you are.');
        setLastSummary(null);
        setStatusText('Needs attention');
      } else if (next === 'completed') {
        setLastSummary('All simulated checks completed.');
        setLastError(null);
        setStatusText('Completed');
      } else {
        setLastError(null);
        setLastSummary(null);
        setStatusText(
          next === 'idle'
            ? 'Ready'
            : next === 'listening'
            ? 'Listening'
            : next === 'thinking'
            ? 'Thinking'
            : next === 'planning'
            ? 'Planning'
            : 'Working'
        );
      }
    },
    [clearTimers]
  );

  const toggleVoiceListening = useCallback(() => {
    if (isRunning) {
      stopRun();
      return;
    }
    setLastError(null);
    setIsListening((prev) => {
      const next = !prev;
      setOrbState(next ? 'listening' : 'idle');
      setStatusText(next ? 'Listening (simulated)' : 'Ready');
      return next;
    });
  }, [isRunning, stopRun]);

  const animateTyping = useCallback((appId: AppCardId, fullText: string) => {
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    let idx = 0;
    setAppStates((prev) => ({
      ...prev,
      [appId]: { ...prev[appId], typedText: '', isTyping: true },
    }));
    typingTimerRef.current = window.setInterval(() => {
      idx += 1;
      const slice = fullText.slice(0, idx);
      setAppStates((prev) => ({
        ...prev,
        [appId]: { ...prev[appId], typedText: slice, isTyping: idx < fullText.length },
      }));
      if (idx >= fullText.length && typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    }, 34);
  }, []);

  const runCommand = useCallback(
    (rawCommand: string) => {
      const trimmed = rawCommand.trim();
      if (!trimmed) {
        setLastError('Enter a command for SIRI to preview.');
        setOrbState('error');
        setStatusText('Needs input');
        return;
      }

      clearTimers();
      setIsListening(false);
      setLastError(null);
      setLastSummary(null);

      const plan = createAutomationPlan(trimmed, selectedApp);
      setActivePlan(plan);
      setIsRunning(true);
      setActiveStepIndex(0);
      setAppStates(createInitialAppStates());
      setCursor({
        visible: true,
        xPct: 50,
        yPct: 48,
        clicking: false,
        clickSeq: 0,
        label: 'Observing workspace',
        typing: false,
      });

      let elapsed = 0;

      plan.steps.forEach((step, idx) => {
        const timerId = window.setTimeout(() => {
          setActiveStepIndex(idx);
          setActivePhase(step.phase);
          setActiveStepLabel(step.label);

          const nextState =
            step.actionType === 'error' ? 'error' : mapPhaseToOrbState(step.phase);
          setOrbState(nextState);
          setStatusText(step.label);

          if (step.targetApp) {
            const targetCard = APP_CARD_MAP[step.targetApp];
            setSelectedAppState(step.targetApp);

            const dx = step.cursorOffset?.dx ?? 0;
            const dy = step.cursorOffset?.dy ?? 0;
            const nextX = Math.max(10, Math.min(90, targetCard.cursorAnchor.xPct + dx));
            const nextY = Math.max(18, Math.min(82, targetCard.cursorAnchor.yPct + dy));

            setCursor((prev) => ({
              visible: true,
              xPct: nextX,
              yPct: nextY,
              clicking: step.actionType === 'click',
              clickSeq: step.actionType === 'click' ? prev.clickSeq + 1 : prev.clickSeq,
              label:
                step.actionType === 'type'
                  ? `Typing: ${step.typedText ?? ''}`
                  : step.actionType === 'error'
                  ? 'Blocked'
                  : step.label,
              typing: step.actionType === 'type',
            }));

            setAppStates((prev) => {
              const updated = { ...prev };
              for (const card of APP_CARDS) {
                const isTarget = card.id === step.targetApp;
                updated[card.id] = {
                  ...updated[card.id],
                  highlighted: isTarget,
                  status: isTarget
                    ? step.actionType === 'error'
                      ? 'error'
                      : step.actionType === 'verify'
                      ? 'done'
                      : 'working'
                    : updated[card.id].status === 'working'
                    ? 'active'
                    : updated[card.id].status,
                  activity: isTarget ? step.detail : updated[card.id].activity,
                  lastClickAt:
                    isTarget && step.actionType === 'click'
                      ? Date.now()
                      : updated[card.id].lastClickAt,
                  progressPct: isTarget
                    ? Math.round(((idx + 1) / plan.steps.length) * 100)
                    : updated[card.id].progressPct,
                };
              }
              return updated;
            });

            if (step.actionType === 'type' && step.typedText) {
              animateTyping(step.targetApp, step.typedText);
            }
          } else {
            setCursor((prev) => ({
              ...prev,
              visible: true,
              xPct: 50,
              yPct: 47,
              clicking: false,
              typing: false,
              label: 'Scanning workspace',
            }));
          }

          if (step.actionType === 'click') {
            const releaseId = window.setTimeout(() => {
              setCursor((prev) => ({ ...prev, clicking: false }));
            }, 340);
            timersRef.current.push(releaseId);
          }
        }, elapsed);

        timersRef.current.push(timerId);
        elapsed += step.durationMs;
      });

      const finishTimer = window.setTimeout(() => {
        setIsRunning(false);
        setCursor((prev) => ({ ...prev, visible: false, clicking: false, typing: false }));

        if (plan.simulateError) {
          setOrbState('error');
          setStatusText('Needs attention');
          setLastError(
            plan.errorMessage ?? 'Simulated automation error occurred. Please retry.'
          );
          setActivePhase(null);
          setActiveStepLabel('');
        } else {
          setOrbState('completed');
          setStatusText('Completed');
          setLastSummary(plan.summary);
          setActivePhase('verifying');
          setActiveStepLabel('Verifying completion');
          setAppStates((prev) => {
            const updated = { ...prev };
            for (const targetId of plan.targetApps) {
              updated[targetId] = {
                ...updated[targetId],
                highlighted: false,
                isTyping: false,
                status: 'done',
                progressPct: 100,
              };
            }
            return updated;
          });
        }
      }, elapsed + 120);

      timersRef.current.push(finishTimer);
    },
    [animateTyping, clearTimers, selectedApp]
  );

  const progressPct = activePlan
    ? calculateStepProgressPct(activeStepIndex, activePlan.steps.length)
    : 0;

  return {
    orbState,
    statusText,
    activePhase,
    activeStepLabel,
    activePlan,
    activeStepIndex,
    progressPct,
    isRunning,
    isListening,
    selectedApp,
    lastError,
    lastSummary,
    appStates,
    cursor,
    cycleOrbState,
    setOrbStateDirect,
    setSelectedApp,
    toggleVoiceListening,
    runCommand,
    stopRun,
    clearFeedback,
  };
}
