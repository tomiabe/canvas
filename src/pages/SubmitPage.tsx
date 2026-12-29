import React, { useEffect, useState } from 'react';
import { Palette } from 'lucide-react';
import { CanvasRunner } from '../components/CanvasRunner';
import { api } from '../lib/api';
import { createShareUrl } from '../lib/share';
import { loadStudio } from '../lib/studio';
import { templates } from '../templates';

export function SubmitPage() {
  const [artwork] = useState(() => {
    try {
      const studio = loadStudio(window.localStorage);
      const version = studio.versions.find(item => item.id === studio.currentId);
      return version?.config.templateId ? version.config : null;
    } catch { return null; }
  });
  const [title, setTitle] = useState(() => artwork?.generated?.title ?? (artwork ? templates[artwork.templateId]?.name : '') ?? '');
  const [credit, setCredit] = useState('');
  const [description, setDescription] = useState('');
  const [remix, setRemix] = useState('');
  const [linkError, setLinkError] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!artwork) return;
    let cancelled = false;
    createShareUrl(artwork, { origin: 'https://canvas.tomiabe.com', pathname: '/', search: '' })
      .then(url => { if (!cancelled) setRemix(url); })
      .catch(error => { if (!cancelled) setLinkError(error instanceof Error ? error.message : 'Could not prepare a remix link.'); });
    return () => { cancelled = true; };
  }, [artwork]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!remix || !title.trim() || !credit.trim() || sending) return;
    setSending(true);
    setLinkError('');
    try {
      await api.submitGallery({ title, credit, description, remix });
      setSubmitted(true);
    } catch (error) {
      setLinkError(error instanceof Error ? error.message : 'Could not send your submission. Please try again.');
    } finally { setSending(false); }
  };

  const fieldClass = 'min-h-11 w-full rounded-lg border border-canvas-line bg-canvas-raised px-3 text-sm text-canvas-text outline-none placeholder:text-canvas-muted focus:border-canvas-white/50';

  return (
    <div className="flex min-h-screen flex-col bg-canvas-bg font-sans text-canvas-text">
      <header className="flex min-h-16 items-center justify-between border-b border-canvas-line bg-canvas-surface px-5 sm:px-6">
        <div className="flex items-center gap-3">
          <a href="/" className="flex items-center gap-2 text-[15px] font-semibold"><Palette size={19} /> Canvas</a>
          <span aria-hidden="true" className="h-5 w-px bg-canvas-white/10" />
          <span className="text-[13px] text-canvas-muted">Submit to gallery</span>
        </div>
        <a href="/" className="text-sm text-canvas-muted hover:text-canvas-text">Close</a>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-8">
        {!artwork ? (
          <div className="w-full max-w-md rounded-xl border border-canvas-line bg-canvas-surface p-6">
            <h1 className="text-xl font-semibold">Start with an artwork</h1>
            <p className="mt-3 text-sm leading-6 text-canvas-muted">Create or open a sketch first, then come back to submit it to the gallery.</p>
            <a href="/" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-canvas-white px-4 text-sm font-semibold text-canvas-bg">Open studio</a>
          </div>
        ) : submitted ? (
          <div role="status" className="w-full max-w-md rounded-xl border border-canvas-line bg-canvas-surface p-6">
            <h1 className="text-xl font-semibold">Your work has been submitted</h1>
            <p className="mt-3 text-sm leading-6 text-canvas-muted">Thanks for sharing. We review submissions before adding them to the gallery.</p>
            <a href="/" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-canvas-white px-4 text-sm font-semibold text-canvas-bg">Back to studio</a>
          </div>
        ) : (
          <form onSubmit={submit} className="flex w-full max-w-2xl flex-col gap-5 rounded-xl border border-canvas-line bg-canvas-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-xl font-semibold">Submit your work</h1>
              <span className="text-xs text-canvas-muted">Gallery submission</span>
            </div>
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="h-40 overflow-hidden rounded-lg border border-canvas-line bg-canvas-preview sm:h-56 sm:w-2/5 sm:shrink-0">
                <CanvasRunner config={artwork} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <label className="flex flex-col gap-1.5 text-[13px] font-medium">Artwork title
                  <input value={title} onChange={event => setTitle(event.target.value)} required maxLength={80} className={fieldClass} />
                </label>
                <label className="flex flex-col gap-1.5 text-[13px] font-medium">Credit name
                  <input value={credit} onChange={event => setCredit(event.target.value)} required maxLength={80} placeholder="Your name or alias" className={fieldClass} />
                </label>
                <label className="flex flex-col gap-1.5 text-[13px] font-medium">Description (optional)
                  <textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={500} rows={2} placeholder="A little about your artwork" className={`${fieldClass} py-3`} />
                </label>
                <label className="flex flex-col gap-1.5 text-[13px] font-medium">Remix link
                  <input readOnly value={remix} placeholder={linkError ? 'Link unavailable' : 'Preparing your link…'} className={`${fieldClass} text-canvas-muted`} />
                </label>
              </div>
            </div>
            <div className="space-y-2 text-[13px] leading-5 text-canvas-muted">
              <p>Anyone with the remix link can open and remix your artwork.</p>
              <p>We review submissions before adding them to the gallery. No account needed.</p>
            </div>
            {linkError && <p role="alert" className="text-sm text-amber-200">{linkError}</p>}
            <div className="flex items-center justify-end gap-3">
              <a href="/" className="px-3 py-2 text-sm text-canvas-muted hover:text-canvas-text">Cancel</a>
              <button type="submit" disabled={sending || !remix || !title.trim() || !credit.trim()} className="min-h-11 rounded-lg bg-canvas-white px-5 text-sm font-semibold text-canvas-bg disabled:cursor-not-allowed disabled:opacity-40">{sending ? 'Sending…' : 'Submit for review'}</button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
