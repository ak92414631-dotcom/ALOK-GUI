import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatRelativeTime,
  MAX_HISTORY_ITEMS,
  parseHistory,
  prependHistoryEntry,
  removeHistoryEntry,
  serializeHistory,
  type HistoryEntry,
} from './historyStore';

const SAMPLE_ENTRY: HistoryEntry = {
  id: 'h-1',
  query: 'Research AI video tools',
  title: 'AI Video Tools Compared',
  body: 'Compared Runway, Veo, and Sora.',
  actions: ['Opened Chrome preview tab'],
  appLabel: 'Chrome',
  source: 'assistant',
  createdAt: 1_700_000_000_000,
};

test('parseHistory handles null, invalid JSON, non-arrays, and filters malformed entries', () => {
  assert.deepEqual(parseHistory(null), []);
  assert.deepEqual(parseHistory('not-json'), []);
  assert.deepEqual(parseHistory('{"hello":true}'), []);
  const mixed = JSON.stringify([SAMPLE_ENTRY, { id: 'bad' }, null]);
  assert.deepEqual(parseHistory(mixed), [SAMPLE_ENTRY]);
});

test('prependHistoryEntry inserts at front, skips empty queries, and caps length', () => {
  const skipped = prependHistoryEntry([SAMPLE_ENTRY], {
    ...SAMPLE_ENTRY,
    query: '   ',
  });
  assert.equal(skipped.length, 1);

  let list: HistoryEntry[] = [];
  for (let i = 0; i < MAX_HISTORY_ITEMS + 5; i += 1) {
    list = prependHistoryEntry(
      list,
      {
        query: `Task ${i}`,
        title: `Title ${i}`,
        body: `Body ${i}`,
        actions: [],
        appLabel: 'SIRI',
        source: 'assistant',
      },
      1000 + i,
      `id-${i}`
    );
  }
  assert.equal(list.length, MAX_HISTORY_ITEMS);
  assert.equal(list[0].id, `id-${MAX_HISTORY_ITEMS + 4}`);
  assert.equal(list[list.length - 1].id, 'id-5');
});

test('removeHistoryEntry removes only matching id', () => {
  const second: HistoryEntry = { ...SAMPLE_ENTRY, id: 'h-2', query: 'Second' };
  const remaining = removeHistoryEntry([SAMPLE_ENTRY, second], 'h-1');
  assert.deepEqual(remaining, [second]);
});

test('serializeHistory and parseHistory round-trip cleanly', () => {
  const raw = serializeHistory([SAMPLE_ENTRY]);
  assert.deepEqual(parseHistory(raw), [SAMPLE_ENTRY]);
});

test('formatRelativeTime produces concise labels', () => {
  const now = 1_700_000_000_000;
  assert.equal(formatRelativeTime(now - 10_000, now), 'Just now');
  assert.equal(formatRelativeTime(now - 5 * 60_000, now), '5m ago');
  assert.equal(formatRelativeTime(now - 3 * 3_600_000, now), '3h ago');
  assert.equal(formatRelativeTime(now - 24 * 3_600_000, now), 'Yesterday');
  assert.equal(formatRelativeTime(now - 3 * 86_400_000, now), '3d ago');
});
