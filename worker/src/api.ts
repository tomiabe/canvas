interface Statement { all(): Promise<{ results: unknown[] }> }
export interface D1Database { prepare(query: string): Statement }
export interface ApiEnv { DB?: D1Database }
type Row = Record<string, unknown>;

const json = (data: unknown, headers: Record<string, string>, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

// This is a public form destination, not a credential. Keep the destination fixed
// on the server so the submission endpoint cannot be used as an open proxy.
const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScoEoUxvp_kWSEAidU1ppUTXIyzoOKYvon6hYnedZM2NDYjYA/formResponse';

async function readSubmission(request: Request): Promise<Row> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing body');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32000) { await reader.cancel(); throw new Error('Submission too large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as Row;
}

export async function handleApi(request: Request, env: ApiEnv, headers: Record<string, string>): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  if (!path.startsWith('/api/')) return null;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

  // Keep previously approved artwork visible; old account and review APIs are gone.
  if (path === '/api/gallery' && request.method === 'GET') {
    if (!env.DB) return json({ items: [] }, headers);
    const result = await env.DB.prepare(`SELECT s.id, s.title, s.description, s.category, s.config, s.thumbnail_url, s.created_at,
      u.username, u.name AS author_name FROM submissions s JOIN users u ON u.id = s.user_id
      WHERE s.status = 'approved' ORDER BY s.created_at DESC LIMIT 120`).all();
    return json({ items: result.results.map(row => ({ ...(row as Row), config: JSON.parse(String((row as Row).config)) })) }, headers);
  }

  if (path === '/api/gallery/submit' && request.method === 'POST') {
    if (!headers['Access-Control-Allow-Origin']) return json({ error: 'Origin not allowed' }, headers, 403);
    let body: Row;
    try {
      body = await readSubmission(request);
    } catch { return json({ error: 'Invalid submission' }, headers, 400); }
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const credit = typeof body?.credit === 'string' ? body.credit.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';
    const remix = typeof body?.remix === 'string' ? body.remix : '';
    if (!title || title.length > 80 || !credit || credit.length > 80 || description.length > 500 ||
        remix.length > 24200 || !/^https:\/\/canvas\.tomiabe\.com\/#art=[A-Za-z0-9._-]+$/.test(remix)) {
      return json({ error: 'Check the artwork title, credit, and remix link.' }, headers, 400);
    }
    const form = new URLSearchParams({
      'entry.1741287637': title, 'entry.2118509003': credit,
      'entry.1387722895': description, 'entry.323240988': remix,
    });
    try {
      const response = await fetch(FORM_URL, { method: 'POST', body: form, signal: AbortSignal.timeout(15000) });
      const page = await response.text();
      // Google can respond with HTTP 200 for form errors, so check its confirmation.
      if (!response.ok || !page.includes('Your response has been recorded')) throw new Error('Form response not confirmed');
      return json({ ok: true }, headers);
    } catch {
      return json({ error: 'We could not confirm your submission. Please try again.' }, headers, 502);
    }
  }
  return json({ error: 'Not found' }, headers, 404);
}
