export interface KouNumberRules {
  min?: number;
  max?: number;
  /** Digits after the decimal point */
  precision?: number;
}

/** Keeps a number inside its limits, without floating point leftovers such as 0.30000000000000004 */
export function fitNumber(value: number, { min = -Infinity, max = Infinity, precision }: KouNumberRules): number {
  const rounded = Number(value.toFixed(precision ?? 10));
  return Math.min(max, Math.max(min, rounded));
}

/** Reads what a person typed. null means empty, undefined means it is not a number. */
export function readNumber(text: string): number | null | undefined {
  // Full-width digits and signs come from Chinese and Japanese keyboards
  let plain = text.normalize("NFKC").replace(/\s/g, "").replace("。", ".").replace("−", "-");
  // "1,500" groups thousands, "1,5" is how much of Europe writes 1.5
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(plain)) plain = plain.replaceAll(",", "");
  else if (!plain.includes(".")) plain = plain.replace(",", ".");
  if (plain === "") return null;
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : undefined;
}

/** One step up or down from a value; an empty field starts at the lower limit or 0 */
export function stepNumber(value: number | null, change: number, rules: KouNumberRules): number {
  return fitNumber(value === null ? Math.max(0, rules.min ?? 0) : value + change, rules);
}
