import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleApi } from './api';

const headers = { 'Access-Control-Allow-Origin': 'https://canvas.tomiabe.com' };
const payload = { title: 'Waves', credit: 'Artist', description: 'Light & motion', remix: 'https://canvas.tomiabe.com/#art=abc.def' };
const request = (body: unknown) => new Request('https://worker.example/api/gallery/submit', { method: 'POST', body: JSON.stringify(body) });

test('old account, sketch and moderation routes are removed', async () => {
  for (const path of ['/api/auth/dev/login', '/api/auth/me', '/api/sketches', '/api/moderation/submissions']) {
    const response = await handleApi(new Request(`https://worker.example${path}`, { method: 'POST' }), {}, headers);
    assert.equal(response?.status, 404);
  }
});

test('submission forwards all fields and only succeeds after Google confirmation', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (input, init) => {
      assert.match(String(input), /^https:\/\/docs\.google\.com\/forms\/d\/e\/.*\/formResponse$/);
      const values = init?.body as URLSearchParams;
      assert.equal(values.get('entry.1741287637'), payload.title);
      assert.equal(values.get('entry.2118509003'), payload.credit);
      assert.equal(values.get('entry.1387722895'), payload.description);
      assert.equal(values.get('entry.323240988'), payload.remix);
      return new Response('Your response has been recorded');
    };
    assert.equal((await handleApi(request(payload), {}, headers))?.status, 200);
    globalThis.fetch = async () => new Response('Form no longer accepts responses');
    assert.equal((await handleApi(request(payload), {}, headers))?.status, 502);
    assert.equal((await handleApi(request({ ...payload, remix: 'https://example.com/' }), {}, headers))?.status, 400);
    assert.equal((await handleApi(request(payload), {}, {}))?.status, 403);
  } finally { globalThis.fetch = original; }
});
