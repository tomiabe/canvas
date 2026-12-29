// Add reviewed works here. A remix link contains the sketch and its settings;
// a thumbnail is optional and may point to an image in public/.
export interface CuratedArtwork {
  title: string;
  credit: string;
  description?: string;
  category?: string;
  remix: string;
  thumbnail?: string;
}

export const curatedGallery: CuratedArtwork[] = [];
