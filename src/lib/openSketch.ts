import { SketchConfig } from '../types';
import { createVersion, loadStudio, saveStudio, studioReducer } from './studio';

/** Put a sketch into the editor's local history and navigate to the editor. */
export function openSketchInEditor(config: SketchConfig, title: string): void {
  const studio = loadStudio(window.localStorage);
  const version = createVersion(config, [], `Opened: ${title}`);
  saveStudio(window.localStorage, studioReducer(studio, { type: 'commit', version }));
  window.location.assign('/');
}
