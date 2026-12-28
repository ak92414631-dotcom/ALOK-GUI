import { useCallback, useEffect, useState } from 'react';
import {
  clearLocalHistory,
  HISTORY_STORAGE_KEY,
  loadLocalHistory,
  parseHistory,
  prependHistoryEntry,
  removeHistoryEntry,
  saveLocalHistory,
  type HistoryEntry,
} from '../utils/historyStore';

/**
 * Manages device-local chat & task history stored in browser localStorage.
 * Syncs automatically across tabs via the window `storage` event.
 */
export function useLocalHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>(() => loadLocalHistory());

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === HISTORY_STORAGE_KEY) {
        setEntries(parseHistory(event.newValue));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addEntry = useCallback(
    (input: Omit<HistoryEntry, 'id' | 'createdAt'>) => {
      setEntries((prev) => {
        const next = prependHistoryEntry(prev, input);
        saveLocalHistory(next);
        return next;
      });
    },
    []
  );

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => {
      const next = removeHistoryEntry(prev, id);
      saveLocalHistory(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    clearLocalHistory();
    setEntries([]);
  }, []);

  return {
    entries,
    addEntry,
    deleteEntry,
    clearAll,
  };
}
