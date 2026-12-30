import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStudio, createVersion, loadStudio, saveStudio, studioReducer } from './studio';
import { openSketchInEditor } from './openSketch';

test('opening a gallery sketch preserves existing history', () => {
  const data = new Map<string, string>();
  const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
  const previous = createVersion({ templateId: 'old', seed: 1, params: {} }, [], 'Previous work');
  const state = studioReducer(createStudio(), { type: 'commit', version: previous });
  saveStudio(storage, state);
  let destination = '';
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: storage, location: { assign: (path: string) => { destination = path; } } } });
  try {
    openSketchInEditor({ templateId: 'grid-pattern', seed: 2, params: {} }, 'Grid');
    const next = loadStudio(storage);
    assert.equal(destination, '/');
    assert.ok(next.versions.some(version => version.id === previous.id));
    assert.ok(next.undo.includes(previous.id));
    assert.equal(next.versions.find(version => version.id === next.currentId)?.label, 'Opened: Grid');
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
