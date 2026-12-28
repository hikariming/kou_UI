/**
 * One icon on a 24 × 24 grid: cut corners, 1.5 lines, and a single solid mark.
 * `line` is stroked, `seal` is filled.
 */
export interface KouIconData {
  id: string;
  line: string;
  seal: string;
}

export interface KouIconSvgOptions {
  size?: number;
  strokeWidth?: number;
  /** Colour of the solid mark; the same as the lines by default */
  seal?: string;
}

/** The icon as an SVG string, for use outside React and Vue */
export function kouIconSvg(icon: KouIconData, { size = 20, strokeWidth = 1.5, seal = "currentColor" }: KouIconSvgOptions = {}): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><path d="${icon.line}" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/><path d="${icon.seal}" fill="${seal}"/></svg>`;
}
