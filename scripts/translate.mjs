import { createHash, randomInt } from 'node:crypto';
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { dump, load, JSON_SCHEMA } from 'js-yaml';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);
const containsChinese = /\p{Script=Han}/u;
const punctuation = new Map(Object.entries({
  '。': '.', '，': ',', '、': ', ', '：': ':', '；': ';', '！': '!', '？': '?',
  '（': '(', '）': ')', '「': '“', '」': '”', '《': '“', '》': '”',
}));
const documentKinds = ['notes', 'notebooks'];
const storePath = '.translation-store.json';
const baiduQueryLimit = 6000;

function visit(node, callback) {
  callback(node);
  for (const child of node.children ?? []) visit(child, callback);
}

function untouchedSyntax(markdown) {
  const fragments = [];
  visit(parser.parse(markdown), (node) => {
    if (['code', 'inlineCode', 'math', 'inlineMath', 'html'].includes(node.type)) {
      fragments.push([node.type, markdown.slice(node.position.start.offset, node.position.end.offset)]);
    } else if (['link', 'image', 'definition'].includes(node.type)) {
      fragments.push([node.type, node.url, node.title]);
    }
  });
  return JSON.stringify(fragments);
}

export function translationPlan(markdown, key) {
  const header = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(markdown);
  if (!header) throw new Error(key + ' 缺少 Markdown 顶部配置。');
  const data = load(header[1], { schema: JSON_SCHEMA });
  if (!data || typeof data !== 'object') throw new Error(key + ' 的顶部配置有误。');

  const body = markdown.slice(header[0].length);
  const fields = [];
  const edits = [];
  const fragments = [];
  function addField(owner, key) {
    if (typeof owner[key] !== 'string' || !containsChinese.test(owner[key])) return;
    fields.push({ owner, key, index: fragments.length });
    fragments.push(owner[key]);
  }

  for (const key of ['title', 'summary', 'topic', 'category']) addField(data, key);
  for (const chapter of data.chapters ?? []) addField(chapter, 'title');

  visit(parser.parse(body), (node) => {
    if (node.type !== 'text') return;
    const { start, end } = node.position;
    if (containsChinese.test(node.value)) {
      edits.push({ start: start.offset, end: end.offset, source: node.value, index: fragments.length });
      fragments.push(node.value.trim().replace(/\r\n/g, '\n'));
    } else {
      const normalized = [...node.value].map((character) => punctuation.get(character) ?? character).join('');
      if (normalized !== node.value) {
        edits.push({ start: start.offset, end: end.offset, source: node.value, punctuation: normalized });
      }
    }
  });

  const hash = createHash('sha256').update(JSON.stringify(fragments)).digest('hex');
  return { key, hash, data, body, fields, edits, fragments };
}

