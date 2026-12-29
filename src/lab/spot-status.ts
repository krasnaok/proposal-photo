// How ready a location page is (owner 2026-12-28): green = text and own photos are both done,
// yellow = one of the two, red = neither. Counted from the spot file on every build, nothing to tick by hand.
import type { Spot } from '../lib/content';

export type Status = 'ready' | 'half' | 'todo';
export interface SpotStatus { status: Status; left: string[] }

/** Own photos in the gallery, at least. */
const MIN_PHOTOS = 6;
const own = (src?: string) => !!src && !src.startsWith('/images/draft/');
const isNote = (s?: string) => !!s && s.includes('[[');
/** A real photo description: English words, not a draft note or a few random letters. */
const described = (alt?: string) => !!alt && !isNote(alt) && /[a-z]{3,}.*\s/i.test(alt);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Every [[draft note]] in the texts; photo descriptions and photo notes are counted separately. */
function notes(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return key === 'alt' || key === 'cover_note' || key === 'photos_note' ? [] : [...value.matchAll(/\[\[([\s\S]*?)\]\]/g)].map((m) => m[1]);
  if (Array.isArray(value)) return value.flatMap((v) => notes(v, key));
  if (value && typeof value === 'object' && !(value instanceof Date)) return Object.entries(value).flatMap(([k, v]) => notes(v, k));
  return [];
}

export function spotStatus(spot: Spot): SpotStatus {
  const d = spot.data;
  const gallery = d.photos.filter((p) => own(p.src));
  const samples = d.points.filter((p) => !own(p.photo.src)).length;
  const photosDone = own(d.cover?.src) && gallery.length >= MIN_PHOTOS && gallery.length === d.photos.length && !samples;

  const photos = [d.cover, ...d.photos, ...d.points.map((p) => p.photo)].filter((p) => p && own(p.src));
  const noAlt = photos.filter((p) => !described(p!.alt)).length;
  const unnamed = d.points.filter((p) => isNote(p.title) || isNote(p.text)).length;
  const { points: _points, ...rest } = d;
  const questions = [...notes(rest), ...notes(spot.body ?? '')];
  // Yellow notes under the cover and the gallery stay on the page after the samples are replaced
  const oldNotes = photosDone && (isNote(d.cover_note) || isNote(d.photos_note));
  const textDone = !noAlt && !unnamed && !questions.length && !oldNotes;

  const left: string[] = [];
  if (!photosDone) left.push(photos.length ? 'more own photos' : 'own photos');
  if (unnamed) left.push(`text for ${plural(unnamed, 'place', 'places')} at the spot`);
  if (noAlt) left.push(plural(noAlt, 'photo description', 'photo descriptions'));
  if (oldNotes) left.push('clear the yellow photo notes');
  left.push(...questions.map((q) => q.replace(/^Owner:\s*/, 'Eugene to ')));
  return { status: photosDone && textDone ? 'ready' : photosDone || textDone ? 'half' : 'todo', left };
}
