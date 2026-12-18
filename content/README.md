# 如何更新主页

## 写一条动态

把新动态放在 [news.md](news.md) 顶部的第二行 `+++` 之后。每条占一个列表项，最新的放在最前面。首页终端和 [完整归档](https://jkwzs.cn/news/) 会一起更新。

```md
- **2026-07** Two papers accepted at ACM MM 2026, [SDO](https://arxiv.org/abs/2608.13820) and [BedaiaTi.ai](https://doi.org/10.1145/3767308.3839027). <!-- paper | accepted | ACM MM 2026 -->
```

只写 `- **年-月** 正文` 也可以。行尾的注释依次填写类别、状态和简短标题。链接在终端显示为按钮，在归档保留原文。顶部的 `heading` 控制首页标题，`rows` 控制滚动区高度，搜索覆盖所有动态。

| 类别 | 可用状态举例 |
| --- | --- |
| 论文 `paper` | `accepted` |
| 奖项 `award` | `nominated`、`won` |
| 学业 `academic` | `passed`、`offered`、`graduated`、`joined` |
| 访问 `travel` | `visited`、`attended`、`presented` |
| 服务 `service` | `joined`、`volunteered` |

中文动态单独维护在 [content_zh/news.md](../content_zh/news.md)。日期、类别、状态保持一致，正文用中文写。

## 个人资料与论文

- [bio.md](bio.md) 顶部的 `research` 和 `education` 对应首页两栏，`hobbies` 对应兴趣标签。联系方式集中在 `[social]`，第二行 `+++` 之后是个人简介。更新日期用 `last_updated = "2026-12-13"` 这样的格式。
- [中文简介](../content_zh/bio.md) 只需写要覆盖的字段。头像、链接等共用数据沿用英文文件。
- 名字下面的第一行由 `title` 和 `institution` 组成，后续短句写在两份简介的 `role_lines` 里。用 `**文字**` 标出强调部分，设置 `role_lines = []` 可只显示身份。点这行文字可暂停或继续轮播。
- 新论文追加到 [publications.bib](publications.bib)。带 `selected = {true}` 的条目按年月从新到旧展示在首页，数量由 `bio.md` 中的 `selected_limit` 控制。目前精选 4 篇，桌面端每行 2 篇，手机端每行 1 篇。
- `topic` 支持 `vision`（图像生成）、`agents`（智能体与推理）、`language`（语言与语音），留空时归入其他研究。`shortVenue = {ACM MM}` 控制卡片上显示的会议或期刊简称。
- 配图放在 `public/papers/`，在论文中填写 `preview = {filename.webp}`。用 `figureSource` 链接原图出处，用 `figureLicense` 链接出版版本的许可说明。展示字段不会写进读者复制的 BibTeX。
- 详情支持 `doi`、`url`、`code`、`abstract`、`description` 和 `video`。`slides` 和 `poster` 可填完整网址或 `public/papers/` 内的文件名。
- 中英文简历文件分别是 `public/CV_CN.pdf` 和 `public/CV_Eng.pdf`。网页简历正文在 [cv.md](cv.md)。

## 新增页面

在 `content/` 下增加一个 Markdown 文件，例如 `reading.md`，就能生成 `/reading/`。文件名使用小写英文字母、数字和连字符，避开已有路由及专用名称 `bio`、`about`、`news`、`publications`、`note`、`gallery` 和旧链接保留名 `post`。

```md
+++
title = "Reading"
description = "Papers and books I’m reading."
nav_order = 5
nav_zh = "阅读"
+++

## Books

- My first book note
```

`nav_order` 决定页面在论文和笔记之间的顺序。省略它，页面仍可通过网址访问。要提供中文正文，创建 `content_zh/reading.md`，写上中文标题和正文即可。没有中文文件时会显示英文。

## 笔记与相册

- 复制 [笔记模板](notes/_template.md) 为 `notes/my-note.md`，网址为 `/note/my-note/`。可使用表格、代码块和数学公式。图片放在 `public/note/my-note/`，用 `![图注](figure.webp)` 引用。旧笔记的 `---` 简单键值格式仍受支持。
- 复制 [相册模板](gallery/_template.md) 为 `gallery/my-album.md`，照片放在 `public/gallery/my-album/`。照片按文件名排序。用 `cover` 选封面，按需加 `highlight` 选第二张照片。首页按相册日期顺序取前三张缩略图。
- 笔记和相册文件以 `_` 开头时不会生成页面。文件名和图片名需注意大小写。
- 构建时自动为笔记和相册里的 JPG、JPEG、PNG 生成 WebP，也可以执行 `npm run assets:convert`。默认保留原图，WebP 与原图只展示一次。PDF 首页转码需本机的 Sharp 支持 PDF。相册还支持 GIF 和 AVIF。
