import type {
  AppCardId,
  AutomationActionStep,
  AutomationPhase,
  AutomationPlan,
  OrbState,
} from '../types/assistant';

export const ORB_STATE_SEQUENCE: OrbState[] = [
  'idle',
  'listening',
  'thinking',
  'planning',
  'executing',
  'completed',
  'error',
];

export const AUTOMATION_PHASES: Array<{
  id: AutomationPhase;
  label: string;
  shortLabel: string;
}> = [
  { id: 'observing', label: 'Observing screen', shortLabel: 'Observe' },
  { id: 'understanding', label: 'Understanding task', shortLabel: 'Understand' },
  { id: 'planning', label: 'Planning steps', shortLabel: 'Plan' },
  { id: 'executing', label: 'Running actions', shortLabel: 'Run' },
  { id: 'verifying', label: 'Verifying result', shortLabel: 'Verify' },
];

export function nextOrbState(current: OrbState): OrbState {
  const index = ORB_STATE_SEQUENCE.indexOf(current);
  if (index === -1) return 'idle';
  return ORB_STATE_SEQUENCE[(index + 1) % ORB_STATE_SEQUENCE.length];
}

export function getPhaseIndex(phase: AutomationPhase | null): number {
  if (!phase) return -1;
  return AUTOMATION_PHASES.findIndex((item) => item.id === phase);
}

export function shouldSimulateError(command: string): boolean {
  const lower = command.trim().toLowerCase();
  return (
    lower.includes('error') ||
    lower.includes('fail') ||
    lower.includes('crash') ||
    lower.includes('permission')
  );
}

export function detectTargetApps(command: string, fallbackApp?: AppCardId | null): AppCardId[] {
  const lower = command.toLowerCase();
  const matched: AppCardId[] = [];

  const rules: Array<{ id: AppCardId; keywords: string[] }> = [
    {
      id: 'chrome',
      keywords: ['chrome', 'browser', 'web', 'research', 'search', 'tab', 'url', 'google', 'site'],
    },
    {
      id: 'capcut',
      keywords: ['capcut', 'video', 'edit', 'reel', 'trim', 'clip', 'timeline', 'export', 'render'],
    },
    {
      id: 'explorer',
      keywords: ['file', 'explorer', 'folder', 'download', 'organize', 'sort', 'move', 'rename', 'disk'],
    },
    {
      id: 'vscode',
      keywords: ['code', 'vs code', 'vscode', 'shader', 'refactor', 'typescript', 'debug', 'build', 'dev'],
    },
    {
      id: 'media',
      keywords: ['media', 'player', 'music', 'audio', 'song', 'track', 'playlist', 'sound', 'mix', 'play'],
    },
    {
      id: 'settings',
      keywords: ['setting', 'windows', 'display', 'brightness', 'system', 'volume', 'bluetooth', 'wifi'],
    },
  ];

  for (const rule of rules) {
    if (
      rule.keywords.some((keyword) =>
        new RegExp(`\\b${keyword.replace(/\s+/g, '\\s+')}\\b`, 'i').test(lower)
      )
    ) {
      matched.push(rule.id);
    }
  }

  if (matched.length === 0) {
    matched.push(fallbackApp ?? 'chrome');
  }

  return matched.slice(0, 3);
}

function buildTypingSnippet(command: string, app: AppCardId): string {
  const trimmed = command.trim();
  if (app === 'chrome') {
    const query = trimmed
      .replace(/^open\s+chrome\s+(and\s+)?/i, '')
      .replace(/^research\s+/i, '')
      .replace(/\.$/, '');
    return query.length > 0 ? query.slice(0, 30) : 'AI video tools';
  }
  if (app === 'vscode') return 'cloudGlow: 0.92';
  if (app === 'capcut') return '4K · 60fps';
  if (app === 'explorer') return 'Launch_Assets';
  if (app === 'media') return 'Ambient_Intro.wav';
  return 'Permission check';
}

const APP_DISPLAY_NAMES: Record<AppCardId, string> = {
  chrome: 'Chrome',
  capcut: 'CapCut',
  explorer: 'File Explorer',
  vscode: 'VS Code',
  settings: 'Windows Settings',
  media: 'Media Player',
};

