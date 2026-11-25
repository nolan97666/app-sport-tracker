import type { SectionId } from './navigation';

/** Small visual shown at the bottom of a dashboard card. */
export type PreviewVisual =
  | { kind: 'progress'; ratio: number }
  | { kind: 'week'; activeDays: readonly boolean[] }
  | { kind: 'bars'; values: readonly number[] }
  | { kind: 'none' };

/** Content of a dashboard module card. */
export interface ModulePreview {
  sectionId: SectionId;
  value: string;
  unit: string;
  caption: string;
  visual: PreviewVisual;
  /** true for illustrative example data (modules not built yet). */
  isSample: boolean;
}
