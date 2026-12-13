import { getCollection } from 'astro:content';
import { pathFor } from './site';

export async function publishedNotes() {
  const notes = await getCollection('notes', ({ data }) => !data.draft);
  return notes.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export function notePath(id: string) {
  return pathFor(`notes/${id.split('/').map(encodeURIComponent).join('/')}`);
}

export function displayDate(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll('-', '.');
}
