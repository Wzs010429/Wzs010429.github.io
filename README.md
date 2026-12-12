# Zhongsheng Wang

[Website](https://jkwzs.cn/) · [Research updates](https://jkwzs.cn/#news) · [Content guide](content/README.md)

This repository contains the source for my academic website. I write the site content in Markdown and manage publications in BibTeX. Next.js generates a static site that GitHub Pages serves at [jkwzs.cn](https://jkwzs.cn/).

## Editing content

| Content | Where to edit |
| --- | --- |
| Name, photo, contact details, research, education, and bio | [content/bio.md](content/bio.md) |
| Terminal news feed and archive | [content/news.md](content/news.md) |
| Chinese translations of the homepage and news | [content_zh](content_zh/) |
| Publications and homepage selections | [content/publications.bib](content/publications.bib) |
| Teaching, awards, academic service, and CV | [teaching.md](content/teaching.md), [awards.md](content/awards.md), [services.md](content/services.md), [cv.md](content/cv.md) |
| [Notes](https://jkwzs.cn/note/) | Markdown in [content/notes](content/notes/) and images in [public/note](public/note/) |
| [Gallery](https://jkwzs.cn/gallery/) | Album descriptions in [content/gallery](content/gallery/) and photos in [public/gallery](public/gallery/) |

To add a page, create a Markdown file in `content/`. Put the title and other metadata between two `+++` lines at the top, then write the page body below. See the [example page](content/README.md#%E6%96%B0%E5%A2%9E%E9%A1%B5%E9%9D%A2) in the content guide.

## Local development

With Node.js 22 installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). After editing a Markdown file, refresh the corresponding page to see your changes.

To check the production build, stop the development server and run the following commands.

```sh
npm run lint
npm run build
npm run check
npm start
```

`npm start` uses Python 3 to serve the exported site from `out/` at [localhost:3000](http://localhost:3000/).

## Deployment

Each push to `main` triggers the [GitHub Actions workflow](.github/workflows/deploy.yml). It installs dependencies, builds the site, and checks internal links and content. If the checks pass, it publishes `out/` to GitHub Pages.

Commit only the source files. GitHub Actions generates `out/` during deployment. The custom domain is set in [public/CNAME](public/CNAME).

## Design and code

- [Homepage layout](src/app/page.tsx) controls the order of the profile, bio, news feed, and featured publications. Move the components to rearrange these sections.
- [Homepage components](src/components/home/) define the appearance and behavior of each section. The terminal uses `News.tsx` and `News.module.css`. The profile uses `Profile.tsx` and `home.css`.
- [Global styles](src/app/globals.css) define the colors, fonts, and layout widths. [Shared layout components](src/components/layout/) provide the navigation bar and footer.
- The [content loader](src/lib/content.ts) and [notes and gallery loader](src/lib/collections.ts) run on the server. The [preferences module](src/lib/preferences.tsx) manages the theme and language. The [message catalog](src/lib/i18n/messages.ts) contains the English and Chinese labels.

## License

The [MIT license](LICENSE) includes the original copyright notice. Font licenses are in [public/fonts](public/fonts/).
