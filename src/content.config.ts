import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { withObsidianAttachmentDigest } from '../scripts/obsidian-images.mjs';

const chapterId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const cover = z.string().regex(/^(?:https:\/\/[^\s]+|\/?covers\/(?:[^/\s.][^/\s]*\/)*[^/\s]+\.(?:webp|png|jpe?g|avif))$/i).optional();

const notebookSchema = z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    category: z.string().min(1).optional(),
    tint: z.enum(['moss', 'clay', 'slate', 'plum']).default('moss'),
    cover,
    chapters: z.array(z.object({
      id: chapterId,
      title: z.string().min(1),
    })).min(1).refine(
      (chapters) => new Set(chapters.map(({ id }) => id)).size === chapters.length,
      '同一个笔记本里的章节编号不能重复。',
    ),
});

const noteSchema = z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    topic: z.string(),
    tags: z.array(z.string().trim().min(1)).default([]),
    draft: z.boolean().default(false),
    cover,
    notebook: z.object({
      id: reference('notebooks'),
      chapter: chapterId,
      order: z.number().int().positive(),
    }).optional(),
});

const notesBase = './src/content/notes';
const notebooksBase = './src/content/notebooks';

export const collections = {
  notes: defineCollection({
    loader: withObsidianAttachmentDigest(
      glob({ pattern: ['**/*.md', '!**/template/**', '!**/.obsidian/**'], base: notesBase }),
      notesBase,
    ),
    schema: noteSchema,
  }),
  notebooks: defineCollection({
    loader: withObsidianAttachmentDigest(glob({ pattern: '*.md', base: notebooksBase }), notebooksBase),
    schema: notebookSchema,
  }),
};
