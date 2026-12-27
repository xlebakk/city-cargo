// Monetary amounts are stored as integer dirams. The minimum weight increment is 1 g.
export const RATE = 30;

export function parseGrams(input: string): number | null {
  const match = /^(\d{0,5})(?:[.,](\d{1,3}))?$/.exec(input.trim());
  if (!match) return null;
  const grams = Number(match[1]) * 1000 + Number((match[2] || '').padEnd(3, '0'));
  return grams > 0 ? grams : null;
}
export const charge = (grams: number) => Math.round(grams * RATE / 10);
export const kg = (grams: number) => String(grams / 1000).replace('.', ',');
export const money = (dirams: number) => (dirams / 100).toFixed(2).replace('.', ',') + ' с.';
export const normalizeCode = (raw: string) => raw.replace(/[\s-]/g, '').toUpperCase().replace(/^(?:CC|СС)?(\d{7})$/, 'CC$1');
export const validBarcode = (code: string) => /^[\x21-\x7e][\x20-\x7e]{0,95}$/.test(code);
