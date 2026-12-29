import { SketchConfig } from '../types';

const PROXY = (process.env.GROQ_PROXY_URL || 'https://canvas.tomi.workers.dev').replace(/\/$/, '');

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  category: string;
  config: SketchConfig;
  thumbnail_url: string;
  created_at: string;
  username: string;
  author_name: string;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${PROXY}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...init.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((data as { error?: string }).error || `Request failed (${response.status})`);
  return data as T;
}

export const api = {
  gallery: () => request<{ items: GalleryItem[] }>('/api/gallery'),
  submitGallery: (payload: { title: string; credit: string; description: string; remix: string }) =>
    request<{ ok: true }>('/api/gallery/submit', { method: 'POST', body: JSON.stringify(payload) }),
};
