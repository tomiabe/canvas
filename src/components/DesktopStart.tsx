import React, { useState } from 'react';
import { ArrowRight, Palette, X } from 'lucide-react';
import { AIUsage, GenerationMode } from '../lib/ai';
import { ArtworkVersion } from '../lib/studio';
import { templates } from '../templates';
import { SketchConfig } from '../types';
import { HistoryPanel } from './HistoryPanel';
import { PromptBar } from './PromptBar';
import { TemplateGallery } from './TemplateGallery';

interface Props {
  config: SketchConfig;
  onConfigChange: (config: SketchConfig) => void;
  onGenerate: (prompt: string, mode: GenerationMode) => Promise<void>;
  versions: ArtworkVersion[];
  currentId: string;
  onRestore: (id: string) => void;
  isGenerating: boolean;
  usage: AIUsage | null;
  usageUnavailable: boolean;
  usageBlocked: boolean;
  warning: string;
  notice: string;
  status: string;
  failure: string;
  onRetry: () => void;
  onCancel: () => void;
  sharedPayload: string | null;
  shareError: string;
  onOpenShared: () => void;
  onDismissShared: () => void;
}

export function DesktopStart(props: Props) {
  const [overlay, setOverlay] = useState<'templates' | 'history' | 'help' | null>(null);
  const selectTemplate = (id: string) => {
    const template = templates[id];
    props.onConfigChange({ templateId: id, seed: Math.floor(Math.random() * 1000000), params: Object.fromEntries(template.params.map(param => [param.id, param.default])), libraries: template.libraries });
  };
  return <div className="relative flex h-screen flex-col overflow-hidden bg-canvas-bg text-canvas-text">
    <header className="flex min-h-16 items-center justify-between border-b border-canvas-line bg-canvas-surface px-8">
      <nav className="flex items-center gap-8"><span className="flex items-center gap-2 text-[17px] font-semibold"><Palette size={19} /> Canvas</span><span className="text-sm">Studio</span><a href="/gallery" className="text-sm text-canvas-muted">Gallery</a></nav>
      <button type="button" onClick={() => setOverlay('help')} className="text-sm text-canvas-muted">How Canvas works</button>
    </header>
    {props.warning && <p role="alert" className="border-b border-canvas-line px-4 py-2 text-sm">{props.warning}</p>}
    {props.notice && <p role="status" className="border-b border-canvas-line px-4 py-2 text-sm">{props.notice}</p>}
    {(props.sharedPayload || props.shareError) && <div className="flex items-center gap-3 border-b border-canvas-line bg-canvas-surface px-4 py-3 text-sm"><span>{props.shareError || 'A shared sketch is ready to open.'}</span>{props.sharedPayload && <button type="button" onClick={props.onOpenShared} className="underline">Open sketch</button>}<button type="button" onClick={props.onDismissShared} className="ml-auto underline">Dismiss</button></div>}
    <div className="flex min-h-0 flex-1">
      <aside className="flex w-64 shrink-0 flex-col gap-4 border-r border-canvas-line bg-canvas-surface px-5 py-7"><h2 className="text-sm font-semibold">Your workspace</h2><span className="rounded-lg bg-canvas-raised px-4 py-3 text-sm font-medium">New artwork</span><button type="button" onClick={() => setOverlay('history')} className="px-4 py-2 text-left text-sm text-canvas-muted">History</button><p className="mt-auto text-[13px] leading-5 text-canvas-muted">Your recent work stays in this browser.</p></aside>
      <main className="min-w-0 flex-1 overflow-y-auto px-12 py-16"><div className="mx-auto flex max-w-[720px] flex-col gap-8">
        <div className="space-y-3"><p className="text-[13px] text-canvas-muted">YOUR CREATIVE STUDIO</p><h1 className="text-[38px] font-semibold leading-tight">What would you like to make?</h1><p className="text-base text-canvas-muted">Describe an idea and turn it into a live, editable sketch.</p></div>
        <PromptBar variant="desktop-start" onGenerate={props.onGenerate} isLoading={props.isGenerating} mode="new" onModeChange={() => {}} usage={props.usage} usageUnavailable={props.usageUnavailable} usageBlocked={props.usageBlocked} />
        <section className="space-y-4"><div className="flex items-end justify-between gap-3"><div><h2 className="text-lg font-semibold">Or start with a template</h2><p className="mt-2 text-sm text-canvas-muted">Pick a starting point and make it your own.</p></div><button type="button" onClick={() => setOverlay('templates')} className="flex shrink-0 items-center gap-2 text-sm">Browse all {Object.keys(templates).length - 1} <ArrowRight size={16} /></button></div>
          <div className="grid grid-cols-3 gap-4">{['particle-system', 'grid-pattern', 'noise-field'].map(id => <button key={id} type="button" onClick={() => selectTemplate(id)} className="rounded-lg border border-canvas-line bg-canvas-surface p-4 text-left hover:bg-canvas-raised"><span className="block text-sm font-semibold">{templates[id].name}</span><span className="mt-2 block text-[13px] text-canvas-muted">{templates[id].description}</span></button>)}</div>
        </section>
      </div></main>
    </div>
    {(props.status || props.failure) && <div className="absolute right-6 top-20 z-40 max-w-md rounded-xl border border-canvas-line bg-canvas-raised p-4 shadow-xl"><p role={props.failure ? 'alert' : 'status'} className="text-sm">{props.failure || props.status}</p><div className="mt-3 flex gap-4 text-xs">{props.failure && <button type="button" onClick={props.onRetry} disabled={props.usageBlocked} className="underline">Retry</button>}<button type="button" onClick={props.onCancel} className="underline">{props.failure ? 'Dismiss' : 'Cancel'}</button></div></div>}
    {overlay === 'templates' && <div className="absolute inset-0 z-50 bg-canvas-bg"><TemplateGallery config={props.config} onChange={props.onConfigChange} mobile onClose={() => setOverlay(null)} /></div>}
    {overlay === 'history' && <div className="absolute inset-0 z-50 flex justify-end bg-canvas-bg/70"><HistoryPanel versions={props.versions} currentId={props.currentId} onRestore={id => { props.onRestore(id); setOverlay(null); }} onClose={() => setOverlay(null)} /></div>}
    {overlay === 'help' && <div className="absolute inset-0 z-50 flex items-center justify-center bg-canvas-bg/70 p-6" onClick={() => setOverlay(null)}><section role="dialog" aria-modal="true" aria-label="How Canvas works" className="w-full max-w-lg rounded-xl border border-canvas-line bg-canvas-surface p-6" onClick={event => event.stopPropagation()}><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">How Canvas works</h2><button type="button" onClick={() => setOverlay(null)} aria-label="Close"><X size={20} /></button></div><p className="mt-4 text-sm leading-6 text-canvas-muted">Describe an idea or start with a template. Adjust and refine it in the editor, then export or share your artwork.</p></section></div>}
  </div>;
}
