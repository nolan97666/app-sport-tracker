/**
 * Available colour themes. Their palettes live in src/styles/themes.css (`[data-theme='id']`);
 * this list only names them for the settings. Same Liquid Glass structure for all.
 */
export type ThemeId = 'purple' | 'blue' | 'emerald' | 'silver';

export interface ThemeInfo {
  id: ThemeId;
  name: string;
  description: string;
  /** Opaque page colour, for the browser chrome (meta theme-color) before the CSS loads. */
  canvas: string;
}

export const THEMES: readonly ThemeInfo[] = [
  { id: 'purple', name: 'Liquid Purple', description: 'Violet électrique, magenta et reflets irisés', canvas: '#050509' },
  { id: 'blue', name: 'Liquid Blue', description: 'Bleu électrique, cyan et bleu nuit', canvas: '#03050b' },
  { id: 'emerald', name: 'Liquid Emerald', description: 'Vert émeraude et turquoise', canvas: '#030806' },
  { id: 'silver', name: 'Liquid Silver', description: 'Graphite, gris et reflets argentés', canvas: '#050506' },
];

export const DEFAULT_THEME: ThemeId = 'purple';

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}
