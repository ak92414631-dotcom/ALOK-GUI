import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDemoAnswer,
  DEMO_QUICK_PROMPTS,
  splitAnswerWords,
} from './demoResponder';

test('splitAnswerWords splits natural sentences cleanly', () => {
  assert.deepEqual(splitAnswerWords('Hello, world!  Ready now.'), [
    'Hello,',
    'world!',
    'Ready',
    'now.',
  ]);
  assert.deepEqual(splitAnswerWords('   '), []);
});

test('buildDemoAnswer matches Chrome, Workspace, CapCut, Code, Audio, Settings, and Error intents', () => {
  assert.equal(buildDemoAnswer('Open Chrome and research AI video tools').appLabel, 'Chrome');
  assert.equal(buildDemoAnswer('Organize my project files in Explorer').appLabel, 'File Explorer');
  assert.equal(buildDemoAnswer('Trim clip in CapCut').appLabel, 'CapCut');
  assert.equal(buildDemoAnswer('Debug cloud.tsx in VS Code').appLabel, 'VS Code');
  assert.equal(buildDemoAnswer('Adjust audio track in Media Player').appLabel, 'Media Player');
  assert.equal(buildDemoAnswer('Turn on Focus mode in settings').appLabel, 'Windows Settings');
  assert.equal(buildDemoAnswer('Simulate permission denied error').title, 'Permission Check Blocked');
});

test('buildDemoAnswer handles greeting and arbitrary custom fallback prompts', () => {
  const greeting = buildDemoAnswer('Hey');
  assert.equal(greeting.title, 'Ready When You Are');
  assert.ok(greeting.body.length > 0);

  const custom = buildDemoAnswer('Plan my afternoon presentation outline');
  assert.equal(custom.title, 'Demo Answer Ready');
  assert.ok(custom.body.includes('Plan my afternoon presentation outline'));
  assert.ok(custom.actions.length >= 2);
});

test('buildDemoAnswer rejects empty queries', () => {
  assert.throws(() => buildDemoAnswer('   '), /Query cannot be empty/);
});

test('DEMO_QUICK_PROMPTS all resolve to valid non-empty answers', () => {
  assert.ok(DEMO_QUICK_PROMPTS.length >= 3);
  for (const item of DEMO_QUICK_PROMPTS) {
    const answer = buildDemoAnswer(item.prompt);
    assert.ok(answer.title.length > 0);
    assert.ok(answer.body.length > 0);
    assert.ok(answer.actions.length > 0);
  }
});
