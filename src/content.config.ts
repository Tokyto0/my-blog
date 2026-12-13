import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const chapterId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const notebooks = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notebooks' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    chapters: z.array(z.object({
      id: chapterId,
      title: z.string().min(1),
    })).min(1).refine(
      (chapters) => new Set(chapters.map(({ id }) => id)).size === chapters.length,
      '同一个笔记本里的章节编号不能重复。',
    ),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    topic: z.string(),
    draft: z.boolean().default(false),
    notebook: z.object({
      id: reference('notebooks'),
      chapter: chapterId,
      order: z.number().int().positive(),
    }).optional(),
  }),
});

export const collections = { notes, notebooks };
