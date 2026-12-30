import type { CuratedArtwork } from '../data/curatedGallery';
import type { GalleryItem } from './api';
import { decodeShareConfig, sharedPayloadFromHash } from './share';

/** Drafts, invalid records and links from other sites never become gallery items. */
export async function galleryItemFromEntry(work: CuratedArtwork, id: string): Promise<GalleryItem | null> {
  if (work.visible !== true || typeof work.title !== 'string' || !work.title.trim() ||
      typeof work.credit !== 'string' || !work.credit.trim() || typeof work.remix !== 'string') return null;
  try {
    const url = new URL(work.remix);
    if (url.protocol !== 'https:' || url.hostname !== 'canvas.tomiabe.com' || url.pathname !== '/') return null;
    const payload = sharedPayloadFromHash(url.hash);
    if (!payload) return null;
    return {
      id, title: work.title.trim(), description: typeof work.description === 'string' ? work.description : '',
      category: typeof work.category === 'string' && work.category.trim() ? work.category.trim() : 'Generative',
      config: await decodeShareConfig(payload), thumbnail_url: '', created_at: '', username: '', author_name: work.credit.trim(),
    };
  } catch { return null; }
}
