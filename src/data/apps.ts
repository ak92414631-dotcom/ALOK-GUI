import type { AppCardConfig, AppCardId } from '../types/assistant';

/**
 * Six compact miniature desktop windows arranged organically around the central
 * cloud-shaped AI entity, echoing the December 16 18:06 reference composition.
 */
export const APP_CARDS: AppCardConfig[] = [
  {
    id: 'chrome',
    name: 'Chrome',
    windowTitle: 'Chrome — Web',
    subtitle: 'Web Research',
    defaultActivity: 'Research tabs ready',
    accentHex: '#60a5fa',
    widthPx: 178,
    position: { xPct: -24, yPct: -26 },
    activeOffset: { dx: 2, dy: 2 },
    cursorAnchor: { xPct: 26, yPct: 26 },
    depthScale: 0.94,
    tiltDeg: -2.2,
    floatDelaySec: 0,
    floatDurationSec: 8.2,
    zBase: 18,
  },
  {
    id: 'settings',
    name: 'Windows Settings',
    windowTitle: 'Settings — System',
    subtitle: 'System Control',
    defaultActivity: 'Display · Balanced',
    accentHex: '#a78bfa',
    widthPx: 168,
    position: { xPct: 12, yPct: -31 },
    activeOffset: { dx: -1.5, dy: 3 },
    cursorAnchor: { xPct: 62, yPct: 20 },
    depthScale: 0.88,
    tiltDeg: 1.8,
    floatDelaySec: 1.1,
    floatDurationSec: 9.0,
    zBase: 16,
  },
  {
    id: 'explorer',
    name: 'File Explorer',
    windowTitle: 'Explorer — Workspace',
    subtitle: 'File Management',
    defaultActivity: '18 project items',
    accentHex: '#f59e0b',
    widthPx: 190,
    position: { xPct: -30, yPct: 6 },
    activeOffset: { dx: 3, dy: -1 },
    cursorAnchor: { xPct: 20, yPct: 56 },
    depthScale: 1.0,
    tiltDeg: 1.4,
    floatDelaySec: 0.6,
    floatDurationSec: 7.8,
    zBase: 22,
  },
  {
    id: 'vscode',
    name: 'VS Code',
    windowTitle: 'VS Code — cloud.tsx',
    subtitle: 'Development',
    defaultActivity: 'main branch · saved',
    accentHex: '#38bdf8',
    widthPx: 186,
    position: { xPct: -19, yPct: 30 },
    activeOffset: { dx: 2, dy: -2 },
    cursorAnchor: { xPct: 31, yPct: 79 },
    depthScale: 0.96,
    tiltDeg: -1.3,
    floatDelaySec: 1.8,
    floatDurationSec: 8.5,
    zBase: 21,
  },
  {
    id: 'media',
    name: 'Media Player',
    windowTitle: 'Media — Audio Mix',
    subtitle: 'Audio & Playback',
    defaultActivity: 'Ambient_Intro.wav',
    accentHex: '#34d399',
    widthPx: 212,
    position: { xPct: 28, yPct: -8 },
    activeOffset: { dx: -3, dy: 2 },
    cursorAnchor: { xPct: 78, yPct: 43 },
    depthScale: 1.04,
    tiltDeg: -1.8,
    floatDelaySec: 2.4,
    floatDurationSec: 7.4,
    zBase: 23,
  },
  {
    id: 'capcut',
    name: 'CapCut',
    windowTitle: 'CapCut — Reel.mp4',
    subtitle: 'Video Editing',
    defaultActivity: 'Timeline · 00:42',
    accentHex: '#c084fc',
    widthPx: 220,
    position: { xPct: 16, yPct: 25 },
    activeOffset: { dx: -2, dy: -3 },
    cursorAnchor: { xPct: 66, yPct: 75 },
    depthScale: 1.05,
    tiltDeg: 1.1,
    floatDelaySec: 1.4,
    floatDurationSec: 8.0,
    zBase: 24,
  },
];

export const APP_CARD_MAP: Record<AppCardId, AppCardConfig> = APP_CARDS.reduce(
  (acc, card) => {
    acc[card.id] = card;
    return acc;
  },
  {} as Record<AppCardId, AppCardConfig>
);

export const QUICK_COMMANDS: Array<{
  label: string;
  command: string;
  kind?: 'error';
}> = [
  {
    label: 'Research AI video tools',
    command: 'Open Chrome and research AI video generation tools.',
  },
  {
    label: 'Trim launch reel in CapCut',
    command: 'Trim intro in CapCut and mix audio in Media Player.',
  },
  {
    label: 'Organize workspace files',
    command: 'Sort clips inside File Explorer and open VS Code.',
  },
  {
    label: 'Play studio audio',
    command: 'Open Media Player and lower volume in Windows Settings.',
  },
  {
    label: 'Simulate error state',
    command: 'Open Settings and simulate a permission error.',
    kind: 'error',
  },
];

export const ORB_STATE_LABELS: Record<string, string> = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  planning: 'Planning',
  executing: 'Working',
  completed: 'Done',
  error: 'Needs attention',
};
