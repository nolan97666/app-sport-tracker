import type { SectionId } from './navigation';

/** Small static visual shown at the bottom of a dashboard card. */
export type PreviewVisual =
  | { kind: 'progress'; ratio: number }
  | { kind: 'week'; activeDays: readonly boolean[] }
  | { kind: 'bars'; values: readonly number[] };

/** Static content of a dashboard module card. */
export interface ModulePreview {
  sectionId: SectionId;
  value: string;
  unit: string;
  caption: string;
  visual: PreviewVisual;
}
