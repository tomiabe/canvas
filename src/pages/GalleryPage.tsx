import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ImageOff, Search, Share2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { CanvasRunner } from '../components/CanvasRunner';
import { SketchThumbnail } from '../components/SketchThumbnail';
import { api, type GalleryItem } from '../lib/api';
import { openSketchInEditor } from '../lib/openSketch';
import { curatedGallery } from '../data/curatedGallery';
import { galleryItemFromEntry } from '../lib/gallery';

const selectedId = () => {
  const match = window.location.hash.match(/^#work=(.+)$/);
  if (!match) return null;
  try { return decodeURIComponent(match[1]); } catch { return null; }
};

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState<string | null>(selectedId);

  useEffect(() => {
    const sync = () => setActiveId(selectedId());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const curated = await Promise.all(curatedGallery.map(work => galleryItemFromEntry(work, work.id)));
      const published = curated.filter((item): item is GalleryItem => item !== null);
      try {
        const data = await api.gallery();
        if (!cancelled) setItems([...published, ...data.items]);
      } catch {
        if (!cancelled) { setItems(published); if (!published.length) setError('The gallery could not be loaded. Please try again.'); }
      } finally { if (!cancelled) setLoading(false); }
    };
    void load();
    return () => { cancelled = true; };
  }, []);

  const visible = useMemo(() => items.filter(item => {
    const term = search.trim().toLowerCase();
    return (filter === 'All' || item.category === filter) &&
      (!term || item.title.toLowerCase().includes(term) || item.author_name.toLowerCase().includes(term));
  }), [items, filter, search]);
  const categories = ['All', ...Array.from(new Set(items.map(item => item.category)))];
  const selected = items.find(item => item.id === activeId);

  const open = (item: GalleryItem) => { window.location.hash = `work=${encodeURIComponent(item.id)}`; window.scrollTo(0, 0); };
  const back = () => { history.replaceState(null, '', window.location.pathname + window.location.search); setActiveId(null); setNotice(''); window.scrollTo(0, 0); };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: selected?.title, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setNotice('Link copied'); }
    } catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setNotice('Could not share the link. Copy it from your address bar.'); }
  };

  if (activeId && !loading) {
    return <AppShell title="" hideTitle>
      <button type="button" onClick={back} className="mb-8 inline-flex items-center gap-2 text-sm text-canvas-muted hover:text-canvas-text"><ArrowLeft size={16} /> Back to gallery</button>
      {!selected ? <div className="py-12"><h1 className="text-xl font-semibold">Artwork not found</h1><p className="mt-2 text-sm text-canvas-muted">It may have been removed from the gallery.</p></div> :
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)] lg:gap-12">
          <div className="aspect-[4/3] overflow-hidden rounded-xl border border-canvas-line bg-canvas-preview"><CanvasRunner config={selected.config} galleryPreview /></div>
          <div className="flex flex-col gap-5">
            <div><p className="text-sm text-canvas-muted">{selected.category}</p><h1 className="mt-3 text-3xl font-semibold">{selected.title}</h1><p className="mt-3 text-sm text-canvas-muted">by {selected.author_name}</p></div>
            {selected.description && <p className="text-sm leading-6 text-canvas-muted">{selected.description}</p>}
            <button type="button" onClick={() => { try { openSketchInEditor(selected.config, selected.title); } catch { setNotice('Could not open this sketch. Check your browser storage and try again.'); } }} className="min-h-12 rounded-lg bg-canvas-white px-4 text-sm font-semibold text-canvas-bg">Remix in Canvas</button>
            <button type="button" onClick={() => { void share(); }} className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-canvas-line text-sm"><Share2 size={16} /> Share artwork</button>
            <p className="text-sm leading-6 text-canvas-muted">Opening creates your own copy. The original stays in the gallery.</p>
            {notice && <p role="status" className="text-sm text-canvas-muted">{notice}</p>}
          </div>
        </div>}
    </AppShell>;
  }

  return <AppShell title="Made in Canvas" subtitle="A curated gallery of generative sketches from the community. Explore, get inspired, and share your own.">
    {loading ? <p role="status" className="py-12 text-sm text-canvas-muted">Loading gallery…</p> : error ?
      <div role="alert" className="py-12"><p className="text-sm text-canvas-muted">{error}</p><button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-lg bg-canvas-white px-4 py-3 text-sm font-semibold text-canvas-bg">Try again</button></div> :
      items.length === 0 ? <div className="flex min-h-[430px] flex-col items-center justify-center gap-4 text-center">
        <ImageOff size={28} className="text-canvas-muted" /><h2 className="text-xl font-semibold">The gallery is just getting started</h2>
        <p className="max-w-md text-sm leading-6 text-canvas-muted">Make something in Canvas and share it for review. Selected work will appear here.</p>
        <a href="/" className="rounded-lg bg-canvas-white px-5 py-3 text-sm font-semibold text-canvas-bg">Create artwork</a>
      </div> : <>
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1">{categories.map(category => <button key={category} type="button" onClick={() => setFilter(category)} className={`rounded-lg px-3 py-2 text-sm ${filter === category ? 'bg-canvas-raised text-canvas-text' : 'text-canvas-muted hover:bg-canvas-white/5'}`}>{category}</button>)}</div>
          <label className="ml-auto flex h-10 w-full items-center gap-2 rounded-lg border border-canvas-line bg-canvas-raised px-3 sm:w-64"><Search size={16} className="text-canvas-muted" /><span className="sr-only">Search the gallery</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search the gallery" className="w-full bg-transparent text-sm outline-none" /></label>
        </div>
        {visible.length === 0 ? <div className="py-16 text-center"><p className="font-medium">No sketches match your search</p><button type="button" onClick={() => { setSearch(''); setFilter('All'); }} className="mt-4 rounded-lg bg-canvas-white px-4 py-3 text-sm font-semibold text-canvas-bg">Clear filters</button></div> :
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map(item => <button key={item.id} type="button" onClick={() => open(item)} className="group flex flex-col gap-3 overflow-hidden rounded-xl border border-canvas-line bg-canvas-raised p-3 text-left hover:border-canvas-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-canvas-white">
            {item.thumbnail_url ? <img src={item.thumbnail_url} alt="" className="h-44 w-full rounded-lg object-cover" /> : <SketchThumbnail config={item.config} />}
            <span className="flex w-full items-center justify-between gap-2"><span className="flex flex-col gap-1"><span className="text-sm font-semibold">{item.title}</span><span className="text-[13px] text-canvas-muted">by {item.author_name}</span></span><span className="text-[13px] text-canvas-muted opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">View artwork</span></span>
          </button>)}</div>}
      </>}
  </AppShell>;
}
