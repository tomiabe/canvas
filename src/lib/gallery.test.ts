import assert from 'node:assert/strict';
import { test } from 'node:test';
import { templates } from '../templates';
import { createShareUrl } from './share';
import { galleryItemFromEntry } from './gallery';

const template = templates['grid-pattern'];
const remix = await createShareUrl({ templateId: template.id, seed: 42, params: Object.fromEntries(template.params.map(p => [p.id, p.default])) }, { origin: 'https://canvas.tomiabe.com', pathname: '/', search: '' });
const entry = { title: '  Grid  ', credit: '  Maker  ', remix, visible: true };

test('publishes a reviewed entry with its sketch and creator', async () => {
  const result = await galleryItemFromEntry(entry, 'gallery/grid.json');
  assert.equal(result?.title, 'Grid');
  assert.equal(result?.author_name, 'Maker');
  assert.equal(result?.config.templateId, 'grid-pattern');
});

test('hides drafts and rejects invalid or external remix links', async () => {
  assert.equal(await galleryItemFromEntry({ ...entry, visible: false }, 'draft'), null);
  assert.equal(await galleryItemFromEntry({ ...entry, remix: 'https://example.com/#art=1.g.x' }, 'external'), null);
  assert.equal(await galleryItemFromEntry({ ...entry, remix: 'https://canvas.tomiabe.com/#art=broken' }, 'broken'), null);
  assert.equal(await galleryItemFromEntry({ ...entry, title: ' ' }, 'empty'), null);
});
