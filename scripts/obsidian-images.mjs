import { readdir, readFile } from 'node:fs/promises';
import { basename, dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createMarkdownProcessor, parseFrontmatter } from '@astrojs/markdown-remark';
import wikiLink from '@flowershow/remark-wiki-link';

const imageExtension = /\.(?:avif|gif|jpe?g|png|svg|tiff|webp)$/i;
const relativePath = (from, to) => relative(from, to).split(sep).join('/');
const isIgnored = (name) => name.startsWith('.') || name === 'template';

function isInside(directory, path) {
  const location = relative(directory, path);
  return location !== '..' && !location.startsWith('..' + sep) && !isAbsolute(location);
}

async function readVault(directory) {
  const files = [];
  for (const item of await readdir(directory, { withFileTypes: true })) {
    if (isIgnored(item.name)) continue;
    const path = resolve(directory, item.name);
    if (item.isDirectory()) files.push(...await readVault(path));
    else if (item.isFile()) files.push(path);
  }
  return files;
}

export function withObsidianAttachmentDigest(loader, base) {
  return {
    ...loader,
    async load(context) {
      const vault = fileURLToPath(new URL(base, context.config.root));
      const attachmentPaths = (await readVault(vault))
        .filter((path) => imageExtension.test(path))
        .map((path) => relativePath(vault, path))
        .sort();
      const attachmentDigest = context.generateDigest({ attachmentPaths });
      const watcher = context.watcher && {
        add: context.watcher.add.bind(context.watcher),
        on(event, listener) {
          context.watcher.on(event, (path) => {
            // Astro's development watcher matches each glob separately.
            if (isInside(vault, path) && !relativePath(vault, path).split('/').some(isIgnored)) {
              listener(path);
            }
          });
        },
      };

      // A short Wiki link can point to a new location even when the note text is unchanged.
      await loader.load({
        ...context,
        watcher,
        generateDigest: (content) => typeof content === 'string' && content.includes('![[')
          ? context.generateDigest({ content, attachmentDigest })
          : context.generateDigest(content),
      });
    },
  };
}

function* wikiNodes(parent) {
  for (const [index, node] of (parent.children ?? []).entries()) {
    if (node.type === 'wikiLink' || node.type === 'embed') yield { node, parent, index };
    else yield* wikiNodes(node);
  }
}

function resolveAttachment(target, article, vault, images, fail) {
  if (isAbsolute(target) || /^[a-z][a-z\d+.-]*:/i.test(target)) {
    return fail('图片需使用当前 Obsidian 库内的路径');
  }
  const link = target.replaceAll('\\', '/');
  const direct = [resolve(dirname(article), link)];
  if (!link.startsWith('./') && !link.startsWith('../')) direct.push(resolve(vault, link));
  for (const candidate of direct) {
    if (images.includes(candidate)) return candidate;
  }

  if (!link.includes('/')) {
    const matches = images.filter((path) => basename(path) === link);
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) {
      return fail(`有多个同名附件，请在链接中写出目录（${matches.map((path) => relativePath(vault, path)).sort().join('、')}）`);
    }
  }
  return fail('找不到附件，请检查文件路径、文件名和大小写，并确认图片已随笔记提交');
}

export function createObsidianImages(projectRoot) {
  const root = fileURLToPath(projectRoot);
  const vaults = ['notes', 'notebooks'].map((name) => ({
    name,
    path: resolve(root, 'src/content', name),
  }));
  // A build shares one fresh inventory. During development each note sees the current vault.
  const buildFiles = new Map();
  const filesIn = (vault) => buildFiles.get(vault.path) ?? readVault(vault.path);

  const remarkObsidianImages = () => async (tree, file) => {
    if (!file.path) return;
    const article = resolve(root, file.path);
    const vault = vaults.find(({ path }) => isInside(path, article));
    if (!vault) return;

    const source = String(file.value);
    let images;
    for (const { node, parent, index } of wikiNodes(tree)) {
      const image = node.type === 'embed' && imageExtension.test(node.value);
      if (!image || (vault.name === 'notes' && file.data.astro?.frontmatter?.draft === true)) {
        const { start, end } = node.position;
        parent.children[index] = { type: 'text', value: source.slice(start.offset, end.offset) };
        continue;
      }
      images ??= (await filesIn(vault)).filter((path) => imageExtension.test(path));
      const fail = (reason) => file.fail(
        `${relativePath(root, article)}:${node.position.start.line} ${reason}「${node.value}」`,
        node.position,
      );
      const target = resolveAttachment(node.value, article, vault.path, images, fail);
      const properties = node.data?.hProperties;
      const alias = node.data?.alias;
      const size = /^(\d+)(?:x(\d+))?$/.exec(alias ?? '');
      const width = Number(properties?.['data-fs-width'] ?? size?.[1]);
      const height = Number(properties?.['data-fs-height'] ?? size?.[2]);
      const dimensions = {};
      if (Number.isSafeInteger(width) && width > 0) dimensions.width = width;
      if (Number.isSafeInteger(height) && height > 0) dimensions.height = height;

      parent.children[index] = {
        type: 'image',
        url: encodeURI(relativePath(dirname(article), target)),
        alt: (!size && alias) || basename(target, extname(target)),
        data: { hProperties: dimensions },
        position: node.position,
      };
    }
  };
  const remarkPlugins = [wikiLink, remarkObsidianImages];

  const integration = {
    name: 'obsidian-image-check',
    hooks: {
      'astro:config:setup': async ({ command }) => {
        if (command !== 'build') return;

        for (const vault of vaults) buildFiles.set(vault.path, readVault(vault.path));
        const renderer = await createMarkdownProcessor({ syntaxHighlight: false, remarkPlugins });
        // The collection loader reports render errors and continues, so validate before it runs.
        for (const vault of vaults) {
          for (const article of await filesIn(vault)) {
            if (!article.endsWith('.md')) continue;
            if (vault.name === 'notebooks' && dirname(article) !== vault.path) continue;
            const source = await readFile(article, 'utf8');
            if (!source.includes('![[')) continue;
            const { content, frontmatter } = parseFrontmatter(source, {
              frontmatter: 'empty-with-lines',
            });
            await renderer.render(content, { fileURL: pathToFileURL(article), frontmatter });
          }
        }
      },
    },
  };

  return { integration, remarkPlugins };
}
