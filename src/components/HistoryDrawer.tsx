import { useEffect, useState } from 'react';
import { Clock, Trash2, X } from 'lucide-react';
import { formatRelativeTime, type HistoryEntry } from '../utils/historyStore';

interface HistoryDrawerProps {
  open: boolean;
  entries: HistoryEntry[];
  onClose: () => void;
  onSelectEntry?: (entry: HistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

/**
 * Sleek floating obsidian drawer for device-local task & chat history.
 * Supports inspecting entries, deleting single items, and two-step Clear all
 * without using native browser dialogs.
 */
export function HistoryDrawer({
  open,
  entries,
  onClose,
  onSelectEntry,
  onDeleteEntry,
  onClearAll,
}: HistoryDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmClear(false);
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClearAll();
    setConfirmClear(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Local task and chat history"
      data-testid="history-drawer"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="animate-panel-in relative flex h-full w-full max-w-[380px] flex-col border-l border-white/[0.1] bg-[#0b0e14]/96 text-white shadow-[-24px_0_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
        {/* Subtle top reflection hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-white/95">
                History
              </h2>
              {entries.length > 0 && (
                <span className="text-[11px] font-medium text-white/40 tabular-nums">
                  {entries.length}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-white/45">
              Saved locally on this device
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={handleClearClick}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  confirmClear
                    ? 'bg-rose-500/22 text-rose-200 ring-1 ring-rose-400/40 hover:bg-rose-500/32'
                    : 'text-white/55 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {confirmClear ? 'Confirm clear' : 'Clear all'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close history"
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/[0.1] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Entries list */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {entries.length === 0 ? (
            <div
              data-testid="history-empty"
              className="flex h-full min-h-[240px] flex-col items-center justify-center px-6 text-center"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] ring-1 ring-white/[0.09]">
                <Clock className="h-4 w-4 text-white/40" aria-hidden="true" />
              </div>
              <p className="text-[13px] font-medium text-white/75">
                No saved tasks yet
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-white/40">
                Your questions and simulated tasks stay right here on this computer until you delete them.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  data-testid="history-item"
                  className="group relative rounded-2xl bg-white/[0.03] p-3.5 ring-1 ring-white/[0.08] transition-colors hover:bg-white/[0.06] hover:ring-white/[0.15]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectEntry) {
                          onSelectEntry(entry);
                          onClose();
                        }
                      }}
                      className={`min-w-0 flex-1 text-left focus:outline-none ${
                        onSelectEntry ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <p className="truncate text-[11px] font-medium text-white/45">
                        {entry.query}
                      </p>
                      <p className="mt-1 text-[13px] font-semibold text-white/92">
                        {entry.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-[1.5] text-white/62">
                        {entry.body}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Delete '${entry.query}'`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/35 transition-colors hover:bg-rose-500/18 hover:text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[10.5px] text-white/38">
                    <span>
                      {entry.appLabel} · {entry.source === 'assistant' ? 'Assistant' : 'Full view'}
                    </span>
                    <span className="tabular-nums">
                      {formatRelativeTime(entry.createdAt)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quiet footer note */}
        <div className="border-t border-white/[0.07] px-5 py-3 text-[10.5px] text-white/38">
          Stored only in this browser&apos;s local storage. Deleting removes it permanently.
        </div>
      </aside>
    </div>
  );
}
