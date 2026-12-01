/**
 * Reads /content/content.md verbatim and splits it into sections (## headings).
 * Inside a section, each "logical line" becomes a token:
 *   **Title** — body      → item   (cards, floors, FAQ, area guide)
 *   - text                → list
 *   [whole line]          → note   (placeholder / internal instruction)
 *   "Quote" — Name, Date  → quote  (reviews)
 *   Headline: / Airbnb:   → kv     (known keys only)
 *   anything else         → para
 * Wrapped lines are joined. Copy is never rewritten; [brackets] render as
 * visible <mark class="ph"> placeholders and are listed at build time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const file = path.resolve('content', 'content.md');
const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');

export type TokType = 'item' | 'list' | 'note' | 'quote' | 'para' | 'kv';
export interface Tok { type: TokType; text: string; title?: string; key?: string; body?: string }
export interface Sec { title: string; toks: Tok[] }

const KV_KEYS = ['Headline', 'Subhead', 'Tagline', 'Airbnb', 'VRBO'];
const kvRe = new RegExp(`^(${KV_KEYS.join('|')}):\\s*`);
const depth = (s: string) => (s.match(/\[/g)?.length ?? 0) - (s.match(/\]/g)?.length ?? 0);

function tokenize(body: string): Tok[] {
  const logical: string[] = [];
  let cur: string | null = null;
  let open = 0;
  for (const line of body.split('\n')) {
    const t = line.trim();
    if (open > 0 && cur !== null) { cur += ' ' + t; open += depth(t); continue; }
    if (!t) { if (cur !== null) logical.push(cur); cur = null; continue; }
    // "[" starts a new token only for a whole-line note (or one that wraps onto
    // following lines) — not for a wrapped line beginning with an inline "[416+]".
    const noteStart = t.startsWith('[') && (depth(t) > 0 || /^\[[^\]]*\]$/.test(t));
    const starts = /^(\*\*|[-*] |")/.test(t) || noteStart || kvRe.test(t);
    // An unindented line after a list item is a new paragraph, not a wrapped bullet.
    const afterList = cur !== null && /^[-*] /.test(cur) && !/^\s/.test(line);
    if (cur === null || starts || afterList) { if (cur !== null) logical.push(cur); cur = t; }
    else cur += ' ' + t;
    open = depth(cur);
  }
  if (cur !== null) logical.push(cur);

  return logical.map((l): Tok => {
    let m;
    if ((m = l.match(/^\*\*(.+?)\*\*\s*[—–:-]?\s*([\s\S]*)$/))) {
      return { type: 'item', text: l, title: m[1].trim().replace(/:$/, ''), body: m[2].trim() };
    }
    if ((m = l.match(/^[-*] (.*)$/))) return { type: 'list', text: m[1].trim() };
    if (/^\[[^\]]*(\[[^\]]*\][^\]]*)*\]$/.test(l)) return { type: 'note', text: l };
    if ((m = l.match(/^"(.+)"\s*[—–-]\s*(.+)$/))) return { type: 'quote', text: m[1], body: m[2] };
    if ((m = l.match(kvRe))) return { type: 'kv', key: m[1], text: l.slice(m[0].length).trim() };
    return { type: 'para', text: l };
  });
}

const slug = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sections: Record<string, Sec> = {};
for (const chunk of raw.split(/^## /m).slice(1)) {
  const nl = chunk.indexOf('\n');
  const title = chunk.slice(0, nl === -1 ? undefined : nl).trim();
  sections[slug(title)] = { title, toks: tokenize(nl === -1 ? '' : chunk.slice(nl + 1)) };
}

/** Section by name; tolerant of small wording changes. */
export function section(...names: string[]): Sec | undefined {
  for (const n of names) {
    const k = slug(n);
    if (sections[k]) return sections[k];
    const hit = Object.keys(sections).find((s) => s.startsWith(k) || k.startsWith(s));
    if (hit) return sections[hit];
  }
  return undefined;
}

const of = (s: Sec | undefined, t: TokType) => s?.toks.filter((x) => x.type === t) ?? [];
export const items = (s?: Sec) => of(s, 'item');
export const list = (s?: Sec) => of(s, 'list').map((t) => t.text);
export const paras = (s?: Sec) => of(s, 'para').map((t) => t.text);
export const notes = (s?: Sec) => of(s, 'note').map((t) => t.text);
export const quotes = (s?: Sec) => of(s, 'quote');
export const kv = (s: Sec | undefined, key: string) => s?.toks.find((t) => t.type === 'kv' && t.key === key)?.text;

/** Split a "A · B · C" run into parts (only when there are 3+). */
export const dots = (s: string) => { const p = s.split(/\s+·\s+/); return p.length >= 3 ? p : [s]; };

// ---------- rendering ----------
const PH = /\[([^\]\n]+)\](?!\()/g;
export const isPlaceholder = (s?: string) => !s || /^\[[^\]]*\]$/.test(s.trim());

/** Markdown → HTML (inline by default), placeholders highlighted. */
export function md(src = '', block = false): string {
  const html = (block ? marked.parse(src, { async: false }) : marked.parseInline(src, { async: false })) as string;
  return html.replace(PH, '<mark class="ph">[$1]</mark>');
}

/** Plain text for meta/JSON-LD; placeholders removed. */
export const plain = (src = '') =>
  src.replace(PH, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`>#]/g, '').replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();

const booking = section('Booking links');
export const links = {
  airbnb: kv(booking, 'Airbnb') ?? '[Airbnb listing URL]',
  vrbo: kv(booking, 'VRBO') ?? '[VRBO listing URL]',
};
