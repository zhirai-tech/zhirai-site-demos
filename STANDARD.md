# 仓库规范 · 个人站前端 Demo 集

本文件定义这个仓库的交付标准：目录怎么放、元数据写什么、README 什么骨架、截图怎么选、Release 怎么发。
改结构、加文档、换截图之前先看这里；动完仓库顺手更新最后一节「当前状态」。

## 1. 根目录结构

| 路径 | 要求 | 说明 |
| --- | --- | --- |
| `zhirai.work.json` | 必须有 | 站点与 README 的唯一数据源，schema `zhirai.work/1` |
| `README.md` | 必须有 | 英文主 README，骨架见第 3 节 |
| `README.zh-CN.md` | 必须有 | 中文 README，与英文同源 |
| `STANDARD.md` | 必须有 | 本文件 |
| `LICENSE` | 必须有 | 许可类型要和 `zhirai.work.json` 的 `license` 一致 |
| `screenshots/` | 必须有 | 命名 `01-xxx.png`，第一张就是封面 |
| `client-v1/` `admin-media-v1/` `redesign/` | 样稿目录 | 每个目录都要能独立打开，不互相依赖 |

这个仓库的特殊约束：**只放前端样稿**。后端代码、数据库文件、部署脚本、环境变量模板、真实账号信息一律不进仓库。

## 2. zhirai.work.json

必填字段：`schema` `slug` `order` `name` `category` `tagline` `intro` `features` `requirements` `install` `faq` `knownIssues` `updates` `media` `links` `updatedAt`。

- `name` `category` `tagline` `intro` `features` `requirements` `install` `faq` 都要 `{ "zh": ..., "en": ... }` 两份，英文自己写，不机翻
- `version` 留空表示还没正式发版，不写假版本号
- `knownIssues` 写真实未验证、未跑通的部分，不写「暂无」
- `updates` 按时间倒序，一条 = 日期 + 版本 + 标题 + 变更点
- `links` 里的地址都要能打开，死链必须改

## 3. README 固定骨架

标题 → 一句话 → 徽章（project / version / license / access）→ 导航行（项目主页 · Releases · 语言切换）→ 简介 → 封面 → 功能特性 → 环境要求（平台 + 技术栈表）→ 安装（可复制命令）→ 使用 → 常见问题 → 更新记录 → 已知问题 → 许可 → 作者与联系 → 更多文档

中英两版同一骨架、同一数据源，改一处要同步另一处。

## 4. 截图规范

- `media.screenshots` 1–5 张，第一张一般就等于 `media.cover`
- 宽高比 ≤ 1.4（整页长图放进详情页会拉成一条）
- 单张 ≤ 800KB
- 排除：登录页、报错页、纯图标、手机竖屏窄图、顶部被滚动切一半的图
- 优先：产品主界面 / 仪表盘 / 有真实数据的面板
- 需要裁边就另存新文件，不改原始证据图

## 5. Release 规范

- tag 用 `v<major>.<minor>.<patch>`
- 每个 Release 必须挂可下载资产；只写说明不挂包的 Release 视为未发布
- 资产名带版本与平台
- `zhirai.work.json` 的 `links.download` 指向最新可用资产

本仓库暂时直接从源码读，不发 Release；真发的时候要把三个样稿目录打成一个 zip 挂上去。

## 6. 开发过程硬规矩

1. 开发中遇到的问题，解决完就写进 FAQ，不要只留在聊天记录里
2. `knownIssues` 和 FAQ 里不出现「应该可以」「大概没问题」这类没验证过的说法
3. 文档与样稿里不写真实邮箱、手机号、账号、密钥、服务器地址；示例数据一律用 `example.test` 或公开业务邮箱 `hello@zhirai.cloud`
4. 演示数据要标明是演示数据
5. 没做完的交互写清楚哪部分没做，不靠隐藏

## 7. 提交前自查

- [ ] `zhirai.work.json` 的 `updatedAt` 已更新
- [ ] 中英 README 两版都同步改了
- [ ] 新样稿进了 `features`，新坑进了 `faq`
- [ ] `media.cover` 指向的文件真实存在
- [ ] 全仓搜过一遍邮箱、手机号、IP、密钥，没有私人信息
- [ ] 三个样稿目录都能单独双击打开

## 8. 当前状态

- 仓库：`zhirai-tech/zhirai-site-demos`
- 站点 slug：`site-demos`
- 当前版本：未发版
- 封面：`screenshots/01-community.png`
- 截图：2 张
- 最后更新：2026-12-24
