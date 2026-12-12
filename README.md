# Zhongsheng Wang · 王钟声

[个人主页](https://jkwzs.cn/) · [科研动态](https://jkwzs.cn/#news) · [内容编辑指南](content/README.md)

这是我的个人学术主页。文字和数据放在 Markdown 与 BibTeX 里，首页布局由几个独立组件组成。Next.js 在构建时生成静态文件，发布后由 GitHub Pages 提供访问。

## 日常更新

| 要改什么 | 编辑位置 |
| --- | --- |
| 头像、姓名、联系方式、研究、教育、个人介绍 | [content/bio.md](content/bio.md) |
| Terminal News 和动态归档 | [content/news.md](content/news.md) |
| 中文首页和动态 | [content_zh](content_zh/) |
| 论文及首页精选 | [content/publications.bib](content/publications.bib) |
| 教学、获奖、服务和简历 | [teaching.md](content/teaching.md)、[awards.md](content/awards.md)、[services.md](content/services.md)、[cv.md](content/cv.md) |
| [笔记](https://jkwzs.cn/note/) | [content/notes](content/notes/) 里的 Markdown，插图放在 [public/note](public/note/) |
| [相册](https://jkwzs.cn/gallery/) | [content/gallery](content/gallery/) 里的 Markdown，照片放在 [public/gallery](public/gallery/) |

正文直接使用 Markdown。文件顶部两行 `+++` 之间放标题等信息。开始写新页面可以参考[示例](content/README.md#新增页面)。

## 本地预览与发布

使用 Node.js 22，在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

打开 [本机预览](http://localhost:3000/)。编辑 Markdown 后刷新对应页面。要检查最终导出效果，先停掉开发服务器，再运行以下命令。

```sh
npm run lint
npm run build
npm run check
npm start
```

`npm start` 通过 Python 3 在本机提供 `out/` 预览。推送源码到 `main` 后，[GitHub Actions](.github/workflows/deploy.yml) 自动安装依赖、构建、检查站内链接与内容，成功后发布 `out/`。自定义域名保存在 [public/CNAME](public/CNAME)，生成目录不用提交。

## 调整设计

- [首页](src/app/page.tsx) 按顺序组合个人资料、简介、动态和精选论文。调整顺序时直接移动对应组件。
- [首页组件](src/components/home/) 负责各区域的外观与交互。终端在 `News.tsx` 和 `News.module.css`，个人资料在 `Profile.tsx` 和 `home.css`。
- [全站样式](src/app/globals.css) 管理颜色、字体和布局宽度。[导航与页脚](src/components/layout/) 管理跨页面元素。
- [内容读取](src/lib/content.ts) 和 [笔记与照片](src/lib/collections.ts) 只在服务端运行。[偏好](src/lib/preferences.tsx) 管理主题和语言，[界面文案](src/lib/i18n/messages.ts) 提供中英文字段。

原始代码的版权声明保留在 [MIT 许可证](LICENSE)。字体许可证见 [public/fonts](public/fonts/)。
