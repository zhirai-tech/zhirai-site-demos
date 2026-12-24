# Personal Site Front-end Demos

Front-end drafts of a personal blog-style site. Everything here is **static**: no backend, no database, no API calls. Double-click an HTML file and it runs.

<p>
  <a href="https://zhirai.cloud/#work/site-demos"><img src="https://img.shields.io/badge/project-zhirai.cloud-0b7285" alt="project"></a>
  <img src="https://img.shields.io/badge/license-MIT-868e96" alt="license">
  <img src="https://img.shields.io/badge/access-free-1971c2" alt="access">
</p>

[Project page](https://zhirai.cloud/#work/site-demos) · [Releases](https://github.com/zhirai-tech/zhirai-site-demos/releases) · [中文说明](README.zh-CN.md)

## What this is

Three front-end drafts made while building a personal site. They are not a finished product; they are design ideas turned into something you can click through.

| Folder | What it is |
| --- | --- |
| `client-v1/` | A clickable full-site client draft: home, works, work detail, community, account, resources, contact. Dark and light themes. |
| `admin-media-v1/` | An admin media management board, single file. |
| `redesign/` | A single-file redesign that puts every section on one page. |

![Community page](screenshots/01-community.png)

## Features

- `client-v1` covers the whole site flow and switches between dark and light themes from the header
- `admin-media-v1` and `redesign` are single files, so they open anywhere without a folder of assets
- Data comes from a demo snapshot in `client-v1/data/snapshot.js`; nothing has to be started
- Zero dependencies: no `npm install`, no build step

## Requirements

| Item | Requirement |
| --- | --- |
| Browser | Any modern browser (Chrome, Edge, Firefox, Safari) |
| Runtime | No Node.js, no database |
| Opening | Open the HTML file directly |

## Install

Open the file you want:

```
client-v1/index.html
admin-media-v1/index.html
redesign/zhirai-redesign.html
```

If your browser restricts `file://` pages, serve the folder with any static server:

```
npx serve .
```

To flip themes in `client-v1`, use the theme button in the header.

## Usage

- `client-v1` starts on the home page; the top navigation switches between works, community, account and resources
- Work cards open a detail view with tabs for intro, requirements, install steps, FAQ and updates
- `admin-media-v1` shows the image management board with slot replacement and preview
- `redesign` is a single long page holding every section of the site

## FAQ

**Do login, posting and messages actually work?**
No. This is front-end only: login, posting and messaging are not persisted anywhere, and a refresh resets everything. Real behaviour needs the full site.

**Is the content on the page real?**
No. Everything comes from the demo snapshot in `data/snapshot.js`; project names and counters are placeholders for the draft.

**Why is there no backend?**
This repository holds front-end drafts only. The backend, database and deployment configuration are not included.

**The page is blank after opening it?**
Make sure you opened `client-v1/index.html`, not a script inside `data/`. `client-v1` needs `client.css`, `theme-light.css`, `app.js` and `data/snapshot.js` from the same folder, so copy the whole directory.

## Changelog

- **2026-12-24** — first public release: `client-v1`, `admin-media-v1` and `redesign` drafts.

## Known issues

- Front-end drafts only: login, posting and messaging are not really submitted without a backend
- Page data is a demo snapshot from `data/snapshot.js`, not real data
- `admin-media-v1` and `redesign` are single-file drafts; their interactions only cover the demo paths
- No packaged release assets; the files are read straight from the repository

## License

MIT. See [LICENSE](LICENSE).

## Author & Contact

ZHIRAI Studio · [zhirai.cloud](https://zhirai.cloud) · hello@zhirai.cloud

## More documentation

- [STANDARD.md](STANDARD.md)
- [client-v1/CLIENT-PREVIEW.md](client-v1/CLIENT-PREVIEW.md)
- [client-v1/MEDIA-SOURCES.md](client-v1/MEDIA-SOURCES.md)
