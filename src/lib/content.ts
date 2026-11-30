/**
 * Loads /content/content.md (falls back to content.template.md) and splits it
 * into sections (## headings) and items (### headings). Copy is rendered
 * verbatim; [bracketed] placeholders are wrapped in <mark class="ph">.
 */
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const dir = path.resolve('content');
const real = path.join(dir, 'content.md');
const file = fs.existsSync(real) ? real : path.join(dir, 'content.template.md');
export const usingTemplate = file !== real;

const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

// --- front matter (simple key: value) ---
const fm: Record<string, string> = {};
let body = raw;
const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n/);
if (fmMatch) {
  body = raw.slice(fmMatch[0].length);
  for (const line of fmMatch[1].split('\n')) {
    const m = line.match(/^([\w-]+):\s*(.*)$/);
    if (m) fm[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '');
  }
}
body = body.replace(/<!--[\s\S]*?-->/g, '');

const PH = /\[([^\]\n]+)\](?!\()/g;
const placeholders = new Set<string>();

export const isPlaceholder = (s?: string) => !s || /^\[[^\]]*\]$/.test(s.trim());

/** Markdown → HTML with placeholders highlighted. */
export function md(src: string, inline = false): string {
  for (const m of src.matchAll(PH)) placeholders.add(m[0]);
  const html = (inline ? marked.parseInline(src, { async: false }) : marked.parse(src, { async: false })) as string;
  return html.replace(PH, '<mark class="ph">[$1]</mark>');
}

/** Plain text (for meta tags / JSON-LD). */
export const plain = (src: string) =>
  src.replace(/[*_`>#]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();

export interface Item { title: string; titleHtml: string; body: string; html: string }
export interface Section { title: string; intro: string; introHtml: string; items: Item[] }

const slug = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const sections: Record<string, Section> = {};
for (const chunk of body.split(/^## /m).slice(1)) {
  const nl = chunk.indexOf('\n');
  const title = chunk.slice(0, nl === -1 ? undefined : nl).trim();
  const rest = nl === -1 ? '' : chunk.slice(nl + 1);
  const parts = rest.split(/^### /m);
  const intro = parts[0].trim();
  const items = parts.slice(1).map((p) => {
    const n = p.indexOf('\n');
    const t = p.slice(0, n === -1 ? undefined : n).trim();
    const b = n === -1 ? '' : p.slice(n + 1).trim();
    return { title: t, titleHtml: md(t, true), body: b, html: md(b) };
  });
  sections[slug(title)] = { title, intro, introHtml: md(intro), items };
}

/** Get a section by name (tolerant of wording, e.g. "Who it's for"). */
export function section(...names: string[]): Section | undefined {
  for (const n of names) {
    const k = slug(n);
    if (sections[k]) return sections[k];
    const hit = Object.keys(sections).find((s) => s.startsWith(k) || k.startsWith(s));
    if (hit) return sections[hit];
  }
  return undefined;
}

export const item = (s: Section | undefined, name: string) =>
  s?.items.find((i) => slug(i.title).startsWith(slug(name)));

export const links = {
  airbnb: fm.airbnb_url || '[Airbnb listing URL]',
  vrbo: fm.vrbo_url || '[VRBO listing URL]',
};
export const frontmatter = fm;

/** Call at end of build to list unfilled placeholders. */
export function reportPlaceholders() {
  if (usingTemplate) console.warn('\n⚠  content/content.md not found — rendering the TEMPLATE.');
  if (placeholders.size) console.warn(`⚠  ${placeholders.size} unfilled placeholder(s):\n   ` + [...placeholders].join('\n   '));
}
