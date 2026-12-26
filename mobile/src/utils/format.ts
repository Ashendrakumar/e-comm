/** "129900.00" -> "₹1,29,900" (Indian digit grouping, paise only when there are any). */
export function rupees(value: string | number | null | undefined): string {
  const [whole, dec = '00'] = String(value ?? '0').split('.');
  const minus = whole.startsWith('-') ? '-' : '';
  const digits = whole.replace('-', '');
  const last = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  const paise = dec.padEnd(2, '0').slice(0, 2);
  return `${minus}₹${rest ? `${rest},` : ''}${last}${paise === '00' ? '' : `.${paise}`}`;
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function day(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** The product lists live in "Parent › Child"; cards show the child. */
export const leafName = (category: string) => category.split('›').pop()!.trim();

/** Splits "Key specifications: a | b | c." out of a description so it can be shown as points. */
export function describe(html: string): { blocks: Block[]; points: string[] } {
  const m = html.match(/Key specifications:\s*([^\n<]*?\|[^\n<]*?)(?:\.\s|\.?$|\.?<)/i);
  const points = m
    ? m[1]
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  return { blocks: htmlBlocks(m ? html.replace(m[0], ' ') : html), points };
}

export interface Block {
  kind: 'h' | 'p' | 'li';
  text: string;
}
const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
};
/** Admin-written HTML or plain text as headings, paragraphs and bullets. Tags never reach the screen. */
export function htmlBlocks(html: string): Block[] {
  const decode = (s: string) =>
    s
      .replace(/<[^>]*>/g, '')
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&(\w+);/g, (m, n) => ENTITIES[n] ?? m)
      .replace(/[ \t]+/g, ' ')
      .trim();
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<h[1-6][^>]*>/gi, '\n\u0001')
    .replace(/<li[^>]*>/gi, '\n\u0002')
    .replace(/<br\s*\/?>|<\/(p|div|h[1-6]|li|ul|ol|blockquote|tr)>/gi, '\n')
    .split(/\n+/)
    .map((line): Block => {
      const t = line.trimStart();
      if (t[0] === '\u0001') return { kind: 'h', text: decode(t.slice(1)) };
      if (t[0] === '\u0002') return { kind: 'li', text: decode(t.slice(1)) };
      const n = t.match(/^(?:\d+\.|[-•*])\s+(.*)/);
      return n ? { kind: 'li', text: decode(n[1]) } : { kind: 'p', text: decode(t) };
    })
    .filter((b) => b.text);
}
