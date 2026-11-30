/**
 * Photos live in /images, named by room: e.g. hero.jpg, living-room-1.jpg,
 * kitchen-2.jpg, primary-bedroom-1.jpg, primary-bath.jpg.
 * Room = filename minus trailing number. "hero" is used for the hero/OG image.
 * Optional alt text: /images/alt.json  { "kitchen-1.jpg": "Quartz island…" }
 */
import type { ImageMetadata } from 'astro';
import fs from 'node:fs';

const files = import.meta.glob<{ default: ImageMetadata }>('/images/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true });

let altMap: Record<string, string> = {};
try { altMap = JSON.parse(fs.readFileSync('images/alt.json', 'utf8')); } catch {}

export interface Photo { file: string; room: string; alt: string; src: ImageMetadata }

const title = (s: string) => s.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim();

export const photos: Photo[] = Object.entries(files)
  .map(([p, mod]) => {
    const file = p.split('/').pop()!;
    const base = file.replace(/\.[^.]+$/, '');
    const room = title(base.replace(/[-_ ]?\d+$/, ''));
    return { file, room, src: mod.default, alt: altMap[file] || `${room} at The Weekender Auburn` };
  })
  .sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }));

export const hero = photos.find((p) => /^hero/i.test(p.file)) ?? photos[0];

/** Gallery photos grouped by room, in first-seen order (hero excluded). */
export function byRoom(order: string[] = []) {
  const groups = new Map<string, Photo[]>();
  for (const p of photos) {
    if (p === hero && /^hero/i.test(p.file)) continue;
    if (!groups.has(p.room)) groups.set(p.room, []);
    groups.get(p.room)!.push(p);
  }
  const rank = (r: string) => { const i = order.findIndex((o) => r.toLowerCase().includes(o)); return i === -1 ? 99 : i; };
  return [...groups.entries()].sort((a, b) => rank(a[0]) - rank(b[0]));
}
