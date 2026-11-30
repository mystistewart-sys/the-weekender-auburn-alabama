/**
 * Photos live in /images. /images/photos.json picks the hero, the gallery
 * groups and order, and the alt text for every photo. Files not listed in
 * photos.json are not shown on the site.
 */
import type { ImageMetadata } from 'astro';
import manifest from '../../images/photos.json';

const files = import.meta.glob<{ default: ImageMetadata }>('/images/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true });
const byFile = new Map(Object.entries(files).map(([p, m]) => [p.split('/').pop()!, m.default]));

export interface Photo { file: string; room: string; alt: string; src: ImageMetadata }

const groupsRaw = (manifest.groups as { room: string; photos: Record<string, string> }[]);

export const groups: [string, Photo[]][] = groupsRaw.map((g) => [
  g.room,
  Object.entries(g.photos).flatMap(([file, alt]) => {
    const src = byFile.get(file);
    if (!src) { console.warn(`⚠  photos.json lists ${file}, but it is not in /images`); return []; }
    return [{ file, room: g.room, alt, src }];
  }),
]);

export const photos: Photo[] = groups.flatMap(([, ps]) => ps);
export const hero: Photo | undefined = photos.find((p) => p.file === manifest.hero) ?? photos[0];

/** Gallery groups in manifest order (hero stays in the gallery too). */
export const byRoom = () => groups.filter(([, ps]) => ps.length);
