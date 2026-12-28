import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTOMATION_PHASES,
  calculateStepProgressPct,
  createAutomationPlan,
  detectTargetApps,
  getPhaseIndex,
  mapPhaseToOrbState,
  nextOrbState,
  shouldSimulateError,
} from './assistantEngine';

test('nextOrbState cycles through all 7 states cleanly', () => {
  assert.equal(nextOrbState('idle'), 'listening');
  assert.equal(nextOrbState('listening'), 'thinking');
  assert.equal(nextOrbState('thinking'), 'planning');
  assert.equal(nextOrbState('planning'), 'executing');
  assert.equal(nextOrbState('executing'), 'completed');
  assert.equal(nextOrbState('completed'), 'error');
  assert.equal(nextOrbState('error'), 'idle');
});

test('detectTargetApps matches all 6 floating desktop windows', () => {
  assert.deepEqual(
    detectTargetApps('Open Chrome and research AI video generation tools.'),
    ['chrome', 'capcut']
  );
  assert.deepEqual(detectTargetApps('Trim clip in CapCut'), ['capcut']);
  assert.deepEqual(detectTargetApps('Refactor code inside VS Code'), ['vscode']);
  assert.deepEqual(detectTargetApps('Organize downloads in File Explorer'), ['explorer']);
  assert.deepEqual(detectTargetApps('Play track in Media Player'), ['media']);
  assert.deepEqual(detectTargetApps('Check display in Windows Settings'), ['settings']);
});

test('detectTargetApps falls back to selected app or chrome', () => {
  assert.deepEqual(detectTargetApps('Summarize my notes', 'media'), ['media']);
  assert.deepEqual(detectTargetApps('Summarize my notes', null), ['chrome']);
});

test('shouldSimulateError detects explicit error commands', () => {
  assert.equal(shouldSimulateError('Open Settings and simulate a permission error.'), true);
  assert.equal(shouldSimulateError('Trigger fail scenario'), true);
  assert.equal(shouldSimulateError('Open Chrome and research AI tools'), false);
});

test('createAutomationPlan produces all 5 phases for a normal command', () => {
  const plan = createAutomationPlan('Open Chrome and research AI video generation tools.');
  assert.equal(plan.simulateError, false);
  const phases = new Set(plan.steps.map((step) => step.phase));
  for (const phase of AUTOMATION_PHASES) {
    assert.equal(phases.has(phase.id), true, `Missing phase: ${phase.id}`);
  }
  assert.ok(plan.summary.includes('Chrome'));
});

test('createAutomationPlan produces an error step when simulating error', () => {
  const plan = createAutomationPlan('Open Settings and simulate a permission error.');
  assert.equal(plan.simulateError, true);
  assert.ok(plan.errorMessage && plan.errorMessage.includes('Simulated permission denied'));
  assert.equal(plan.steps[plan.steps.length - 1].actionType, 'error');
});

test('createAutomationPlan rejects empty commands', () => {
  assert.throws(() => createAutomationPlan('   '), /Command cannot be empty/);
});

test('phase mapping and progress helpers are bounded', () => {
  assert.equal(getPhaseIndex('observing'), 0);
  assert.equal(getPhaseIndex('verifying'), 4);
  assert.equal(getPhaseIndex(null), -1);
  assert.equal(mapPhaseToOrbState('planning'), 'planning');
  assert.equal(mapPhaseToOrbState('executing'), 'executing');
  assert.equal(calculateStepProgressPct(0, 5), 20);
  assert.equal(calculateStepProgressPct(4, 5), 100);
  assert.equal(calculateStepProgressPct(-1, 5), 0);
  assert.equal(calculateStepProgressPct(0, 0), 0);
});
