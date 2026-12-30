import React, { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { CanvasRunner } from './CanvasRunner';
import { SketchConfig } from '../types';

// Limit concurrent p5 previews across the gallery, including on mobile devices.
let running = 0;
const queue: Array<() => void> = [];
function acquire(start: () => void) {
  queue.push(start);
  pump();
  return () => { const index = queue.indexOf(start); if (index >= 0) queue.splice(index, 1); };
}
function pump() {
  while (running < 2 && queue.length) {
    running++;
    queue.shift()?.();
  }
}

export function SketchThumbnail({ config, active = true, className = 'h-44 w-full' }: { config: SketchConfig; active?: boolean; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const [visible, setVisible] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [result, setResult] = useState<string | null | undefined>();

  useEffect(() => {
    if (!active || !root.current || result !== undefined) return;
    if (!('IntersectionObserver' in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setVisible(true); }, { rootMargin: '200px' });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [active, result]);

  useEffect(() => {
    if (!active || !visible || result !== undefined) return;
    let mounted = true;
    const cancel = acquire(() => { if (mounted) { held.current = true; setRendering(true); } });
    return () => {
      mounted = false;
      cancel();
      if (held.current) { held.current = false; running--; pump(); }
    };
  }, [active, visible, result]);

  return <div ref={root} className={`relative overflow-hidden rounded-lg bg-canvas-preview ${className}`}>
    {result ? <img src={result} alt="" className="h-full w-full object-contain" /> : result === null ?
      <div className="flex h-full items-center justify-center gap-2 text-sm text-canvas-muted"><ImageOff size={16} /> Preview unavailable</div> :
      rendering ? <div aria-hidden="true" className="pointer-events-none h-full w-full"><CanvasRunner config={config} galleryPreview onSnapshot={image => setResult(image)} /></div> :
      <div className="flex h-full items-center justify-center text-sm text-canvas-muted">Loading preview…</div>}
  </div>;
}
