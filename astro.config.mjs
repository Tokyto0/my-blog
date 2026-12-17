import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { createObsidianImages } from './scripts/obsidian-images.mjs';

const obsidian = createObsidianImages(new URL('./', import.meta.url));

export default defineConfig({
  site: process.env.PAGES_ORIGIN || undefined,
  base: process.env.PAGES_BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [obsidian.integration],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, ...obsidian.remarkPlugins],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: { theme: 'one-dark-pro' },
  },
});
