import { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Minimize2, RotateCcw, X } from 'lucide-react';
import { APP_CARD_MAP, APP_CARDS, ORB_STATE_LABELS } from './data/apps';
import type { ViewMode } from './types/assistant';
import type { HistoryEntry } from './utils/historyStore';
import { useAssistantSimulation } from './hooks/useAssistantSimulation';
import { useLocalHistory } from './hooks/useLocalHistory';
import { AICloudEntity } from './components/AICloudEntity';
import { AutomationCursor } from './components/AutomationCursor';
import { ControlPill } from './components/ControlPill';
import { HistoryDrawer } from './components/HistoryDrawer';
import { FocusedAppPreview, MiniAppWindow } from './components/MiniAppWindow';
import { MiniHud } from './components/MiniHud';

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('expanded');
  const [previewApp, setPreviewApp] = useState<keyof typeof APP_CARD_MAP | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [restoredEntry, setRestoredEntry] = useState<HistoryEntry | null>(null);
  const lastSavedKeyRef = useRef<string | null>(null);
  const sim = useAssistantSimulation();
  const { entries: historyEntries, addEntry, deleteEntry, clearAll } = useLocalHistory();

  useEffect(() => {
    if (sim.isRunning) {
      lastSavedKeyRef.current = null;
      return;
    }
    if (!sim.lastSummary || !sim.activePlan) return;
    const saveKey = `${sim.activePlan.command}::${sim.lastSummary}`;
    if (lastSavedKeyRef.current === saveKey) return;
    lastSavedKeyRef.current = saveKey;
    const targetLabel =
      sim.activePlan.targetApps.length > 0
        ? APP_CARD_MAP[sim.activePlan.targetApps[0]].name
        : 'SIRI';
    addEntry({
      query: sim.activePlan.command,
      title: `${targetLabel} Task Completed`,
      body: sim.lastSummary,
      actions: sim.activePlan.steps.slice(0, 3).map((step) => step.label),
      appLabel: targetLabel,
      source: 'spatial',
    });
  }, [addEntry, sim.activePlan, sim.isRunning, sim.lastSummary]);

  const handleClearRestored = useCallback(() => {
    setRestoredEntry(null);
  }, []);

  const handleSelectHistoryEntry = useCallback(
    (entry: HistoryEntry) => {
      if (viewMode === 'hud') {
        setRestoredEntry(entry);
      } else {
        sim.runCommand(entry.query);
      }
    },
    [sim, viewMode]
  );

  const previewConfig = previewApp ? APP_CARD_MAP[previewApp] : null;
  const displayStatus = sim.statusText || ORB_STATE_LABELS[sim.orbState];

  const handleWindowClick = (id: keyof typeof APP_CARD_MAP) => {
    if (sim.isRunning) {
      sim.setSelectedApp(id);
      return;
    }
    setPreviewApp((prev) => (prev === id ? null : id));
  };

  // Keep status whisper minimal: only show while actively listening, running, completed, or error
  const activeHint =
    sim.isRunning && sim.activeStepLabel
      ? sim.activeStepLabel
      : sim.isListening
      ? 'Listening… (simulated)'
      : sim.orbState === 'thinking'
      ? 'Thinking…'
      : sim.orbState === 'planning'
      ? 'Planning…'
      : sim.lastError
      ? null
      : sim.lastSummary
      ? sim.lastSummary
      : null;

  if (viewMode === 'hud') {
    return (
      <>
        <MiniHud
          orbState={sim.orbState}
          statusText={displayStatus}
          isRunning={sim.isRunning}
          isListening={sim.isListening}
          onCycleState={sim.cycleOrbState}
          onSetState={sim.setOrbStateDirect}
          onToggleVoice={sim.toggleVoiceListening}
          onStop={sim.stopRun}
          onExpand={() => setViewMode('expanded')}
          historyCount={historyEntries.length}
          onOpenHistory={() => setHistoryOpen(true)}
          onSaveHistory={addEntry}
          restoredEntry={restoredEntry}
          onClearRestoredEntry={handleClearRestored}
        />
        <HistoryDrawer
          open={historyOpen}
          entries={historyEntries}
          onClose={() => setHistoryOpen(false)}
          onSelectEntry={handleSelectHistoryEntry}
          onDeleteEntry={deleteEntry}
          onClearAll={clearAll}
        />
      </>
    );
  }

  return (
    <div
      data-testid="expanded-view"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-black text-white"
    >
      {/* Pure minimal black header matching the December 16 18:06 reference */}
      <header className="relative z-30 flex items-center justify-between gap-4 px-6 pt-5 sm:px-8 sm:pt-6">
        <span className="text-[13px] font-medium tracking-[0.14em] text-white/75 whitespace-nowrap shrink-0">
          SIRI
        </span>

        <h1 className="hidden text-center text-[15px] font-normal tracking-[0.005em] text-white/88 md:block [text-wrap:balance]">
          Use your computer at the speed of thought.
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label="Open local history"
            className="flex h-8 items-center gap-1.5 rounded-full bg-white/[0.06] px-3 text-[11px] font-medium text-white/80 ring-1 ring-white/[0.12] transition-colors hover:bg-white/[0.12] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <Clock className="h-3 w-3 text-sky-300" aria-hidden="true" />
            <span>History</span>
            {historyEntries.length > 0 && (
              <span className="text-[10px] text-white/50 tabular-nums">
                {historyEntries.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setViewMode('hud')}
            aria-label="Switch to floating assistant mode"
            className="flex h-8 items-center gap-1.5 rounded-full bg-white/[0.06] px-3 text-[11px] font-medium text-white/80 ring-1 ring-white/[0.14] transition-colors hover:bg-white/[0.12] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <Minimize2 className="h-3 w-3 text-sky-300" aria-hidden="true" />
            <span>Assistant mode</span>
          </button>
        </div>
      </header>

      {/* Main spatial composition: pure black canvas, soft blue cloud center, 6 compact floating app windows */}
      <main className="relative z-20 mx-auto flex w-full max-w-[1260px] flex-1 flex-col items-center justify-center px-4 py-2 md:py-0">
        <p className="mb-3 text-center text-sm font-normal text-white/85 md:hidden [text-wrap:balance]">
          Use your computer at the speed of thought.
        </p>

        {/* Desktop spatial constellation (closely matches Dec 16 18:06 reference) */}
        <div className="relative hidden h-[560px] w-full items-center justify-center md:flex lg:h-[610px]">
          {/* Six compact floating miniature desktop windows arranged organically around the cloud */}
          {APP_CARDS.map((card) => (
            <MiniAppWindow
              key={card.id}
              config={card}
              live={sim.appStates[card.id]}
              selected={previewApp === card.id || sim.selectedApp === card.id}
              hasSelection={previewApp !== null && !sim.isRunning}
              isAutomationActive={sim.isRunning}
              onSelect={handleWindowClick}
              layout="spatial"
            />
          ))}

          {/* Central soft cloud-shaped luminous cyan/blue AI entity */}
          <div className="relative z-20 flex items-center justify-center">
            <AICloudEntity
              state={sim.orbState}
              size="lg"
              onClick={sim.cycleOrbState}
              ariaLabel={`SIRI cloud entity. State: ${displayStatus}. Click to change state.`}
            />
          </div>

          {/* Oversized sleek simulated AI cursor moving between miniature windows */}
          <AutomationCursor cursor={sim.cursor} />
        </div>

        {/* Mobile / narrow viewport fallback */}
        <div className="flex w-full flex-col items-center gap-6 md:hidden">
          <AICloudEntity
            state={sim.orbState}
            size="lg"
            onClick={sim.cycleOrbState}
            ariaLabel={`SIRI cloud entity. State: ${displayStatus}. Click to change state.`}
          />
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {APP_CARDS.map((card) => (
              <MiniAppWindow
                key={card.id}
                config={card}
                live={sim.appStates[card.id]}
                selected={previewApp === card.id || sim.selectedApp === card.id}
                hasSelection={previewApp !== null && !sim.isRunning}
                isAutomationActive={sim.isRunning}
                onSelect={handleWindowClick}
                layout="grid"
              />
            ))}
          </div>
        </div>
      </main>

      {/* Bottom center: single minimal "Control computer" pill */}
      <footer className="relative z-40 flex flex-col items-center pb-6 pt-2 sm:pb-8">
        {sim.lastError && (
          <div
            role="alert"
            data-testid="assistant-feedback"
            className="animate-panel-in mb-3 flex max-w-[440px] items-center gap-3 rounded-full bg-[#1a1114]/95 px-4 py-2 text-xs text-rose-200 ring-1 ring-rose-400/30"
          >
            <span className="truncate">{sim.lastError}</span>
            {sim.activePlan && (
              <button
                type="button"
                onClick={() => sim.runCommand(sim.activePlan!.command)}
                className="flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white hover:bg-white/20 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
            <button
              type="button"
              onClick={sim.clearFeedback}
              aria-label="Dismiss message"
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <ControlPill
          isRunning={sim.isRunning}
          isListening={sim.isListening}
          statusHint={activeHint}
          onSubmit={sim.runCommand}
          onToggleVoice={sim.toggleVoiceListening}
          onStop={sim.stopRun}
        />

        <p className="mt-2.5 text-center text-[10.5px] text-white/30">
          Simulated desktop preview
        </p>
      </footer>

      {/* Enlarged focused window preview when a user explicitly clicks a floating window */}
      {previewConfig && !sim.isRunning && (
        <FocusedAppPreview
          config={previewConfig}
          live={sim.appStates[previewConfig.id]}
          onClose={() => setPreviewApp(null)}
          onRunSample={(cmd) => {
            setPreviewApp(null);
            sim.runCommand(cmd);
          }}
        />
      )}

      <HistoryDrawer
        open={historyOpen}
        entries={historyEntries}
        onClose={() => setHistoryOpen(false)}
        onSelectEntry={handleSelectHistoryEntry}
        onDeleteEntry={deleteEntry}
        onClearAll={clearAll}
      />
    </div>
  );
}

export default App;
