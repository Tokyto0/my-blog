# 在 GitHub 网页上发笔记

单篇文章和章节文章都放在 `src/content/notes/`。文章顶部有 `notebook` 设置时，就会进入指定笔记本的章节。每个笔记本另外用 `src/content/notebooks/` 里的一个文件定义章节。

## 网页上的通用操作

打开下文给出的目录，点击 **Add file → Create new file**。在文件名框里填文件名，复制模板代码块内的内容，从第一行 `---` 开始粘贴，再替换示例文字和日期。点击 **Commit changes…**（保存到 Git 历史），填写提交说明并保存到 `main`。修改已有文件时，打开文件后点击右上角的铅笔图标，再按相同方式保存。[GitHub 新建文件说明](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files) · [编辑文件说明](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files)

保存后在 [Actions → 发布博客](https://github.com/Tokyto0/my-blog/actions/workflows/deploy.yml) 等本次运行变绿，再打开网站的[笔记页](https://tokyto0.github.io/my-blog/notes/)检查结果。建议文件名使用小写英文和短横线，例如 `my-new-note.md`。文件名决定网址，发布后改名会改变网址。

## 1. 发单篇文章

在[文章目录](https://github.com/Tokyto0/my-blog/tree/main/src/content/notes)新建 `my-new-note.md`，粘贴下面的模板。提交后，文章会出现在「单篇文章」。

```markdown
---
title: "今天学到的一个概念"
summary: "用一两句话概括这篇文章。"
date: "2026-12-14"
topic: "学习笔记"
tags: ["Python", "基础语法"]
---

## 今天学到了什么

用自己的话写一遍。

## 一个例子

写下例子、代码或公式。
```

`topic`（文章主题）会自动作为一个标签，`tags` 可以省略，也可以像模板一样加多个标签。「笔记 → 单篇文章」可以点击标签，或输入标签关键词来筛选。要给旧文章加标签，到文件顶部补一行 `tags` 即可。

用 `##`、`###` 写小节标题，网站会用它们生成文章目录。行内公式用 `$...$`，独立公式用 `$$...$$`。暂时只想提交草稿时，可以在顶部两个 `---` 之间加 `draft: true`。网站会跳过草稿，公开仓库里的源文件仍然可以被别人看到。

## 2. 创建笔记本

在[笔记本目录](https://github.com/Tokyto0/my-blog/tree/main/src/content/notebooks)新建 `networking.md` 并先提交它。这里的 `networking` 是笔记本编号，接下来会在文章里用到。章节编号用小写英文或数字，中间可以用短横线分隔，例如 `transport-layer`。同一本里的章节编号不能重复，章节标题可以写中文。

```markdown
---
title: "计算机网络"
summary: "从网络分层到可靠传输的学习笔记。"
category: "网络基础"
tint: slate
chapters:
  - id: basics
    title: "基础概念"
  - id: transport
    title: "传输层"
---

这里可以写笔记本简介，也可以留空。
```

## 3. 把文章放进指定章节

还是在[文章目录](https://github.com/Tokyto0/my-blog/tree/main/src/content/notes)新建文章，例如 `tcp-basics.md`。下面的配置会把它放进「计算机网络 → 传输层」。如果文章已经存在，用铅笔编辑原文件，在顶部两个 `---` 之间加上 `notebook` 这四行，原有文章链接可以继续使用。

```markdown
---
title: "TCP 基础"
summary: "记录 TCP 建立连接的过程。"
date: "2026-12-14"
topic: "计算机网络"
tags: ["TCP", "传输层"]
notebook:
  id: networking
  chapter: transport
  order: 10
---

## TCP 解决了什么问题

在这里写正文。
```

| 要做什么 | 改哪里 |
| --- | --- |
| 放到另一个笔记本 | 改文章的 `notebook.id`，填目标笔记本文件名，省略 `.md`。同时把 `chapter` 改成目标笔记本里的章节编号。 |
| 放到同一本的其他章节 | 改文章的 `notebook.chapter`，填笔记本文件里对应章节的 `id`。 |
| 调整同一章节的文章顺序 | 改文章的 `notebook.order`。使用正整数，数字越小越靠前。可以用 `10`、`20`、`30` 留出间隔，插到前两篇之间时填 `15`。 |
| 调整章节顺序 | 在笔记本文件的 `chapters` 下，把整个章节条目往上或往下移，保留每个章节原来的 `id`。 |
| 移回「单篇文章」 | 删除文章顶部的整段 `notebook` 设置。 |

添加新章节时，先提交笔记本文件里的章节，再提交引用它的文章。编号填错时，打开失败的「发布博客」运行记录，找到 `npm run build` 查看报错。

## 在 Obsidian 插入正文图片

在 Obsidian 粘贴图片后，可以保留 `![[截图.png]]` 或 `![[截图.png|564]]` 的写法，`564` 表示显示宽度。提交文章时，把当前库 `附件/` 里的对应图片一起提交。即使附件目录名有中文、图片文件名有空格，博客也能在构建时找到图片。

如果碰到同名图片，可以在链接里写出目录，比如 `![[附件/网络/握手截图.png]]`。文件缺失、大小写拼错或有多个同名文件时，「发布博客」会在报错里列出文章、行号和图片名。

GitHub 仓库的 Markdown 预览可以使用标准写法 `![图片说明](附件/截图.png)`。博客同时接受这两种写法。 [GitHub 图片语法](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#images)

## 给笔记本换封面

1. 准备一张竖图，建议约 **600 × 760 像素**。把插画放在中下方，给顶部标题留一些空间。支持 WebP、PNG、JPG、JPEG 和 AVIF。
2. 到[封面图片目录](https://github.com/Tokyto0/my-blog/tree/main/public/covers)，点 **Add file → Upload files**，上传图片并提交到 `main`。[GitHub 上传文件说明](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository#adding-a-file-to-a-repository-on-github)
3. 编辑笔记本文件，在顶部两个 `---` 之间加上 `cover: covers/实际文件名.webp`。把文件名和扩展名换成刚才上传的，路径从 `covers/` 开始。网站会把笔记本标题放到封面上，并绘制书页和书签。

`category` 相同的笔记本排在同一组书架上。`tint` 可用 `moss`（苔绿）、`clay`（陶棕）、`slate`（灰蓝）或 `plum`（梅紫）设置书签和默认封面的颜色。可以参考已有的[「查找算法入门」](../src/content/notebooks/search-algorithms.md)和[「网页访问手记」](../src/content/notebooks/web-basics.md)。

单篇文章和章节文章也能填写同样的 `cover` 设置。文章列表总会显示标题、日期和标签，有封面时还会显示图片和摘要。
