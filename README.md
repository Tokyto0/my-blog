# Tokyto0的个人空间

这是一个个人博客与作品主页。Astro（把模板和文章转成网页的工具）在发布时生成网站。文章、个人资料和页面样式各自存放，平时发文只需要新增一篇 Markdown 文件。

## 在电脑上预览

安装 Node.js 22.12 或以上版本，然后在这个项目目录运行。

```powershell
npm ci
npm run dev
```

打开终端显示的网址，通常是 [http://localhost:4321/](http://localhost:4321/)。修改文章或样式后，开发预览会自动刷新。

## 在 GitHub 网页上发笔记

[发笔记指南和 Markdown 模板](docs/publishing-notes.md)包含三份可直接复制的模板，分别用于单篇文章、笔记本和章节文章。指南也说明了如何调整顺序、上传封面和检查发布结果。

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
3. 在 **Actions → 发布博客** 手动运行一次，或者向 `main` 推送一次修改。运行成功后，**Settings → Pages** 会显示站点地址。

发布流程在 `.github/workflows/deploy.yml`。个人主页地址和带仓库名前缀的地址都使用 GitHub Pages 提供的网址设置，页面内的链接会随之调整。以后可以直接在 GitHub 网页新增或编辑 Markdown，保存到 `main` 后网站会重新发布。

发布前可运行 `npm run build` 生成网站文件，再用 `npm run preview` 检查正式构建的效果。
