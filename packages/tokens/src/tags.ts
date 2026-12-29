/** Splits typed or pasted text into tags: commas, semicolons and line breaks separate them. */
export function splitTags(text: string): string[] {
  return text.split(/[,，、;；\n\t]/).map((part) => part.trim()).filter(Boolean);
}

export interface KouTagRules {
  max?: number;
  validate?: (tag: string) => boolean;
}

/** Adds tags without repeating any. Those that do not fit come back, so the person can correct them. */
export function addTags(current: readonly string[], added: readonly string[], { max = Infinity, validate }: KouTagRules = {}): { tags: string[]; rejected: string[] } {
  const tags = [...current];
  const rejected: string[] = [];
  for (const tag of added) {
    if (tags.includes(tag)) continue;
    if (tags.length >= max || validate?.(tag) === false) rejected.push(tag);
    else tags.push(tag);
  }
  return { tags, rejected };
}
