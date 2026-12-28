export type OrbState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'planning'
  | 'executing'
  | 'completed'
  | 'error';

export type AutomationPhase =
  | 'observing'
  | 'understanding'
  | 'planning'
  | 'executing'
  | 'verifying';

export type AppCardId =
  | 'explorer'
  | 'chrome'
  | 'capcut'
  | 'vscode'
  | 'settings'
  | 'media';

export type ViewMode = 'expanded' | 'hud';

export interface AppCardConfig {
  id: AppCardId;
  name: string;
  windowTitle: string;
  subtitle: string;
  defaultActivity: string;
  accentHex: string;
  /** Width in pixels at desktop scale for varied natural silhouette */
  widthPx: number;
  /** Spatial position offset relative to stage center (%) */
  position: {
    xPct: number;
    yPct: number;
  };
  /** Target offset closer to center during active rearrange */
  activeOffset: {
    dx: number;
    dy: number;
  };
  /** Cursor anchor in stage coordinates (%) */
  cursorAnchor: {
    xPct: number;
    yPct: number;
  };
  /** Subtle depth scale */
  depthScale: number;
  /** Subtle 3D tilt angle */
  tiltDeg: number;
  /** Organic spatial float motion timing */
  floatDelaySec: number;
  floatDurationSec: number;
  /** Layer z-index when idle (allows soft kissing overlap with cloud glow) */
  zBase: number;
}

export interface AutomationActionStep {
  id: string;
  phase: AutomationPhase;
  label: string;
  detail: string;
  targetApp: AppCardId | null;
  actionType: 'observe' | 'think' | 'plan' | 'move' | 'click' | 'type' | 'verify' | 'error';
  typedText?: string;
  durationMs: number;
  cursorOffset?: { dx: number; dy: number };
}

export interface AutomationPlan {
  id: string;
  command: string;
  summary: string;
  targetApps: AppCardId[];
  steps: AutomationActionStep[];
  simulateError: boolean;
  errorMessage?: string;
}

/**
 * Contract designed to mirror future Tauri v2 / Rust backend events.
 */
export type AssistantEvent =
  | { type: 'state_change'; state: OrbState; statusText?: string }
  | { type: 'plan_ready'; plan: AutomationPlan }
  | { type: 'step_started'; stepIndex: number; step: AutomationActionStep }
  | { type: 'step_completed'; stepIndex: number }
  | { type: 'completed'; summary: string }
  | { type: 'error'; message: string };

export interface AppLiveState {
  activity: string;
  status: 'standby' | 'active' | 'working' | 'done' | 'error';
  highlighted: boolean;
  typedText: string;
  isTyping: boolean;
  lastClickAt: number | null;
  progressPct: number;
}

export interface CursorState {
  visible: boolean;
  xPct: number;
  yPct: number;
  clicking: boolean;
  clickSeq: number;
  label: string;
  typing: boolean;
}
