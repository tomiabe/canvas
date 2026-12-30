import React from 'react';
import { Palette, LayoutGrid, Send } from 'lucide-react';

interface Props {
  title: string;
  hideTitle?: boolean;
  subtitle?: string;
  children: React.ReactNode;
}

const links = [
  { href: '/', label: 'Studio', icon: Palette },
  { href: '/gallery', label: 'Gallery', icon: LayoutGrid },
  { href: '/submit', label: 'Submit', icon: Send },
];

export function AppShell({ title, subtitle, children, hideTitle = false }: Props) {
  const path = new URLSearchParams(window.location.search).get('path') || window.location.pathname;
  return (
    <div className="flex min-h-screen flex-col bg-canvas-bg text-canvas-text">
      <header className="flex min-h-16 shrink-0 items-center justify-between gap-4 border-b border-canvas-line bg-canvas-surface px-6">
        <div className="flex items-center gap-4">
          <a href="/" className="flex items-center gap-2 text-[15px] font-semibold"><Palette size={19} /> Canvas</a>
          <span aria-hidden="true" className="h-6 w-px bg-canvas-white/10" />
          <nav className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <a key={href} href={href} aria-label={label} aria-current={path === href ? 'page' : undefined} className={`flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] ${path === href ? 'bg-canvas-raised text-canvas-text' : 'text-canvas-muted hover:bg-canvas-white/5'}`}>
                <Icon size={15} /> <span className="hidden sm:inline">{label}</span>
              </a>
            ))}
          </nav>
        </div>
        <a href="/submit" className="rounded-lg bg-canvas-white px-4 py-2 text-[13px] font-semibold text-canvas-bg">Submit work</a>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        {!hideTitle && <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-[32px] font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="text-[13px] text-canvas-muted">{subtitle}</p>}
        </div>}
        {children}
      </main>
    </div>
  );
}