function plainMarkdown(text) {
  return text.replace(/[-\\!#$%&()*+.<=>?[\]^_{|}~]/g, '\\$&').replaceAll('`', '\\`');
}

export function renderTranslation(plan, translations) {
  if (!Array.isArray(translations) || translations.length !== plan.fragments.length ||
      translations.some((text) => typeof text !== 'string' || !text.trim() || /[\r\n]/.test(text))) {
    throw new Error(plan.key + ' 返回的译文数量或格式不正确。');
  }

  let body = plan.body;
  for (const edit of [...plan.edits].reverse()) {
    const { start, end, source } = edit;
    const value = (edit.punctuation ?? translations[edit.index]).trim();
    let leading = source.match(/^\s*/)[0];
    let trailing = source.match(/\s*$/)[0];
    const inlineDelimiter = ['$', '`'];
    if (inlineDelimiter.includes(plan.body[start - 1])) {
      if (/^[,.;:!?)]/.test(value)) leading = '';
      else if (!leading) leading = ' ';
    }
    if (inlineDelimiter.includes(plan.body[end]) && !trailing && /[\w,;:.!?]$/.test(value)) trailing = ' ';
    const translation = leading + plainMarkdown(value) + trailing;
    body = body.slice(0, start) + translation + body.slice(end);
  }
  if (untouchedSyntax(body) !== untouchedSyntax(plan.body)) {
    throw new Error(plan.key + ' 的代码、公式或链接在翻译后发生变化。');
  }

  const data = structuredClone(plan.data);
  for (const { owner, key, index } of plan.fields) {
    const target = owner === plan.data ? data : data.chapters[plan.data.chapters.indexOf(owner)];
    target[key] = translations[index].trim();
  }
  return '---\n' + dump(data, { lineWidth: -1 }) + '---\n' + body;
}

function splitBaiduText(fragment) {
  // 百度用换行分隔各段，先折叠段内换行，再按 UTF-8 字节数切分。
  const text = fragment.replace(/\s+/g, ' ').trim();
  if (Buffer.byteLength(text) <= baiduQueryLimit) return [text];

  const parts = [];
  let part = '';
  let bytes = 0;
  for (const character of text) {
    const size = Buffer.byteLength(character);
    if (bytes + size > baiduQueryLimit) {
      parts.push(part.trim());
      part = '';
      bytes = 0;
    }
    part += character;
    bytes += size;
  }
  if (part.trim()) parts.push(part.trim());
  return parts;
}

function createBaiduTranslator(appid, secretKey) {
  let nextRequestAt = 0;

  async function translateBatch(lines) {
    const wait = nextRequestAt - performance.now();
    if (wait > 0) await delay(Math.ceil(wait));
    nextRequestAt = performance.now() + 1100;

    const q = lines.join('\n');
    const salt = String(randomInt(2 ** 31));
    const sign = createHash('md5').update(appid + q + salt + secretKey, 'utf8').digest('hex');
    const response = await fetch('https://fanyi-api.baidu.com/api/trans/vip/translate', {
      method: 'POST',
      body: new URLSearchParams({ q, from: 'zh', to: 'en', appid, salt, sign }),
      signal: AbortSignal.timeout(90_000),
      redirect: 'error',
    });
    if (!response.ok) throw new Error('百度翻译接口返回 HTTP ' + response.status);

    const result = await response.json().catch(() => {
      throw new Error('百度翻译返回了无法读取的结果。');
    });
    if (result?.error_code != null) {
      const code = String(result.error_code);
      throw new Error(/^\d{5}$/.test(code) ? '百度翻译错误码 ' + code + '。' : '百度翻译返回错误。');
    }
    if (!Array.isArray(result?.trans_result) || result.trans_result.length !== lines.length ||
        result.trans_result.some((item, index) => item?.src !== lines[index] ||
          typeof item.dst !== 'string' || !item.dst.trim())) {
      throw new Error('百度翻译的返回结果与原文段落不匹配。');
    }
    return result.trans_result.map(({ dst }) => dst.replace(/\s+/g, ' ').trim());
  }

  return async (fragments) => {
    const translations = fragments.map(() => []);
    let batch = [];
    let bytes = 0;
    async function flush() {
      if (!batch.length) return;
      const result = await translateBatch(batch.map(({ text }) => text));
      batch.forEach(({ index }, part) => translations[index].push(result[part]));
      batch = [];
      bytes = 0;
    }

    for (const [index, fragment] of fragments.entries()) {
      for (const text of splitBaiduText(fragment)) {
        const size = Buffer.byteLength(text);
        if (bytes + 1 + size > baiduQueryLimit || batch.length >= 48) await flush();
        bytes += size + (batch.length ? 1 : 0);
        batch.push({ index, text });
      }
    }
    await flush();
    return translations.map((parts) => parts.join(' '));
  };
}

async function markdownFiles(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true }).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const name = prefix + entry.name;
    if (entry.isDirectory()) files.push(...await markdownFiles(join(directory, entry.name), name + '/'));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(name);
  }
  return files.sort();
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

async function writeChanged(path, text) {
  if (await readFile(path, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  }) === text) return;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text, 'utf8');
}

async function main() {
  const online = process.argv.includes('--online');
  const appid = process.env.BAIDU_TRANSLATE_APP_ID?.trim();
  const secretKey = process.env.BAIDU_TRANSLATE_SECRET_KEY?.trim();
  const translate = online && appid && secretKey ? createBaiduTranslator(appid, secretKey) : null;
  const seeds = await readJson('src/translations/seed.json');
  const store = await readJson(storePath);
  let translated = 0;
  let reused = 0;
  let pending = 0;

  for (const kind of documentKinds) {
    const source = join('src/content', kind);
    const output = join('.translated', kind);
    await mkdir(output, { recursive: true });
    const current = new Set();

    for (const file of await markdownFiles(source)) {
      const key = kind + '/' + file;
      const plan = translationPlan(await readFile(join(source, file), 'utf8'), key);
      if (plan.data.draft === true) continue;
      const saved = [store[key], seeds[key]].find((entry) => entry?.hash === plan.hash);
      let translations = plan.fragments.length ? saved?.translations : [];
      if (!translations && translate) {
        try {
          translations = await translate(plan.fragments);
          const english = renderTranslation(plan, translations);
          await writeChanged(join(output, file), english);
          store[key] = { hash: plan.hash, translations };
          current.add(file);
          translated++;
          continue;
        } catch (error) {
          translations = undefined;
          console.warn('::warning::' + key + ' 翻译待重试。' + error.message);
        }
      }
      if (!translations) {
        pending++;
        continue;
      }
      await writeChanged(join(output, file), renderTranslation(plan, translations));
      current.add(file);
      reused++;
    }

    for (const file of await markdownFiles(output)) {
      if (!current.has(file)) await unlink(join(output, file));
    }
  }

  if (online) await writeChanged(storePath, JSON.stringify(store, null, 2) + '\n');
  if (online && pending && !translate) {
    console.warn('::warning::请同时设置 BAIDU_TRANSLATE_APP_ID 和 BAIDU_TRANSLATE_SECRET_KEY 以翻译尚无英文版的文章。');
  }
  console.log('English content:', translated + ' translated,', reused + ' reused,', pending + ' pending.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
