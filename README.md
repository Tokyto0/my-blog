# Tokyto0的个人空间

这是一个个人博客与作品主页。Astro（把模板和文章转成网页的工具）在发布时生成网站。文章、个人资料和页面样式各自存放，平时发文只需要新增一篇 Markdown 文件。

## 在电脑上预览

安装 Node.js 22.12 或以上版本，然后在这个项目目录运行。

```powershell
npm ci
npm run dev
```

打开终端显示的网址，通常是 [http://localhost:4321/](http://localhost:4321/)。修改文章或样式后，开发预览会自动刷新。

## 写一篇新笔记

在 `src/content/notes/` 新建一个文件，例如 `my-new-note.md`。文件名会用来生成文章网址，发布后尽量保持文件名不变。

```markdown
---
title: 今天学到的一个概念
summary: 写一两句摘要，用于首页和笔记列表。
date: "2026-12-13"
topic: 算法
---

这里写正文。
```

这份文件没有 `notebook` 属性，因此会归到「单篇文章」。首页按日期列出最近三篇，包含收录进笔记本的文章。尚未写完时，可以在顶部属性中加 `draft: true`，这篇就不会出现在列表，也不会有公开网页。若 GitHub 仓库是公开的，别人仍能读取其中的 Markdown 源文件。

公式用 `$...$` 和 `$$...$$`，本网站会自动排版。代码块可以写明语言，例如用 `cpp` 标记 C++ 代码。

正文用 `##`、`###` 写小节标题。文章页会自动把标题列进目录，读者点一下就能跳到对应的小节。

## 创建笔记本并收录文章

1. 在 `src/content/notebooks/` 新建 `networking.md`。文件名 `networking` 就是笔记本的标识，也是笔记本网址的最后一段。

   ```markdown
   ---
   title: 计算机网络
   summary: 从网络分层到可靠传输的学习笔记。
   chapters:
     - id: basics
       title: 基础概念
     - id: transport
       title: 传输层
   ---

   这里写笔记本介绍，可以留空。
   ```

2. 文章照常放在 `src/content/notes/`。要收进笔记本，在文章顶部的两个 `---` 之间添上这一段。

   ```yaml
   notebook:
     id: networking
     chapter: transport
     order: 10
   ```

   `id` 对应笔记本的文件名，`chapter` 对应章节的 `id`。章节按笔记本文件里的先后顺序排列，同一章节内按 `order` 从小到大排列。可以用 `10`、`20`、`30` 编号，方便插入新文章。

3. 用 `npm run dev` 打开「笔记」，确认新文章归到了正确章节。已有文章也可以加这段配置，文章文件名和网址都可以保留。删除文章的 `notebook` 配置，即可把它移回「单篇文章」。

## 设置封面与书架分组

- 把封面图片放到 `public/covers/`，再在文章顶部加上 `cover: covers/文件名.webp`。有封面的文章会显示图片和摘要，省略 `cover` 时只显示可点击的标题。
- 笔记本的顶部配置可填写 `category`，同一主题下的笔记本会摆在同一排书架上。也可以用 `tint` 选择 `moss`、`clay`、`slate` 或 `plum`，或者设置自己的 `cover`。

## 中英文切换与自动翻译

正文仍从 `src/content/notes/` 和 `src/content/notebooks/` 的中文 Markdown 开始。英文版使用同一个文章或笔记本编号，网址多一段 `/en/`。切换语言时会打开同一篇文章或同一个笔记本。

首次使用自动翻译前，在[百度翻译开放平台](https://api.fanyi.baidu.com/)的管理控制台开通 **通用文本翻译 API**（供程序调用的翻译接口），从开发者信息中复制 **APP ID**（开发者的识别编号）和 **密钥**（请求翻译时用来验证身份的凭据）。[百度接入文档](https://fanyi-api.baidu.com/product/113)

打开 [GitHub 仓库的 Actions Secrets](https://github.com/Tokyto0/my-blog/settings/secrets/actions)，用 **New repository secret** 分别添加两条仓库密钥。名称需与表格完全一致，值直接粘贴百度控制台中的内容。

| Name | Secret |
| --- | --- |
| `BAIDU_TRANSLATE_APP_ID` | 百度控制台里的 APP ID |
| `BAIDU_TRANSLATE_SECRET_KEY` | 同一个开发者账号显示的密钥 |

以后把中文文件提交并推送到 `main`，发布流程会翻译新增或正文有变化的文章、笔记本简介和章节名。脚本只把要翻译的文字发给翻译接口。代码、公式和链接从中文源文件保留，草稿也跳过。调整编号、配图或代码时，只要可翻译文字相同，就会复用原译文。

译文保存在自动维护的 `blog-translations` 分支，发布时会读取它。示例文章已有英文版，因此普通本地预览可以直接切换。如果缺少密钥或翻译服务暂时失败，英文地址仍能打开对应页面，并提示当前显示的是中文原文。修复设置后可在 **Actions → 发布博客** 重新运行。

## 更新资料和栏目

| 想修改什么 | 对应位置 |
| --- | --- |
| 站名、个人介绍、顶部导航 | `src/site.ts` |
| 经历、荣誉、项目、首页的个人档案入口 | `src/profile.ts` |
| 配色、字体、间距和悬停效果 | `src/styles/site.css` |
| 页眉、页脚和整个页面的共同结构 | `src/layouts/SiteLayout.astro` |
| 首页标题与银杏插图 | `src/pages/index.astro` |

如果以后要加「读书」栏目，可以在 `src/pages/` 新建 `reading.astro`，参考 `projects.astro` 套用现有页眉和页脚。然后在 `src/site.ts` 的 `navigation` 中添加 `{ label: '读书', path: 'reading' }`。原来的文章仍然走各自的网址。

## 发布到 GitHub Pages

1. 在 GitHub 创建仓库，把项目上传到 `main` 分支。
2. 打开仓库的 **Settings → Pages**，把 **Source** 选为 **GitHub Actions**（让 GitHub 自动执行构建和发布）。
3. 如果要启用新内容的自动翻译，先添加上一节的密钥。然后在 **Actions → 发布博客** 手动运行一次，或者向 `main` 推送一次修改。运行成功后，**Settings → Pages** 会显示站点地址。

发布流程在 `.github/workflows/deploy.yml`。个人主页地址和带仓库名前缀的地址都使用 GitHub Pages 提供的网址设置，页面内的链接会随之调整。以后可以直接在 GitHub 网页新增或编辑 Markdown，保存到 `main` 后网站会重新发布。

发布前可运行 `npm run build` 生成网站文件，再用 `npm run preview` 检查正式构建的效果。
