export interface KouMentionQuery {
  /** Where the mark stands in the text */
  start: number;
  /** What was typed after it */
  query: string;
}

/** The mention being typed at the caret. A mark inside a word, as in an email address, is none. */
export function mentionAt(text: string, caret: number, mark = "@"): KouMentionQuery | null {
  const start = text.lastIndexOf(mark, caret - 1);
  if (start < 0 || caret < start + mark.length) return null;
  if (/[A-Za-z0-9._-]/.test(text[start - 1] ?? "")) return null;
  const query = text.slice(start + mark.length, caret);
  return query.length > 30 || /\s/.test(query) ? null : { start, query };
}

/** The values of the options mentioned in a text, for example to notify these people */
export function findMentions(text: string, options: readonly { value: string; label: string }[], mark = "@"): string[] {
  // Longest first, so that "Anna" does not match inside "Anna Lee"
  const sorted = [...options].sort((a, b) => b.label.length - a.label.length);
  const found = new Set<string>();
  for (let at = text.indexOf(mark); at >= 0; at = text.indexOf(mark, at + mark.length)) {
    if (/[A-Za-z0-9._-]/.test(text[at - 1] ?? "")) continue;
    const rest = text.slice(at + mark.length);
    const option = sorted.find(({ label }) => rest.startsWith(label) && !(/\w$/.test(label) && /^\w/.test(rest.slice(label.length))));
    if (option) found.add(option.value);
  }
  return [...found];
}