export function createAutomationPlan(
  rawCommand: string,
  selectedApp: AppCardId | null = null
): AutomationPlan {
  const command = rawCommand.trim();
  if (!command) {
    throw new Error('Command cannot be empty.');
  }

  const simulateError = shouldSimulateError(command);
  const targetApps = detectTargetApps(command, selectedApp);
  const primaryApp = targetApps[0];
  const secondaryApp = targetApps[1] ?? null;

  const steps: AutomationActionStep[] = [
    {
      id: 'step-observe',
      phase: 'observing',
      label: 'Observing screen',
      detail: 'Looking across open desktop windows',
      targetApp: null,
      actionType: 'observe',
      durationMs: 900,
    },
    {
      id: 'step-understand',
      phase: 'understanding',
      label: 'Understanding task',
      detail: `Focusing on ${APP_DISPLAY_NAMES[primaryApp]}${
        secondaryApp ? ` and ${APP_DISPLAY_NAMES[secondaryApp]}` : ''
      }`,
      targetApp: primaryApp,
      actionType: 'think',
      durationMs: 950,
    },
    {
      id: 'step-plan',
      phase: 'planning',
      label: 'Planning steps',
      detail: `Preparing ${simulateError ? 3 : secondaryApp ? 5 : 4} simulated steps`,
      targetApp: primaryApp,
      actionType: 'plan',
      durationMs: 950,
    },
    {
      id: 'step-focus-primary',
      phase: 'executing',
      label: `Opening ${APP_DISPLAY_NAMES[primaryApp]}`,
      detail: `Moving cursor to ${APP_DISPLAY_NAMES[primaryApp]}`,
      targetApp: primaryApp,
      actionType: 'click',
      cursorOffset: { dx: -1, dy: -2 },
      durationMs: 1100,
    },
  ];

  if (simulateError) {
    steps.push({
      id: 'step-error',
      phase: 'executing',
      label: 'Permission needed',
      detail: `Simulated access block in ${APP_DISPLAY_NAMES[primaryApp]}`,
      targetApp: primaryApp,
      actionType: 'error',
      cursorOffset: { dx: 2, dy: 1 },
      durationMs: 1100,
    });

    return {
      id: `plan-${Date.now()}`,
      command,
      summary: `Simulated error in ${APP_DISPLAY_NAMES[primaryApp]}`,
      targetApps,
      steps,
      simulateError: true,
      errorMessage: `Simulated permission denied while controlling ${APP_DISPLAY_NAMES[primaryApp]}.`,
    };
  }

  steps.push({
    id: 'step-type-primary',
    phase: 'executing',
    label: `Working in ${APP_DISPLAY_NAMES[primaryApp]}`,
    detail: buildTypingSnippet(command, primaryApp),
    targetApp: primaryApp,
    actionType: 'type',
    typedText: buildTypingSnippet(command, primaryApp),
    cursorOffset: { dx: 2, dy: -1 },
    durationMs: 1400,
  });

  if (secondaryApp) {
    steps.push({
      id: 'step-secondary',
      phase: 'executing',
      label: `Updating ${APP_DISPLAY_NAMES[secondaryApp]}`,
      detail: `Handing off to ${APP_DISPLAY_NAMES[secondaryApp]}`,
      targetApp: secondaryApp,
      actionType: 'click',
      cursorOffset: { dx: 0, dy: 1 },
      durationMs: 1150,
    });
  }

  steps.push({
    id: 'step-verify',
    phase: 'verifying',
    label: 'Verifying result',
    detail: `Confirmed inside ${APP_DISPLAY_NAMES[secondaryApp ?? primaryApp]}`,
    targetApp: secondaryApp ?? primaryApp,
    actionType: 'verify',
    durationMs: 900,
  });

  return {
    id: `plan-${Date.now()}`,
    command,
    summary: `Done across ${targetApps.map((id) => APP_DISPLAY_NAMES[id]).join(' → ')}`,
    targetApps,
    steps,
    simulateError: false,
  };
}

export function mapPhaseToOrbState(phase: AutomationPhase): OrbState {
  switch (phase) {
    case 'observing':
      return 'listening';
    case 'understanding':
      return 'thinking';
    case 'planning':
      return 'planning';
    case 'executing':
      return 'executing';
    case 'verifying':
      return 'executing';
  }
}

export function calculateStepProgressPct(stepIndex: number, totalSteps: number): number {
  if (totalSteps <= 0 || stepIndex < 0) return 0;
  return Math.min(100, Math.round(((stepIndex + 1) / totalSteps) * 100));
}
