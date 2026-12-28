export interface DemoAnswer {
  id: string;
  query: string;
  title: string;
  body: string;
  actions: string[];
  appLabel: string;
}

export interface DemoQuickPrompt {
  id: string;
  label: string;
  prompt: string;
}

export const DEMO_QUICK_PROMPTS: DemoQuickPrompt[] = [
  {
    id: 'ai-video',
    label: 'Research AI video tools',
    prompt: 'Open Chrome and research AI video generation tools.',
  },
  {
    id: 'workspace',
    label: 'Organize my workspace',
    prompt: 'Summarize and organize my project files in File Explorer.',
  },
  {
    id: 'focus',
    label: 'Check Focus & audio',
    prompt: 'Turn on Focus mode and check my display and audio settings.',
  },
];

function createResponseId(query: string): string {
  return `${query.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) || 'demo'}-${Date.now()}`;
}

/**
 * Splits text into displayable tokens while keeping punctuation attached
 * so word-by-word streaming reads naturally.
 */
export function splitAnswerWords(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  return cleaned.split(/\s+/);
}

/**
 * Deterministic Skydive-style demo answer generator.
 * Pure frontend preview — returns a concise headline, short answer,
 * and 2-3 calm inline action receipts with zero backend or API calls.
 */
export function buildDemoAnswer(rawQuery: string): DemoAnswer {
  const query = rawQuery.trim();
  if (!query) {
    throw new Error('Query cannot be empty');
  }

  const lower = query.toLowerCase();

  if (/\b(error|fail|permission|denied)\b/.test(lower)) {
    return {
      id: createResponseId(query),
      query,
      title: 'Permission Check Blocked',
      body: 'This preview stopped before changing system settings because elevated access is disabled in demo mode. You can retry with a standard workspace request.',
      actions: ['Checked access scope', 'Paused before applying change'],
      appLabel: 'Windows Settings',
    };
  }

  if (/\b(chrome|web|browser|research|search|ai video|tool|tools)\b/.test(lower)) {
    return {
      id: createResponseId(query),
      query,
      title: 'AI Video Tools Compared',
      body: 'Pulled a quick side-by-side overview of top AI video generators focusing on motion consistency, export quality, and timeline editing workflows. Runway, Veo, and Sora stood out for cinematic shots.',
      actions: ['Opened Chrome preview tab', 'Shortlisted 5 video generators', 'Ready to send notes to CapCut'],
      appLabel: 'Chrome',
    };
  }

  if (/\b(capcut|video|edit|reel|clip|render|timeline|export)\b/.test(lower)) {
    return {
      id: createResponseId(query),
      query,
      title: 'Launch Reel Prepared',
      body: 'Trimmed idle lead-in frames on Launch Reel, aligned the intro transition to the beat markers, and queued a crisp 1080p draft preview.',
      actions: ['Located Launch_Reel.mp4', 'Aligned 3 cut markers', 'Preview export ready'],
      appLabel: 'CapCut',
    };
  }

  if (/\b(file|explorer|folder|workspace|organize|download|summary|summarize|notes)\b/.test(lower)) {
    return {
      id: createResponseId(query),
      query,
      title: 'Workspace Summary Ready',
      body: 'Your Project Workspace holds 3 active folders — Launch Clips, Raw Audio, and Final Exports. Grouping duplicate drafts would free up space and keep the latest cut at the top.',
      actions: ['Scanned Project Workspace', 'Grouped 12 draft assets', 'Left original files untouched'],
      appLabel: 'File Explorer',
    };
  }

  if (/\b(code|vscode|vs code|dev|debug|refactor|bug|typescript|react|script)\b/.test(lower)) {
    return {
      id: createResponseId(query),
      query,
      title: 'Code Review Snapshot',
      body: 'Checked cloud.tsx for animation timing and state safety. All compositor transitions are clean with zero blocking render loops detected in the demo snapshot.',
      actions: ['Reviewed cloud.tsx', 'Verified animation timings', '0 issues flagged'],
      appLabel: 'VS Code',
    };
  }

  if (/\b(music|media|audio|song|track|sound|volume|play|playlist)\b/.test(lower)) {
    return {
      id: createResponseId(query),
      query,
      title: 'Audio Mix Balanced',
      body: 'Queued Ambient_Intro.wav at a calm background level so voice cues remain clear while you work. Peak loudness is sitting comfortably below clipping.',
      actions: ['Checked Media Player queue', 'Normalized preview level'],
      appLabel: 'Media Player',
    };
  }

  if (/\b(setting|settings|focus|display|brightness|wifi|wi-fi|battery|system|dark)\b/.test(lower)) {
    return {
      id: createResponseId(query),
      query,
      title: 'Focus & Display Checked',
      body: 'Display brightness, balanced audio output, and quiet Focus notifications look good in this simulated snapshot. No system preferences were actually modified.',
      actions: ['Inspected Display & Sound', 'Prepared Focus mode preview'],
      appLabel: 'Windows Settings',
    };
  }

  if (/^(hi|hello|hey|namaste|hlo|yo)\b/.test(lower)) {
    return {
      id: createResponseId(query),
      query,
      title: 'Ready When You Are',
      body: 'Hey — I am running in Skydive-style demo mode. Ask me to research tools, organize your workspace, check audio settings, or pick a quick prompt from Type.',
      actions: ['Assistant preview active'],
      appLabel: 'SIRI',
    };
  }

  const clipped = query.length > 52 ? `${query.slice(0, 49)}…` : query;
  return {
    id: createResponseId(query),
    query,
    title: 'Demo Answer Ready',
    body: `Got it — "${clipped}". In this preview I summarize how SIRI would handle it in one crisp step without cluttering your screen or touching your real computer.`,
    actions: ['Parsed request intent', 'Prepared concise demo reply'],
    appLabel: 'SIRI',
  };
}
