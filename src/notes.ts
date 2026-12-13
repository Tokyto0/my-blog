import { getCollection, type CollectionEntry } from 'astro:content';
import { pathFor, type Locale } from './site';

export async function publishedNotes() {
  const notes = await getCollection('notes', ({ data }) => !data.draft);
  return notes.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

type Note = CollectionEntry<'notes'>;

export interface Notebook {
  entry: CollectionEntry<'notebooks'>;
  chapters: { id: string; title: string; notes: Note[] }[];
}

export async function noteLibrary() {
  const [notes, entries] = await Promise.all([publishedNotes(), getCollection('notebooks')]);
  const notebooks = new Map<string, Notebook>();

  for (const entry of entries) {
    notebooks.set(entry.id, {
      entry,
      chapters: entry.data.chapters.map((chapter) => ({ ...chapter, notes: [] })),
    });
  }

  for (const note of notes) {
    const placement = note.data.notebook;
    if (!placement) continue;
    const notebook = notebooks.get(placement.id.id);
    const chapter = notebook?.chapters.find(({ id }) => id === placement.chapter);
    if (!chapter) {
      throw new Error(`笔记「${note.data.title}」找不到笔记本「${placement.id.id}」的章节「${placement.chapter}」。`);
    }
    chapter.notes.push(note);
  }

  const notebookList = [...notebooks.values()];
  for (const { chapters } of notebookList) {
    for (const chapter of chapters) {
      chapter.notes.sort((a, b) => a.data.notebook!.order - b.data.notebook!.order || a.id.localeCompare(b.id));
    }
  }

  return { notes, notebooks, notebookList: notebookList.sort((a, b) => a.entry.id.localeCompare(b.entry.id)) };
}

export async function englishNotesById(locale: Locale) {
  return new Map(locale === 'en' ? (await getCollection('englishNotes')).map((entry) => [entry.id, entry.data]) : []);
}

export async function englishNotebooksById(locale: Locale) {
  return new Map(locale === 'en' ? (await getCollection('englishNotebooks')).map((entry) => [entry.id, entry.data]) : []);
}

export function notePath(id: string, locale: Locale = 'zh') {
  return pathFor(`notes/${id.split('/').map(encodeURIComponent).join('/')}`, locale);
}

export function notebookPath(id: string, locale: Locale = 'zh') {
  return pathFor(`notebooks/${encodeURIComponent(id)}`, locale);
}

export function displayDate(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll('-', '.');
}
