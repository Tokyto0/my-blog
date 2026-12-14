---
title: 用 Git 记录一次修改
summary: 从查看改动到创建提交，走一遍保存版本的基本流程。
date: "2026-12-11"
topic: 开发工具
tags: ["Git", "版本控制"]
---

Git（用来记录文件修改历史的工具）把一次保存下来的版本称为提交。

## 查看这次改动

假设刚刚修正了 `README.md` 里的启动命令，可以先看看改了什么。

```bash
git status
git diff -- README.md
```

## 暂存并提交

确认差异后，把这份文件放入暂存区（下一次提交准备保存的文件版本）。再查看一遍已经暂存的内容，最后创建提交。

```bash
git add README.md
git diff --staged
git commit -m "修正本地启动命令"
```

提交保存在本地。如果这个仓库已经连到 GitHub，之后可以用 `git push` 把它上传。
