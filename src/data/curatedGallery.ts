/** Entries are managed in Pages CMS and saved as JSON files in content/gallery. */
export interface CuratedArtwork {
  title: string;
  credit: string;
  description?: string;
  category?: string;
  remix: string;
  visible: boolean;
}

const files = import.meta.glob<CuratedArtwork>('/content/gallery/*.json', { eager: true, import: 'default' });
export const curatedGallery = Object.entries(files)
  .sort(([a], [b]) => b.localeCompare(a))
  .map(([path, work]) => ({ ...work, id: path }));
