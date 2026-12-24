# 个人站前端 Demo 集

个人博客式站点做过的几版前端样稿。全部是**纯静态**页面：没有后端、没有数据库、不调任何接口，双击 HTML 就能看。

<p>
  <a href="https://zhirai.cloud/#work/site-demos"><img src="https://img.shields.io/badge/project-zhirai.cloud-0b7285" alt="project"></a>
  <img src="https://img.shields.io/badge/license-MIT-868e96" alt="license">
  <img src="https://img.shields.io/badge/access-free-1971c2" alt="access">
</p>

[项目主页](https://zhirai.cloud/#work/site-demos) · [Releases](https://github.com/zhirai-tech/zhirai-site-demos/releases) · [English](README.md)

## 这是什么

个人站在开发过程中做的三份前端样稿。它们不是成品站，是把设计想法跑起来的实物，能点、能翻页、能换主题。

| 目录 | 是什么 |
| --- | --- |
| `client-v1/` | 整站客户端设计稿：首页、作品、作品详情、社区、账号、资源、联系，深浅两套主题 |
| `admin-media-v1/` | 后台图片管理界面设计稿，单文件 |
| `redesign/` | 单文件整站改版稿，一页里装下所有板块 |

![社区页](screenshots/01-community.png)

## 功能特性

- `client-v1` 覆盖整站流程，页头一点就切深浅主题
- `admin-media-v1` 与 `redesign` 都是单文件，不依赖素材目录，随处可打开
- 数据来自 `client-v1/data/snapshot.js` 的演示快照，不需要起服务
- 零依赖：没有 `npm install`，没有构建步骤

## 环境要求

| 项 | 要求 |
| --- | --- |
| 浏览器 | 任意现代浏览器（Chrome、Edge、Firefox、Safari） |
| 运行环境 | 不需要 Node.js，也不需要数据库 |
| 打开方式 | 直接打开 HTML 文件 |

## 安装

直接打开想看的那个文件：

```
client-v1/index.html
admin-media-v1/index.html
redesign/zhirai-redesign.html
```

浏览器对 `file://` 有额外限制时，用任意静态服务器起一下：

```
npx serve .
```

`client-v1` 想把主题切回浅色，点页头的主题按钮。

## 使用

- `client-v1` 从首页进，顶部导航切作品、社区、账号、资源
- 点作品卡进详情，里面有项目介绍、环境要求、安装步骤、常见问题、更新动态几个板块
- `admin-media-v1` 是图片管理面板，带槽位替换与预览
- `redesign` 是一张长页，把站点各板块串在一个文件里

## 常见问题

**登录、发帖、私信能真用吗？**
不能。这里只有前端，登录表单提交、发帖、私信都不会真的写进任何地方，刷新就还原。要看真实行为得跑完整站点。

**页面里的作品和数据是真的吗？**
不是。数据来自 `data/snapshot.js` 里的演示快照，作品名、统计数字都是样稿用的占位内容。

**为什么没有后端代码？**
这个仓库只放前端样稿，后端、数据库和部署配置都不在这里。

**打开后页面是空的？**
确认打开的是 `client-v1/index.html`，不是 `data/` 里的脚本。`client-v1` 依赖同级目录的 `client.css`、`theme-light.css`、`app.js` 和 `data/snapshot.js`，整个目录要一起拷。

## 更新记录

- **2026-12-24** — 首次公开：`client-v1`、`admin-media-v1`、`redesign` 三份样稿。

## 已知问题

- 只有前端样稿，登录、发帖、私信等需要后端的行为在静态环境下不会真的提交
- 页面数据来自 `data/snapshot.js` 的演示快照，不是真实数据
- `admin-media-v1` 与 `redesign` 是单文件设计稿，交互只覆盖演示路径
- 没有打包好的 Release 产物，直接从仓库读

## 许可

MIT，见 [LICENSE](LICENSE)。

## 作者与联系

智睿工作室 · [zhirai.cloud](https://zhirai.cloud) · hello@zhirai.cloud

## 更多文档

- [STANDARD.md](STANDARD.md)
- [client-v1/CLIENT-PREVIEW.md](client-v1/CLIENT-PREVIEW.md)
- [client-v1/MEDIA-SOURCES.md](client-v1/MEDIA-SOURCES.md)
