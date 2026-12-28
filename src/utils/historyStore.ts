export interface HistoryEntry {
  id: string;
  query: string;
  title: string;
  body: string;
  actions: string[];
  appLabel: string;
  source: 'assistant' | 'spatial';
  createdAt: number;
}

export const HISTORY_STORAGE_KEY = 'siri_local_history_v1';
export const MAX_HISTORY_ITEMS = 100;

function isValidEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.query === 'string' &&
    typeof item.title === 'string' &&
    typeof item.body === 'string' &&
    Array.isArray(item.actions) &&
    item.actions.every((step) => typeof step === 'string') &&
    typeof item.appLabel === 'string' &&
    (item.source === 'assistant' || item.source === 'spatial') &&
    typeof item.createdAt === 'number' &&
    Number.isFinite(item.createdAt)
  );
}

/**
 * Safely parses stored JSON history, filtering out any corrupted records.
 */
export function parseHistory(raw: string | null): HistoryEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidEntry).slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

export function serializeHistory(entries: HistoryEntry[]): string {
  return JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS));
}

export function prependHistoryEntry(
  entries: HistoryEntry[],
  input: Omit<HistoryEntry, 'id' | 'createdAt'>,
  now: number = Date.now(),
  customId?: string
): HistoryEntry[] {
  const cleanQuery = input.query.trim();
  if (!cleanQuery) return entries;

  const entry: HistoryEntry = {
    ...input,
    query: cleanQuery,
    id: customId ?? `h-${now}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
  };

  return [entry, ...entries].slice(0, MAX_HISTORY_ITEMS);
}

export function removeHistoryEntry(
  entries: HistoryEntry[],
  id: string
): HistoryEntry[] {
  return entries.filter((entry) => entry.id !== id);
}

export function formatRelativeTime(
  timestamp: number,
  now: number = Date.now()
): string {
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function loadLocalHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseHistory(window.localStorage.getItem(HISTORY_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveLocalHistory(entries: HistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, serializeHistory(entries));
  } catch {
    // Ignore quota or restricted storage errors gracefully
  }
}

export function clearLocalHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore restricted storage errors gracefully
  }
}
