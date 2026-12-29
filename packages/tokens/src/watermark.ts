const escape = (text: string) => text.replace(/[&<>"]/g, (mark) => `&#${mark.charCodeAt(0)};`);
/** CJK characters are about as wide as they are high, others about half */
const widthOf = (text: string) => [...text].reduce((sum, char) => sum + (char.charCodeAt(0) > 0x2e7f ? 14 : 8), 0);

/** A tile with slanted text as a CSS image. Used as a mask, so the colour follows the theme. */
export function watermarkImage(lines: readonly string[], gap: number): string {
  const w = Math.max(...lines.map(widthOf), 14);
  const h = lines.length * 20;
  const turn = (22 * Math.PI) / 180;
  const width = Math.ceil(w * Math.cos(turn) + h * Math.sin(turn) + gap);
  const height = Math.ceil(w * Math.sin(turn) + h * Math.cos(turn) + gap);
  const rows = lines.map((line, idx) => `<text y="${idx * 20 - h / 2 + 15}">${escape(line)}</text>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g transform="translate(${width / 2} ${height / 2}) rotate(-22)" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14">${rows}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
