/* ZHIRAI public client — static design preview.
 * Reads only the local snapshot in data/snapshot.js. No network calls, no writes.
 */

const D = window.CLIENT_DATA;
const state = {
  workFilter: "all",
  workSort: "updated",
  communityFilter: "all",
  experienceFilter: "all",
  resourceFilter: "all",
  galleryIndex: 0,
  docTab: "intro",
  loginMode: "login",
  authed: false,
  messageId: null,
  localReplies: {},
  mobileNav: false,
  theme: "dark",
};

{
  const queryTheme = new URLSearchParams(location.search).get("theme");
  let storedTheme = null;
  try {
    storedTheme = localStorage.getItem("zhirai-client-preview-theme");
  } catch {
    storedTheme = null;
  }
  if (queryTheme === "light" || queryTheme === "dark") state.theme = queryTheme;
  else if (storedTheme === "light" || storedTheme === "dark") state.theme = storedTheme;
}

const NAV = [
  { id: "home", label: "首页", hash: "#/" },
  { id: "works", label: "作品", hash: "#/works" },
  { id: "community", label: "社区", hash: "#/community" },
  { id: "experiences", label: "经验", hash: "#/experiences" },
  { id: "resources", label: "工具与资源", hash: "#/resources" },
  { id: "about", label: "关于", hash: "#/about" },
];

const LABELS = {
  insight: "心得",
  guide: "攻略",
  pitfall: "避坑",
  essay: "随笔",
};

const HELP = {
  site: {
    title: "隔离演示环境",
    body: [
      "这里是 ZHIRAI 个人站的客户端静态设计样稿。页面使用独立演示数据，不是正式网站的线上内容。",
      "作品、平台统计、社区内容与站内消息均来自 demo 数据快照。平台连接为演示适配器，不会调用真实 GitHub、npm 等 API。",
    ],
  },
  home: {
    title: "首页说明",
    body: [
      "首页主视觉是一段开发场景动态视频（Pexels 免费素材）。右侧四张图是开发 / AI 领域的视觉示意：Agent 基础架构草图、游戏、短剧、开发，只用于展示，不代表具体项目截图，也没有链接。",
      "本期精选由「网站内容 → 首页」的精选顺序决定；作品资料来自发布平台快照。公开作品 4 件，首页展示其中 3 件。",
      "作品卡下边一排数字是收藏、下载、浏览、点赞、点踩、分享的全平台合计，等于各来源有数据的数字相加；每个图标分开悬停或点按，只查看该项在本站、GitHub、npm 等来源的数字与周期。",
    ],
  },
  works: {
    title: "作品列表说明",
    body: [
      "每个作品下方的收藏、下载、浏览、点赞、点踩、分享，是本站与各发布平台有数据项的总和；每个图标分开悬停或点按，只查看该项自己的来源明细与统计周期。",
      "平台只列出自己支持的数据：例如 npm 只有下载量，不显示点赞、点踩、浏览、收藏；GitHub 提供 Stars（计入收藏）与 Release 下载。没有数据的来源不强行补数字，合计没有数据时为 0。",
      "作品详情页的「分平台记录」保留各来源原始数字和周期；这里的合计就是这些有数据项相加。",
      "当前是演示数据；平台连接、版本和统计不代表真实平台结果。",
    ],
  },
  work: {
    title: "作品与平台数据说明",
    body: [
      "这里的「分平台记录」按来源列出原始数字和周期；首页与作品列表的合计数据是这些来源中有数据的数字相加。",
      "收藏合计包含本站收藏与 GitHub Stars；npm 只提供下载量，所以不会在 npm 来源下显示点赞、点踩、浏览或收藏。悬停或点按作品卡上每一个数据图标可只查看对应来源明细。",
      "演示环境不请求真实平台 API；资料来自演示快照。",
    ],
  },
  community: {
    title: "社区说明",
    body: ["社区由讨论、建议与 Bug 反馈、公告组成。反馈与公告由个人站后台维护；当前内容是演示数据。", "登录以后可以参与讨论和回复。"],
  },
  experiences: {
    title: "经验说明",
    body: ["经验文章记录做项目时的具体做法，内容由个人站后台维护。当前为演示数据。"],
  },
  resources: {
    title: "工具与资源说明",
    body: ["外部工具与文档按类别整理，按钮将在新窗口打开官方入口。资源分类和排序由个人站后台维护。"],
  },
  about: {
    title: "关于页面说明",
    body: ["关于页内容、联系邮箱和公开链接来自个人站后台。联系与反馈入口会进入用户中心。"],
  },
  login: {
    title: "演示账号说明",
    body: [
      "正式站点会有真实注册与登录流程。这里的登录、注册只用于展示客户端设计，不会创建真实账号。",
      "演示账号：demo；密码：zhirai-demo-user。桌面管理端使用另一套管理员演示账号。",
    ],
  },
  account: {
    title: "用户中心说明",
    body: ["用户中心展示你的资料、收藏和站内消息。站内消息与管理员处理记录放在同一会话中；当前展示为演示数据。", "样稿中的回复只保留在当前页面，不会写入服务端。"],
  },
};

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${date.getFullYear()}.${pad2(date.getMonth() + 1)}.${pad2(date.getDate())}`;
}

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${formatDate(value)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function plainText(html) {
  return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function readingMinutes(html) {
  return Math.max(1, Math.round(plainText(html).length / 360));
}

function shortHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function contentLabel(item) {
  if (item.type === "announcement") return "公告";
  if (item.type === "feedback") return item.category === "bug" ? "Bug 报告" : "建议反馈";
  return "讨论";
}

function platformLabels(work) {
  return (work.links || []).map((link) => link.platformLabel);
}

function workImage(work, index = 0) {
  return work.images?.[index]?.src || work.cover?.src || work.images?.[0]?.src || "";
}

function detailFor(work) {
  return D.workDetails?.[work.slug]?.work || null;
}

function initials(name) {
  return esc(String(name || "?").trim().slice(0, 1).toUpperCase());
}

function brandImages() {
  return `<img class="theme-mark-dark" src="/assets/brand/zr-mark-white-64.png" alt="" /><img class="theme-mark-light" src="/assets/brand/zr-mark-64.png" alt="" />`;
}

function themeToggleMarkup() {
  const toLight = state.theme === "dark";
  const label = toLight ? "切换到明亮主题" : "切换到暗色主题";
  const icon = toLight
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.2A8.5 8.5 0 0 1 9.8 3.8a8.5 8.5 0 1 0 10.4 10.4Z"/></svg>`;
  return `<button type="button" class="theme-toggle" data-theme-toggle aria-label="${label}" title="${label}">${icon}</button>`;
}

function go(hash) {
  if (location.hash === hash) {
    renderApp(false);
  } else {
    location.hash = hash;
  }
}

function toast(text) {
  const root = document.querySelector("#toastRoot");
  if (!root) return;
  root.textContent = text;
  root.classList.add("is-visible");
  clearTimeout(window.__clientToastTimer);
  window.__clientToastTimer = setTimeout(() => root.classList.remove("is-visible"), 2400);
}

function isAuthed() {
  return state.authed || parseRoute().seg[0] === "account";
}

function parseRoute() {
  const raw = (location.hash || "#/").replace(/^#\/?/, "");
  const [path, query = ""] = raw.split("?");
  return { seg: path.split("/").filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(query) };
}

/* -------------------------------------------------------------------------- */
/* Shell                                                                      */
/* -------------------------------------------------------------------------- */

function demoStrip() {
  return `<div class="demo-strip"><div class="container demo-strip-inner"><span class="demo-pill">DEMO</span><span class="demo-copy">隔离演示环境 · 独立演示数据</span><button type="button" class="help-dot" data-help="site" aria-label="查看演示说明">?</button></div></div>`;
}

function headerMarkup(authed, active) {
  const links = NAV.map((item) => `<a href="${item.hash}" class="${active === item.id ? "is-active" : ""}" ${active === item.id ? 'aria-current="page"' : ""}>${item.label}</a>`).join("");
  const viewer = D.viewer;
  return `<header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="#/" aria-label="ZHIRAI 首页">${brandImages()}<span class="brand-word">ZHIRAI</span></a>
      <nav class="site-nav${state.mobileNav ? " is-open" : ""}" aria-label="主导航">${links}</nav>
      <div class="header-actions">
        ${themeToggleMarkup()}
        ${authed
          ? `<a class="account-chip" href="#/account"><span class="avatar avatar-small">${initials(viewer.nickname || viewer.username)}</span><span class="account-chip-name">${esc(viewer.nickname || viewer.username)}</span></a>`
          : `<a class="header-login" href="#/login">登录 / 注册 <span aria-hidden="true">↗</span></a>`}
        <button type="button" class="mobile-toggle" data-mobile-toggle aria-label="${state.mobileNav ? "关闭菜单" : "打开菜单"}" aria-expanded="${state.mobileNav}"><span></span><span></span></button>
      </div>
    </div>
  </header>`;
}

function footerMarkup() {
  const links = NAV.map((item) => `<a href="${item.hash}">${item.label}</a>`).join("");
  const github = (D.about.links || []).find((link) => /github/i.test(link.label))?.url || "https://github.com/zhirai-tech";
  return `<footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-brand"><a class="brand" href="#/">${brandImages()}<span class="brand-word">ZHIRAI</span></a><span class="footer-note">ZHIRAI · 智睿科技 · 独立开发者</span></div>
      <nav class="footer-nav" aria-label="页脚导航">${links}</nav>
      <div class="footer-links"><a href="${esc(github)}" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a><a href="mailto:${esc(D.about.email)}">联系邮箱 <span aria-hidden="true">↗</span></a></div>
    </div>
    <div class="container footer-base"><span>隔离演示 · 数据在服务端</span><span>DEMO ${esc(D.demo.version || "")}</span></div>
  </footer>`;
}

function pageHead(title, helpKey, options = {}) {
  return `<header class="page-head">
    ${options.crumb ? `<nav class="crumbs" aria-label="面包屑">${options.crumb}</nav>` : ""}
    <div class="page-head-row">
      <h1>${esc(title)}<button type="button" class="help-dot help-dot-title" data-help="${esc(helpKey)}" aria-label="查看说明">?</button></h1>
      ${options.aside || ""}
    </div>
  </header>`;
}

function crumb(items) {
  return items.map((item, index) => index === items.length - 1
    ? `<span aria-current="page">${esc(item.label)}</span>`
    : `<a href="${esc(item.href)}">${esc(item.label)}</a><span class="crumb-sep" aria-hidden="true">/</span>`).join("");
}

/* -------------------------------------------------------------------------- */
/* Home                                                                       */
/* -------------------------------------------------------------------------- */

function heroTitleLines(title) {
  const ended = /[。！？]$/.test(title);
  const body = title.replace(/[。！？]$/, "");
  const chunks = body.split("，");
  if (chunks.length > 1) {
    const first = `${chunks.shift()}，`;
    const rest = chunks.join("，");
    const cut = Math.min(7, rest.length);
    const lines = [first, rest.slice(0, cut)];
    if (rest.slice(cut)) lines.push(`${rest.slice(cut)}${ended ? "。" : ""}`);
    else lines[lines.length - 1] += ended ? "。" : "";
    return lines;
  }
  return [title];
}

function workCard(work, index) {
  const image = workImage(work);
  const platforms = platformLabels(work);
  return `<article class="work-card">
    <a class="work-card-media${image ? "" : " is-empty"}" href="#/works/${encodeURIComponent(work.slug)}" aria-label="${esc(work.name)}">
      ${image ? `<img src="${esc(image)}" alt="${esc(work.name)}" />` : `<span class="mark-placeholder">${brandImages()}<span>暂无主图</span></span>`}
      <span class="work-card-no">${pad2(index + 1)}</span>
    </a>
    <div class="work-card-info">
      <div class="meta-line"><span>${esc(work.category)}</span><span>${esc(platforms.join(" / ") || "独立记录")}</span></div>
      <h3><a href="#/works/${encodeURIComponent(work.slug)}">${esc(work.name)}</a></h3>
      <p>${esc(work.summary)}</p>
      <a class="text-link" href="#/works/${encodeURIComponent(work.slug)}">查看项目 <span aria-hidden="true">↗</span></a>
    </div>
  </article>`;
}

function previewThread(item) {
  return `<a class="preview-thread" href="#/community/${encodeURIComponent(item.slug)}">
    <span class="type-tag type-${esc(item.type)}">${esc(contentLabel(item))}</span>
    <span class="preview-thread-main"><strong>${esc(item.title)}</strong><small>${esc(item.author)} · ${formatDate(item.updatedAt)}</small></span>
    <span class="preview-thread-count">${item.replyCount || 0}<small>回复</small></span>
    <span class="preview-thread-arrow" aria-hidden="true">↗</span>
  </a>`;
}

function journalThread(item) {
  return `<a class="journal-thread" href="#/community/${encodeURIComponent(item.slug)}">
    <span class="type-tag type-${esc(item.type)}${item.type === "feedback" && item.category === "bug" ? " type-bug" : ""}">${esc(contentLabel(item))}</span>
    <span class="journal-thread-body"><strong>${esc(item.title)}</strong><small>${esc(item.author)} · ${formatDate(item.updatedAt || item.createdAt)} · ${item.replyCount || 0} 条回复</small></span>
    <span class="journal-thread-arrow" aria-hidden="true">↗</span>
  </a>`;
}

function agentDiagramSvg() {
  return `<svg class="scene-diagram" viewBox="0 0 320 260" role="img" aria-label="Agent 基础架构示意：规划、工具、执行、记忆围绕中心循环">
    <defs><pattern id="sceneDotGrid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.9" fill="rgba(240,190,119,.16)"/></pattern></defs>
    <rect width="320" height="260" fill="#08150e"/><rect width="320" height="260" fill="url(#sceneDotGrid)"/>
    <circle cx="160" cy="137" r="76" fill="none" stroke="rgba(240,190,119,.25)" stroke-width="1" stroke-dasharray="3 7"/>
    <g fill="none" stroke="rgba(240,190,119,.52)" stroke-width="1.4"><path d="M136 114L106 81M184 114L214 81M184 160L214 206M136 160L106 206"/></g>
    <g fill="#0d1c14" stroke="rgba(240,190,119,.45)" stroke-width="1.1"><rect x="110" y="107" width="100" height="60" rx="5"/><rect x="10" y="62" width="96" height="34" rx="4"/><rect x="214" y="62" width="96" height="34" rx="4"/><rect x="214" y="194" width="96" height="34" rx="4"/><rect x="10" y="194" width="96" height="34" rx="4"/></g>
    <g font-family="Consolas, monospace" font-size="24" text-anchor="middle" fill="#cdd6cb"><text x="58" y="88">PLAN</text><text x="262" y="88">TOOLS</text><text x="262" y="220">ACT</text><text x="58" y="220">MEMORY</text></g>
    <g font-family="Consolas, monospace" text-anchor="middle"><text x="160" y="142" font-size="32" fill="#f0be77" letter-spacing="1.2">AGENT</text><text x="160" y="161" font-size="18" fill="#8a988d" letter-spacing="2">LOOP</text></g>
    <g fill="#f0be77"><circle cx="110" cy="137" r="2.8"/><circle cx="210" cy="137" r="2.8"/><circle cx="160" cy="107" r="2.8"/><circle cx="160" cy="167" r="2.8"/></g>
  </svg>`;
}

const STAT_DEFS = [
  { key: "favorites", label: "收藏" },
  { key: "downloads", label: "下载" },
  { key: "views", label: "浏览" },
  { key: "likes", label: "点赞" },
  { key: "dislikes", label: "点踩" },
  { key: "shares", label: "分享" },
];

const STAT_ICONS = {
  favorites: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 15 8.9l6.5.9-4.7 4.6 1.1 6.5-5.9-3.1-5.9 3.1 1.1-6.5L2.5 9.8 9 8.9 12 2.8Z"/></svg>`,
  downloads: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>`,
  views: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6.2 9.5-6.2S21.5 12 21.5 12s-3.4 6.2-9.5 6.2S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>`,
  likes: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14Z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>`,
  dislikes: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10Z"/><path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>`,
  shares: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 13.4 7.6 4.1M15.7 6.6 8.3 10.6"/></svg>`,
};

const STAT_SOURCE_LABELS = {
  "ZHIRAI 站内": "本站",
  "GitHub Stars": "GitHub · Stars",
  "GitHub Release 附件": "GitHub · Release 下载",
  "GitHub Traffic": "GitHub · Traffic",
  "npm 包下载": "npm · 包下载",
  "npm 收藏": "npm · 收藏",
  "npm 浏览": "npm · 浏览",
};

function statNumber(value) {
  return Number(value).toLocaleString("en-US");
}

function statParts(work, key) {
  return (work?.stats?.[key]?.breakdown || []).filter((item) => typeof item.value === "number" && Number.isFinite(item.value));
}

function statSourceLabel(source) {
  return STAT_SOURCE_LABELS[source] || source;
}

function statSummary(work, options = {}) {
  const rows = STAT_DEFS.map((def) => {
    const parts = statParts(work, def.key);
    return { ...def, parts, total: parts.reduce((sum, part) => sum + part.value, 0) };
  });
  return `<div class="stat-bar" role="group" aria-label="全平台数据：${esc(work.name)}">
    ${rows.map((row) => `<div class="stat-metric-wrap">
      <button type="button" class="stat-metric" data-stat-toggle data-stat-key="${row.key}" data-stat-total="${row.total}" aria-expanded="false" aria-controls="stat-tip-${esc(work.id)}-${row.key}" aria-label="${row.label}：全平台 ${statNumber(row.total)}。悬停或点按查看各平台明细">
        <span class="stat-icon" aria-hidden="true">${STAT_ICONS[row.key]}</span><span class="stat-number">${statNumber(row.total)}</span>
      </button>
      <span class="stat-tip" id="stat-tip-${esc(work.id)}-${row.key}" role="tooltip">
        <span class="stat-tip-title"><span>${row.label}</span><b>${statNumber(row.total)}</b></span>
        <span class="stat-tip-rows">${row.parts.length
          ? row.parts.map((part) => `<span class="stat-tip-row"><span class="stat-tip-source">${esc(statSourceLabel(part.source))}</span><b>${statNumber(part.value)}</b><em>${esc(part.period || "—")}</em></span>`).join("")
          : `<span class="stat-tip-empty">暂无数据</span>`}</span>
        <button type="button" class="stat-tip-close" data-stat-close aria-label="关闭${row.label}明细">×</button>
      </span>
    </div>`).join("")}
  </div>`;
}

function homePage() {
  const featured = D.home.featured || [];
  const recentPosts = [...D.community].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)).slice(0, 4);
  const notes = [...D.home.notes].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
  const doors = [
    { no: "01", label: "作品", note: "已经做出来的东西", href: "#/works", count: D.works.length },
    { no: "02", label: "经验", note: "做项目时留下的记录", href: "#/experiences", count: D.experiences.length },
    { no: "03", label: "社区", note: "问题、建议与讨论", href: "#/community", count: D.community.length },
    { no: "04", label: "工具与资源", note: "常用文档与工具入口", href: "#/resources", count: D.resources.length },
  ];
  const scenes = [
    { diagram: true, tag: "AGENT", label: "基础架构" },
    { image: "/media/game-controller.jpg", alt: "霓虹灯下握着游戏手柄的玩家", tag: "GAME", label: "游戏" },
    { image: "/media/film-set.jpg", alt: "片场里工作人员在布置场景", tag: "DRAMA", label: "短剧" },
    { image: "/media/dev-desk.jpg", alt: "显示代码的桌面与笔记本", tag: "DEV", label: "开发" },
  ];
  return `<section class="launch-hero">
      <div class="launch-backdrop" aria-hidden="true"><video class="launch-video" autoplay muted loop playsinline preload="auto" poster="/media/hero-code-poster.jpg"><source src="/media/hero-code.mp4" type="video/mp4" /></video></div>
      <div class="launch-veil" aria-hidden="true"></div>
      <div class="container launch-inner">
        <div class="launch-grid">
          <div class="launch-copy">
            <p class="launch-kicker"><span class="launch-beacon" aria-hidden="true"></span>新站开启<span aria-hidden="true">·</span>首次上线<span>VOL. 01</span><button type="button" class="help-dot" data-help="home" aria-label="查看首页说明">?</button></p>
            <h1 class="launch-title"><span class="launch-title-open">新站开启。</span><span class="launch-title-welcome">欢迎来到</span><span class="launch-title-where"><em>ZHIRAI</em> 的工作现场。</span></h1>
            <p class="launch-lead">这是这里的第一次开门。我会在这里放下正在做的工具、写下的代码，以及还没有想清楚的问题。</p>
            <div class="hero-actions launch-actions"><a class="btn btn-primary" href="#/works">进入作品现场 <span aria-hidden="true">↗</span></a><a class="btn launch-ghost" href="#/experiences">读新站手记</a></div>
            <dl class="launch-facts"><div><dt>公开作品</dt><dd>${pad2(D.works.length)}</dd></div><div><dt>首期手记</dt><dd>${pad2(notes.length)}</dd></div><div><dt>平台记录</dt><dd class="launch-platforms">GitHub <i>+</i> npm</dd></div></dl>
          </div>
          <div class="launch-scenes" role="group" aria-label="开发领域视觉展示：Agent 架构、游戏、短剧、开发">
            ${scenes.map((scene) => `<figure class="scene-tile${scene.diagram ? " scene-tile-diagram" : ""}">
              ${scene.diagram ? agentDiagramSvg() : `<img src="${esc(scene.image)}" alt="${esc(scene.alt)}" />`}
              <figcaption class="scene-caption"><span>${esc(scene.tag)}</span><strong>${esc(scene.label)}</strong></figcaption>
            </figure>`).join("")}
          </div>
        </div>
        <div class="launch-hero-foot"><span>SCROLL / 向下</span><span>新站第一次打开 · 欢迎随便看看</span><span>ZHIRAI · 智睿科技</span></div>
      </div>
    </section>
    <section class="opening-section">
      <div class="container opening-grid">
        <div class="opening-intro"><div class="opening-kicker"><span class="section-kicker">First note / 新站开启</span><button type="button" class="help-dot" data-help="home" aria-label="查看首页说明">?</button></div><h2>第一次开门，<br />欢迎进来看看。</h2><div class="opening-byline"><span class="avatar">Z</span><span><strong>ZHIRAI</strong><small>独立开发者</small></span></div></div>
        <div class="opening-copy"><p class="opening-lead">新站刚刚开启。这里会慢慢放下做出来的作品、写下的经验，以及那些还没有想清楚、但值得留下来的问题。</p><p>如果第一次来，可以从作品看起；想读过程，就去经验；有话想说，社区也刚刚开门。</p><div class="opening-doors">${doors.map((door) => `<a class="opening-door" href="${door.href}"><span class="opening-door-no">${door.no}</span><span class="opening-door-text"><strong>${door.label}</strong><small>${door.note}</small></span><span class="opening-door-count">${pad2(door.count)}</span><span class="opening-door-arrow" aria-hidden="true">↗</span></a>`).join("")}</div></div>
      </div>
    </section>
    <section class="launch-showcase">
      <div class="container">
        <div class="launch-section-head"><div><span class="section-kicker">Selected works</span><h2>本期在展</h2></div><a class="text-link" href="#/works">查看全部作品 <span aria-hidden="true">↗</span></a></div>
        <div class="home-cards">${featured.map((work, index) => `<article class="home-card">
          <a class="home-card-media" href="#/works/${encodeURIComponent(work.slug)}" aria-label="查看 ${esc(work.name)}"><img src="${esc(workImage(work))}" alt="${esc(work.name)}" /><i>${pad2(index + 1)}</i></a>
          <div class="home-card-copy"><div class="meta-line"><span>${esc(work.category)}</span><span>v${esc(work.version)}</span><span>${formatDate(work.updatedAt)}</span></div><h3><a href="#/works/${encodeURIComponent(work.slug)}">${esc(work.name)}</a></h3><p>${esc(work.summary)}</p>${statSummary(work)}<div class="home-card-foot"><a href="#/works/${encodeURIComponent(work.slug)}">查看项目 <span aria-hidden="true">↗</span></a><small>${esc(platformLabels(work).join(" / ") || "独立记录")}</small></div></div>
        </article>`).join("")}</div>
      </div>
    </section>
    <section class="journal-section">
      <div class="container">
        <div class="journal-heading"><div><span class="section-kicker">Field notes</span><h2>工作台上的近况</h2></div></div>
        <div class="journal-notes-list">${notes.map((note, index) => `<article class="journal-note"><span class="journal-no">${pad2(index + 1)}</span><div><h3>${esc(note.title)}</h3><p>${esc(note.body)}</p><time>${formatDate(note.updatedAt)}</time></div></article>`).join("")}</div>
      </div>
    </section>
    <section class="community-home-section">
      <div class="container">
        <div class="launch-section-head"><div><span class="section-kicker">From the community</span><h2>社区近况</h2></div><a class="text-link" href="#/community">进入社区 <span aria-hidden="true">↗</span></a></div>
        <div class="preview-thread-list community-home-list">${recentPosts.map(previewThread).join("")}</div>
      </div>
    </section>
    <section class="opening-cta">
      <div class="container opening-cta-inner"><div><span class="section-kicker">Welcome in</span><h2>新站刚刚开门，<br />欢迎在社区留下第一句话。</h2></div><a class="btn btn-primary" href="#/community">来社区看看 <span aria-hidden="true">↗</span></a></div>
    </section>`;
}

/* -------------------------------------------------------------------------- */
/* Works                                                                      */
/* -------------------------------------------------------------------------- */

function workCategories() {
  return ["all", ...new Set(D.works.map((work) => work.category))];
}

function filteredWorks() {
  let works = [...D.works];
  if (state.workFilter !== "all") works = works.filter((work) => work.category === state.workFilter);
  if (state.workSort === "title") works.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
  else works.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  return works;
}

function worksPage() {
  const works = filteredWorks();
  const categories = workCategories();
  const filters = categories.map((category) => {
    const count = category === "all" ? D.works.length : D.works.filter((work) => work.category === category).length;
    return `<button type="button" class="filter-button${state.workFilter === category ? " is-active" : ""}" data-work-filter="${esc(category)}">${esc(category === "all" ? "全部" : category)}<span>${pad2(count)}</span></button>`;
  }).join("");
  const rows = works.map((work, index) => {
    const image = workImage(work);
    const platforms = platformLabels(work);
    const number = pad2(D.works.findIndex((item) => item.id === work.id) + 1);
    return `<article class="work-row">
      <a class="work-row-visual${image ? "" : " is-empty"}" href="#/works/${encodeURIComponent(work.slug)}" aria-label="${esc(work.name)}">
        ${image ? `<img src="${esc(image)}" alt="${esc(work.name)}" />` : `<span class="mark-placeholder">${brandImages()}<span>暂无主图</span></span>`}
        <span class="work-row-no">${number}</span>
      </a>
      <div class="work-row-copy">
        <div class="meta-line"><span>${esc(work.category)}</span><span>更新于 ${formatDate(work.updatedAt)}</span></div>
        <h2><a href="#/works/${encodeURIComponent(work.slug)}">${esc(work.name)}</a></h2>
        <p>${esc(work.summary)}</p>
        ${statSummary(work)}
        <div class="work-row-foot"><span class="platform-text">${esc(platforms.join(" / ") || "暂未关联发布平台")}</span><span class="version-text">v${esc(work.version)}</span></div>
      </div>
      <a class="work-row-arrow" href="#/works/${encodeURIComponent(work.slug)}" aria-label="查看 ${esc(work.name)}">↗</a>
    </article>`;
  }).join("");
  return `<div class="container inner-page">
    ${pageHead("作品", "works", { aside: `<div class="page-head-note"><span>${pad2(works.length)}</span><small>件公开作品</small></div>` })}
    <div class="filter-row">
      <div class="filter-group" role="group" aria-label="按作品类型筛选">${filters}</div>
      <label class="select-control"><span>排序</span><select data-work-sort aria-label="作品排序"><option value="updated" ${state.workSort === "updated" ? "selected" : ""}>最近更新</option><option value="title" ${state.workSort === "title" ? "selected" : ""}>名称</option></select></label>
    </div>
    <div class="work-index">${rows || `<div class="empty-state"><strong>没有这类作品</strong><button type="button" class="btn btn-ghost" data-work-filter="all">查看全部</button></div>`}</div>
  </div>`;
}

/* -------------------------------------------------------------------------- */
/* Work detail                                                                */
/* -------------------------------------------------------------------------- */

function workLanes(work) {
  const stats = work.stats || {};
  const orders = ["downloads", "favorites", "views", "likes"];
  const labels = { downloads: "下载", favorites: "收藏", views: "查看", likes: "点赞" };
  const lanes = [];
  const sourceMatch = (source, label) => source === label || source?.startsWith(`${label} `);
  for (const source of ["ZHIRAI 站内", ...(work.links || []).map((link) => link.platformLabel)]) {
    const items = orders.map((key) => {
      const found = (stats[key]?.breakdown || []).find((item) => sourceMatch(item.source, source));
      const missing = !found || found.value === null || found.value === undefined;
      let label = labels[key];
      if (source === "GitHub" && key === "favorites") label = "Stars";
      return { label, value: missing ? "暂无数据" : found.display, period: found?.period || "—", missing };
    });
    lanes.push({ label: source === "ZHIRAI 站内" ? "站内" : source, source, items });
  }
  return lanes;
}

function workDetailPage(slug) {
  const detail = D.workDetails?.[slug];
  const work = detail?.work;
  if (!work) return notFoundPage();
  const images = work.images || [];
  const galleryIndex = Math.min(state.galleryIndex, Math.max(0, images.length - 1));
  const activeImage = images[galleryIndex];
  const tabs = work.tabs?.length ? work.tabs : [{ id: "intro", label: "项目介绍" }];
  const docTab = tabs.some((tab) => tab.id === state.docTab) ? state.docTab : tabs[0].id;
  const docs = work.docs?.[docTab] || "";
  const lanes = workLanes(work);
  const links = work.links || [];
  const related = work.related || [];
  return `<div class="container inner-page work-detail-page">
    <nav class="crumbs" aria-label="面包屑">${crumb([{ label: "首页", href: "#/" }, { label: "作品", href: "#/works" }, { label: work.name }])}</nav>
    <header class="work-detail-head">
      <div class="work-detail-title">
        <div class="meta-line"><span>${esc(work.category)}</span><span>v${esc(work.version)}</span><span>更新于 ${formatDate(work.updatedAt)}</span><button type="button" class="help-dot help-dot-inline" data-help="work" aria-label="查看作品数据说明">?</button></div>
        <h1>${esc(work.name)}</h1>
        <p>${esc(work.summary)}</p>
      </div>
      <div class="work-detail-actions">
        ${links.map((link) => `<a class="btn btn-ghost btn-small" href="${esc(link.url)}" target="_blank" rel="noreferrer">${esc(link.platformLabel)} <span aria-hidden="true">↗</span></a>`).join("")}
        <button type="button" class="btn btn-ghost btn-small" data-soon="收藏">收藏</button>
        <button type="button" class="btn btn-ghost btn-small" data-soon="分享">分享</button>
      </div>
    </header>
    <section class="work-gallery" aria-label="项目截图">
      <div class="work-gallery-main">
        ${images.length ? `<img src="${esc(activeImage.src)}" alt="${esc(activeImage.alt || work.name)}" />` : `<span class="mark-placeholder">${brandImages()}<span>暂无主图</span></span>`}
        ${images.length > 1 ? `<button type="button" class="gallery-arrow gallery-prev" data-gallery-prev aria-label="上一张">←</button><button type="button" class="gallery-arrow gallery-next" data-gallery-next aria-label="下一张">→</button><span class="gallery-count">${pad2(galleryIndex + 1)} / ${pad2(images.length)}</span>` : ""}
      </div>
      ${images.length > 1 ? `<div class="gallery-thumbs">${images.map((image, index) => `<button type="button" class="gallery-thumb${index === galleryIndex ? " is-active" : ""}" data-gallery-index="${index}" aria-label="查看第 ${index + 1} 张截图"><img src="${esc(image.src)}" alt="" /></button>`).join("")}</div>` : ""}
    </section>
    <section class="platform-board" aria-label="分平台记录">
      <div class="board-head"><h2>分平台记录</h2><button type="button" class="help-dot help-dot-inline" data-help="work" aria-label="查看分平台数据说明">?</button></div>
      <div class="platform-lanes">${lanes.map((lane) => `<article class="platform-lane"><header><span class="lane-dot"></span><h3>${esc(lane.label)}</h3><small>${esc(lane.source)}</small></header><dl>${lane.items.map((item) => `<div class="${item.missing ? "is-missing" : ""}"><dt>${esc(item.label)}</dt><dd>${esc(item.value)}</dd><span>${esc(item.period)}</span></div>`).join("")}</dl></article>`).join("")}</div>
    </section>
    <div class="work-body-grid">
      <section class="work-docs">
        <nav class="doc-tabs" role="tablist" aria-label="项目资料">${tabs.map((tab) => `<button type="button" role="tab" aria-selected="${tab.id === docTab}" class="doc-tab${tab.id === docTab ? " is-active" : ""}" data-doc-tab="${esc(tab.id)}">${esc(tab.label)}</button>`).join("")}</nav>
        <article class="prose doc-prose">${docs || `<div class="empty-state"><strong>这一栏暂时没有内容</strong></div>`}</article>
      </section>
      <aside class="work-aside">
        <section class="aside-block"><h3>发布记录</h3>${links.length ? `<div class="link-list">${links.map((link) => `<a href="${esc(link.url)}" target="_blank" rel="noreferrer"><span><strong>${esc(link.platformLabel)}</strong><small>${esc(link.accountName || link.handle || "")}</small></span><code>${esc(link.resourceId)}</code><span class="link-arrow" aria-hidden="true">↗</span></a>`).join("")}</div>` : `<p class="muted-text">暂未关联发布平台</p>`}</section>
        <section class="aside-block"><h3>版本与更新</h3><dl class="aside-meta"><div><dt>当前版本</dt><dd>v${esc(work.version)}</dd></div><div><dt>最近更新</dt><dd>${formatDate(work.updatedAt)}</dd></div><div><dt>许可证</dt><dd>${esc(work.license || "—")}</dd></div><div><dt>同步时间</dt><dd>${formatDate(work.syncedAt)}</dd></div></dl></section>
        <button type="button" class="btn btn-outline btn-wide" data-soon="安装与下载">安装与下载 <span aria-hidden="true">↗</span></button>
      </aside>
    </div>
    ${related.length ? `<section class="related-block"><div class="section-heading"><div><span class="section-kicker">Related discussions</span><h2>相关讨论</h2></div><a class="text-link" href="#/community">全部讨论 <span aria-hidden="true">↗</span></a></div><div class="preview-thread-list">${related.map(previewThread).join("")}</div></section>` : ""}
  </div>`;
}

/* -------------------------------------------------------------------------- */
/* Community                                                                  */
/* -------------------------------------------------------------------------- */

function communityMatches(item, filter) {
  if (filter === "all") return true;
  if (filter === "feedback") return item.type === "feedback";
  return item.type === filter;
}

function communityRows(items) {
  return items.map((item, index) => `<article class="thread-row${item.pinned ? " is-pinned" : ""}">
    <span class="thread-index">${pad2(index + 1)}</span>
    <div class="thread-copy">
      <div class="thread-labels"><span class="type-tag type-${esc(item.type)}${item.type === "feedback" && item.category === "bug" ? " type-bug" : ""}">${esc(contentLabel(item))}</span>${item.pinned ? `<span class="pin-tag">置顶</span>` : ""}<span class="thread-date">${formatDate(item.updatedAt || item.createdAt)}</span></div>
      <h2><a href="#/community/${encodeURIComponent(item.slug)}">${esc(item.title)}</a></h2>
      <p>${esc(item.excerpt || "")}</p>
      <div class="thread-meta"><span>${esc(item.author || "ZHIRAI")}</span><span>${item.replyCount || 0} 条回复</span></div>
    </div>
    <a class="thread-arrow" href="#/community/${encodeURIComponent(item.slug)}" aria-label="打开 ${esc(item.title)}">↗</a>
  </article>`).join("");
}

function communityPage() {
  const sorted = [...D.community].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  const items = sorted.filter((item) => communityMatches(item, state.communityFilter));
  const feedbackCount = D.community.filter((item) => item.type === "feedback").length;
  const tabs = [
    ["all", "全部", D.community.length],
    ["post", "讨论", D.community.filter((item) => item.type === "post").length],
    ["feedback", "建议与 Bug", feedbackCount],
    ["announcement", "公告", D.community.filter((item) => item.type === "announcement").length],
  ].map(([id, label, count]) => `<button type="button" class="filter-button${state.communityFilter === id ? " is-active" : ""}" data-community-filter="${id}">${label}<span>${pad2(count)}</span></button>`).join("");
  return `<div class="container inner-page">
    ${pageHead("社区", "community", { aside: `<a class="btn btn-primary btn-small" href="#/login">登录后发帖 <span aria-hidden="true">↗</span></a>` })}
    <div class="filter-row"><div class="filter-group" role="group" aria-label="按内容类型筛选">${tabs}</div><span class="filter-count">${pad2(items.length)} 条内容</span></div>
    <div class="thread-list">${items.length ? communityRows(items) : `<div class="empty-state"><strong>这里还没有内容</strong></div>`}</div>
  </div>`;
}

function topicPage(slug) {
  const item = D.community.find((entry) => entry.slug === slug);
  if (!item) return notFoundPage();
  const replies = [...(item.replies || [])].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return `<div class="container inner-page topic-page">
    <nav class="crumbs" aria-label="面包屑">${crumb([{ label: "首页", href: "#/" }, { label: "社区", href: "#/community" }, { label: item.title }])}</nav>
    <header class="topic-head">
      <div class="thread-labels"><span class="type-tag type-${esc(item.type)}${item.type === "feedback" && item.category === "bug" ? " type-bug" : ""}">${esc(contentLabel(item))}</span>${item.pinned ? '<span class="pin-tag">置顶</span>' : ""}<button type="button" class="help-dot help-dot-inline" data-help="community" aria-label="查看社区说明">?</button></div>
      <h1>${esc(item.title)}</h1>
      <div class="byline"><span class="avatar">${initials(item.author || "ZHIRAI")}</span><div><strong>${esc(item.author || "ZHIRAI")}</strong><small>发布于 ${formatDateTime(item.createdAt)} · ${item.replyCount || 0} 条回复</small></div></div>
    </header>
    <div class="topic-layout">
      <article class="topic-main">
        <div class="prose topic-body">${item.html || `<p>${esc(item.excerpt || "")}</p>`}</div>
        <section class="replies-block">
          <div class="section-heading compact-heading"><h2>回复 <span>${replies.length}</span></h2></div>
          ${replies.length ? replies.map((reply, index) => `<article class="reply-item"><span class="avatar avatar-small">${initials(reply.author || "ZHIRAI")}</span><div class="reply-copy"><header><strong>${esc(reply.author || "ZHIRAI")}</strong><time>${formatDateTime(reply.createdAt)}</time><span class="reply-no">#${index + 2}</span></header><p>${esc(reply.body)}</p></div></article>`).join("") : `<div class="empty-state"><strong>还没有回复</strong><span>登录后留下第一条回复</span></div>`}
        </section>
        <section class="composer guest-composer"><div><strong>想参与这条讨论？</strong><span>登录后即可回复。</span></div><a class="btn btn-primary btn-small" href="#/login">登录 / 注册 <span aria-hidden="true">↗</span></a></section>
      </article>
      <aside class="topic-aside">
        <section class="aside-block"><h3>本帖信息</h3><dl class="aside-meta"><div><dt>类型</dt><dd>${esc(contentLabel(item))}</dd></div><div><dt>回复</dt><dd>${pad2(replies.length)}</dd></div><div><dt>更新</dt><dd>${formatDate(item.updatedAt || item.createdAt)}</dd></div></dl></section>
        <a class="text-link" href="#/community">返回社区 <span aria-hidden="true">↗</span></a>
      </aside>
    </div>
  </div>`;
}

/* -------------------------------------------------------------------------- */
/* Experiences                                                                */
/* -------------------------------------------------------------------------- */

function experienceCategories() {
  return ["all", ...new Set(D.experiences.map((item) => item.category))];
}

function experiencesPage() {
  const items = D.experiences.filter((item) => state.experienceFilter === "all" || item.category === state.experienceFilter);
  const filters = experienceCategories().map((category) => `<button type="button" class="filter-button${state.experienceFilter === category ? " is-active" : ""}" data-experience-filter="${esc(category)}">${category === "all" ? "全部" : esc(LABELS[category] || category)}<span>${pad2(category === "all" ? D.experiences.length : D.experiences.filter((item) => item.category === category).length)}</span></button>`).join("");
  return `<div class="container inner-page">
    ${pageHead("经验", "experiences", { aside: `<div class="page-head-note"><span>${pad2(items.length)}</span><small>篇记录</small></div>` })}
    <div class="filter-row"><div class="filter-group" role="group" aria-label="按经验分类筛选">${filters}</div></div>
    <div class="essay-index">${items.map((item, index) => `<article class="essay-row${index === 0 ? " is-feature" : ""}"><span class="essay-no">${pad2(D.experiences.findIndex((entry) => entry.id === item.id) + 1)}</span><div class="essay-copy"><div class="meta-line"><span>${esc(LABELS[item.category] || item.category)}</span><span>${formatDate(item.updatedAt || item.createdAt)}</span><span>${readingMinutes(item.html)} 分钟阅读</span></div><h2><a href="#/experiences/${encodeURIComponent(item.slug)}">${esc(item.title)}</a></h2><p>${esc(item.excerpt || "")}</p><a class="text-link" href="#/experiences/${encodeURIComponent(item.slug)}">阅读全文 <span aria-hidden="true">↗</span></a></div><a class="essay-arrow" href="#/experiences/${encodeURIComponent(item.slug)}" aria-label="阅读 ${esc(item.title)}">↗</a></article>`).join("") || `<div class="empty-state"><strong>这一分类还没有文章</strong></div>`}</div>
  </div>`;
}

function experienceDetailPage(slug) {
  const item = D.experiences.find((entry) => entry.slug === slug);
  if (!item) return notFoundPage();
  const index = D.experiences.findIndex((entry) => entry.id === item.id);
  const next = D.experiences[(index + 1) % D.experiences.length];
  return `<div class="container inner-page article-page">
    <nav class="crumbs" aria-label="面包屑">${crumb([{ label: "首页", href: "#/" }, { label: "经验", href: "#/experiences" }, { label: item.title }])}</nav>
    <div class="article-layout">
      <article class="article-main">
        <header class="article-head">
          <div class="meta-line"><span>${esc(LABELS[item.category] || item.category)}</span><span>${formatDate(item.updatedAt || item.createdAt)}</span><span>${readingMinutes(item.html)} 分钟阅读</span><button type="button" class="help-dot help-dot-inline" data-help="experiences" aria-label="查看经验说明">?</button></div>
          <h1>${esc(item.title)}</h1>
          <p class="article-lede">${esc(item.excerpt || "")}</p>
          <div class="byline"><span class="avatar avatar-small">${initials(item.author || "ZHIRAI")}</span><div><strong>${esc(item.author || "ZHIRAI")}</strong><small>独立开发者 · ZHIRAI</small></div></div>
        </header>
        <div class="prose article-body">${item.html || ""}</div>
        <a class="text-link article-back" href="#/experiences">返回经验列表 <span aria-hidden="true">↗</span></a>
      </article>
      <aside class="article-aside">
        <section class="aside-block"><h3>关于作者</h3><div class="author-mini"><span class="avatar">Z</span><div><strong>ZHIRAI</strong><small>独立开发者 · 个人作品站</small></div></div></section>
        <section class="aside-block"><h3>继续阅读</h3><a class="aside-next" href="#/experiences/${encodeURIComponent(next.slug)}"><small>${esc(LABELS[next.category] || next.category)}</small><strong>${esc(next.title)}</strong><span aria-hidden="true">↗</span></a></section>
      </aside>
    </div>
  </div>`;
}

/* -------------------------------------------------------------------------- */
/* Resources                                                                  */
/* -------------------------------------------------------------------------- */

function resourceCategories() {
  return ["all", ...new Set(D.resources.map((item) => item.category))];
}

function resourcesPage() {
  const items = D.resources.filter((item) => state.resourceFilter === "all" || item.category === state.resourceFilter);
  const filters = resourceCategories().map((category) => `<button type="button" class="filter-button${state.resourceFilter === category ? " is-active" : ""}" data-resource-filter="${esc(category)}">${category === "all" ? "全部" : esc(category)}<span>${pad2(category === "all" ? D.resources.length : D.resources.filter((item) => item.category === category).length)}</span></button>`).join("");
  return `<div class="container inner-page">
    ${pageHead("工具与资源", "resources", { aside: `<div class="page-head-note"><span>${pad2(items.length)}</span><small>条资源</small></div>` })}
    <div class="filter-row"><div class="filter-group" role="group" aria-label="按资源分类筛选">${filters}</div></div>
    <section class="resource-list" aria-label="资源目录">${items.map((item, index) => `<article class="resource-row"><span class="resource-no">${pad2(D.resources.findIndex((entry) => entry.id === item.id) + 1)}</span><div class="resource-copy"><div class="meta-line"><span>${esc(item.category)}</span><span>${esc(shortHost(item.url))}</span></div><h2><a href="#/resources/${encodeURIComponent(item.slug)}">${esc(item.title)}</a></h2><p>${esc(item.excerpt || "")}</p></div><div class="resource-actions"><a class="text-link" href="#/resources/${encodeURIComponent(item.slug)}">详情</a><a class="resource-open" href="${esc(item.url)}" target="_blank" rel="noreferrer" aria-label="打开 ${esc(item.title)} 官网">打开 <span aria-hidden="true">↗</span></a></div></article>`).join("")}</section>
  </div>`;
}

function resourceDetailPage(slug) {
  const item = D.resources.find((entry) => entry.slug === slug);
  if (!item) return notFoundPage();
  return `<div class="container inner-page article-page">
    <nav class="crumbs" aria-label="面包屑">${crumb([{ label: "首页", href: "#/" }, { label: "工具与资源", href: "#/resources" }, { label: item.title }])}</nav>
    <div class="article-layout">
      <article class="article-main">
        <header class="article-head">
          <div class="meta-line"><span>${esc(item.category)}</span><span>${esc(shortHost(item.url))}</span><span>更新于 ${formatDate(item.updatedAt || item.createdAt)}</span><button type="button" class="help-dot help-dot-inline" data-help="resources" aria-label="查看资源说明">?</button></div>
          <h1>${esc(item.title)}</h1>
          <p class="article-lede">${esc(item.excerpt || "")}</p>
        </header>
        <div class="prose article-body">${item.html || ""}</div>
        <a class="text-link article-back" href="#/resources">返回资源列表 <span aria-hidden="true">↗</span></a>
      </article>
      <aside class="article-aside">
        <section class="aside-block resource-cta"><h3>官方入口</h3><code>${esc(shortHost(item.url))}</code><a class="btn btn-primary btn-wide" href="${esc(item.url)}" target="_blank" rel="noreferrer">前往官网 <span aria-hidden="true">↗</span></a></section>
        <section class="aside-block"><h3>收录信息</h3><dl class="aside-meta"><div><dt>分类</dt><dd>${esc(item.category)}</dd></div><div><dt>整理</dt><dd>${esc(item.author || "ZHIRAI")}</dd></div><div><dt>更新</dt><dd>${formatDate(item.updatedAt || item.createdAt)}</dd></div></dl></section>
      </aside>
    </div>
  </div>`;
}

/* -------------------------------------------------------------------------- */
/* About                                                                      */
/* -------------------------------------------------------------------------- */

function aboutPage() {
  const links = (D.about.links || []).map((link) => {
    const href = link.url.startsWith("/") ? `#${link.url}` : link.url;
    const external = /^https?:/.test(link.url);
    return `<a class="about-link" href="${esc(href)}" ${external ? 'target="_blank" rel="noreferrer"' : ""}>${esc(link.label)} <span aria-hidden="true">↗</span></a>`;
  }).join("");
  const titleLines = (() => {
    const comma = D.about.title.indexOf("，");
    if (comma < 0) return [D.about.title];
    return [D.about.title.slice(0, comma + 1), D.about.title.slice(comma + 1)].filter(Boolean);
  })();
  return `<div class="about-page">
    <div class="container">
      <div class="about-grid">
        <div class="about-lead"><div class="about-kicker"><span class="section-kicker">ZHIRAI / 独立开发者</span><button type="button" class="help-dot" data-help="about" aria-label="查看关于页面说明">?</button></div><h1>${titleLines.map((line) => `<span>${esc(line)}</span>`).join("")}</h1><div class="about-links">${links}<a class="about-link" href="mailto:${esc(D.about.email)}">联系邮箱 <span aria-hidden="true">↗</span></a></div></div>
        <div class="about-body"><div class="prose about-prose">${D.about.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}</div><div class="about-signature"><span class="avatar">Z</span><div><strong>ZHIRAI</strong><small>独立开发者 · ${esc(D.about.email)}</small></div></div></div>
      </div>
    </div>
  </div>`;
}

/* -------------------------------------------------------------------------- */
/* Login                                                                      */
/* -------------------------------------------------------------------------- */

function loginPage() {
  const register = state.loginMode === "register";
  return `<div class="auth-page">
    <div class="container auth-grid">
      <section class="auth-art">
        <img src="/assets/works/short-drama-1.png" alt="ZHIRAI 短剧 Agent 插件" />
        <div class="auth-art-copy"><span class="section-kicker">ZHIRAI / MEMBER</span><strong>登录，继续你的<br />作品与讨论。</strong><small>ZHIRAI 短剧 Agent 插件 · 演示截图</small></div>
      </section>
      <section class="auth-panel">
        <div class="auth-panel-head"><span class="section-kicker">${register ? "CREATE ACCOUNT" : "WELCOME BACK"}</span><h1>${register ? "注册" : "登录"}<button type="button" class="help-dot help-dot-inline" data-help="login" aria-label="查看登录说明">?</button></h1></div>
        <div class="auth-tabs" role="tablist">${[["login", "登录"], ["register", "注册"]].map(([id, label]) => `<button type="button" role="tab" aria-selected="${state.loginMode === id}" class="${state.loginMode === id ? "is-active" : ""}" data-login-mode="${id}">${label}</button>`).join("")}</div>
        <form id="login-form" class="auth-form" novalidate>
          ${register ? `<label class="field"><span>昵称</span><input name="nickname" placeholder="在社区显示的名字" autocomplete="nickname" /></label>` : ""}
          <label class="field"><span>用户名</span><input name="username" placeholder="输入用户名" autocomplete="username" /></label>
          <label class="field"><span>密码</span><input name="password" type="password" placeholder="输入密码" autocomplete="${register ? "new-password" : "current-password"}" /></label>
          <p class="form-error" data-form-error></p>
          <button type="submit" class="btn btn-primary btn-wide">${register ? "创建账号" : "进入个人站"} <span aria-hidden="true">↗</span></button>
        </form>
        ${register ? "" : `<div class="demo-account"><div><span>演示账号</span><code>demo</code><span>密码</span><code>zhirai-demo-user</code></div><button type="button" class="btn btn-ghost btn-small" data-fill-demo>填入</button></div>`}
        ${register ? `<p class="auth-switch">已有账号？<button type="button" class="text-button" data-login-mode="login">去登录</button></p>` : `<p class="auth-switch">第一次来？<button type="button" class="text-button" data-login-mode="register">创建一个账号</button></p>`}
      </section>
    </div>
  </div>`;
}

/* -------------------------------------------------------------------------- */
/* Account / messages                                                         */
/* -------------------------------------------------------------------------- */

function accountTabs(active) {
  return `<nav class="account-tabs" aria-label="用户中心">${[["#/account", "overview", "概览"], ["#/account/favorites", "favorites", "我的收藏"], ["#/account/messages", "messages", "我的消息"], ["#/account/profile", "profile", "资料"]].map(([href, id, label]) => `<a href="${href}" class="${active === id ? "is-active" : ""}">${label}${id === "messages" && D.myMessages.length ? `<span>${pad2(D.myMessages.length)}</span>` : ""}</a>`).join("")}</nav>`;
}

function messageThread(message) {
  const local = state.localReplies[message.id] || [];
  const replies = [...(message.replies || []), ...local].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const merged = [
    { id: `${message.id}_initial`, authorId: message.userId, author: message.name, body: message.body, createdAt: message.createdAt, inbound: true },
    ...replies.map((reply) => ({ ...reply, inbound: reply.authorId === message.userId || reply.author === message.name })),
  ].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return `<div class="thread-conversation">${merged.map((entry) => `<article class="message-bubble${entry.inbound ? " is-mine" : ""}"><header><strong>${esc(entry.author || "ZHIRAI")}</strong><time>${formatDateTime(entry.createdAt)}</time></header><p>${esc(entry.body)}</p></article>`).join("")}</div>`;
}

function messagesPanel() {
  const messages = [...D.myMessages].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  if (!messages.length) return `<div class="empty-state"><strong>还没有消息</strong><span>通过「联系与反馈」发来的消息会出现在这里。</span><a class="btn btn-primary btn-small" href="#/about">前往联系</a></div>`;
  const selected = messages.find((message) => message.id === state.messageId) || messages[0];
  const count = (selected.replies?.length || 0) + (D.myMessages.filter((message) => message.id === selected.id).length ? 1 : 0) + (state.localReplies[selected.id]?.length || 0);
  return `<div class="account-messages">
    <aside class="message-list" aria-label="消息列表">${messages.map((message) => `<button type="button" class="message-list-item${message.id === selected.id ? " is-active" : ""}" data-message-id="${esc(message.id)}"><span class="message-list-top"><strong>${esc(message.subject)}</strong><time>${formatDate(message.updatedAt || message.createdAt)}</time></span><span class="message-list-sub">${esc(message.channel === "site_message" ? "站内信" : message.channel === "support" ? "客服消息" : message.channel === "feedback" ? "用户反馈" : "联系表单")}<span class="status-badge ${message.status === "resolved" ? "is-resolved" : ""}">${message.status === "resolved" ? "已处理" : "待处理"}</span></span></button>`).join("")}</aside>
    <section class="message-detail">
      <header class="message-detail-head"><div><span class="type-tag type-feedback">${esc(selected.channel === "site_message" ? "站内信" : selected.channel === "support" ? "客服消息" : "联系表单")}</span><h2>${esc(selected.subject)}</h2></div><span class="status-badge ${selected.status === "resolved" ? "is-resolved" : ""}">${selected.status === "resolved" ? "已处理" : "待处理"}</span></header>
      <p class="message-meta">${formatDateTime(selected.createdAt)} · ${count} 条消息</p>
      ${messageThread(selected)}
      <form class="thread-reply" data-reply-form="${esc(selected.id)}"><label class="field"><span>继续回复</span><textarea name="body" rows="3" placeholder="写下你的回复…"></textarea></label><div class="thread-reply-foot"><button type="submit" class="btn btn-primary btn-small">发送回复 <span aria-hidden="true">↗</span></button></div></form>
    </section>
  </div>`;
}

function accountPage(tab) {
  const viewer = D.viewer;
  const active = ["overview", "favorites", "messages", "profile"].includes(tab) ? tab : "overview";
  const favorites = D.works.filter((work) => (D.favoriteWorkIds || []).includes(work.id));
  const recentMessages = [...D.myMessages].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  let content = "";
  if (active === "favorites") {
    content = favorites.length ? `<div class="work-card-grid account-favorites">${favorites.map(workCard).join("")}</div>` : `<div class="empty-state"><strong>还没有收藏作品</strong><span>看到想留着的作品，可以在项目页点亮收藏。</span><a class="btn btn-primary btn-small" href="#/works">去作品页 <span aria-hidden="true">↗</span></a></div>`;
  } else if (active === "messages") {
    content = messagesPanel();
  } else if (active === "profile") {
    content = `<div class="account-profile"><section class="profile-card"><span class="avatar avatar-large">${initials(viewer.nickname || viewer.username)}</span><div><h2>${esc(viewer.nickname || viewer.username)}</h2><span>@${esc(viewer.username)}</span></div></section><dl class="profile-fields"><div><dt>邮箱</dt><dd>${esc(viewer.email || "未填写")}</dd></div><div><dt>注册时间</dt><dd>${formatDate(viewer.joinedAt)}</dd></div><div><dt>最近登录</dt><dd>${formatDate(viewer.lastLoginAt)}</dd></div><div><dt>个人简介</dt><dd>${esc(viewer.bio || "未填写")}</dd></div></dl><button type="button" class="btn btn-ghost btn-small" data-soon="资料编辑">编辑资料</button></div>`;
  } else {
    content = `<section class="overview-banner"><div class="overview-hello"><span class="section-kicker">MEMBER SPACE</span><h2>你好，${esc(viewer.nickname || viewer.username)}</h2></div><div class="overview-stats"><a href="#/account/favorites"><strong>${pad2(favorites.length)}</strong><span>收藏的作品</span></a><a href="#/account/messages"><strong>${pad2(D.myMessages.length)}</strong><span>站内消息</span></a><span><strong>${formatDate(viewer.joinedAt)}</strong><span>加入于</span></span></div></section>
      <div class="account-grid">
        <section class="account-panel"><div class="section-heading compact-heading"><h2>收藏的作品</h2><a class="text-link" href="#/account/favorites">全部收藏 <span aria-hidden="true">↗</span></a></div>${favorites.length ? favorites.map((work) => `<a class="mini-work-row" href="#/works/${encodeURIComponent(work.slug)}"><img src="${esc(workImage(work))}" alt="" /><span><strong>${esc(work.name)}</strong><small>${esc(work.category)} · v${esc(work.version)}</small></span><span aria-hidden="true">↗</span></a>`).join("") : `<div class="empty-inline"><span>还没有收藏作品。</span><a class="text-link" href="#/works">浏览作品 <span aria-hidden="true">↗</span></a></div>`}</section>
        <section class="account-panel"><div class="section-heading compact-heading"><h2>最近消息</h2><a class="text-link" href="#/account/messages">全部消息 <span aria-hidden="true">↗</span></a></div>${recentMessages.length ? recentMessages.slice(0, 3).map((message) => `<a class="mini-message-row" href="#/account/messages?id=${encodeURIComponent(message.id)}"><span><strong>${esc(message.subject)}</strong><small>${esc(message.channel === "site_message" ? "站内信" : "联系与反馈")} · ${formatDate(message.updatedAt || message.createdAt)}</small></span><span class="status-badge ${message.status === "resolved" ? "is-resolved" : ""}">${message.status === "resolved" ? "已处理" : "待处理"}</span></a>`).join("") : `<div class="empty-inline"><span>暂时没有消息。</span><a class="text-link" href="#/about">联系与反馈 <span aria-hidden="true">↗</span></a></div>`}</section>
      </div>
      <section class="account-recommend"><div class="section-heading compact-heading"><div><span class="section-kicker">Selected works</span><h2>本期在展</h2></div><a class="text-link" href="#/works">全部作品 <span aria-hidden="true">↗</span></a></div><div class="work-card-grid">${D.home.featured.slice(0, 3).map(workCard).join("")}</div></section>`;
  }
  return `<div class="container inner-page account-page">
    ${pageHead("用户中心", "account", { aside: `<button type="button" class="btn btn-ghost btn-small" data-logout>退出登录 <span aria-hidden="true">↗</span></button>` })}
    ${accountTabs(active)}
    <div class="account-body">${content}</div>
  </div>`;
}

/* -------------------------------------------------------------------------- */
/* Help / not found                                                           */
/* -------------------------------------------------------------------------- */

function notFoundPage() {
  return `<div class="container inner-page"><div class="empty-state not-found"><span class="section-kicker">404</span><strong>这一页不在这里</strong><span>可能是地址写错了，或者内容已经被移走。</span><a class="btn btn-primary btn-small" href="#/">回首页 <span aria-hidden="true">↗</span></a></div></div>`;
}

function helpModal(key) {
  const data = HELP[key] || HELP.site;
  return `<div class="modal-backdrop" data-modal-backdrop><div class="help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title"><div class="help-modal-head"><h2 id="help-title">${esc(data.title)}</h2><button type="button" class="help-close" data-close-help aria-label="关闭说明">×</button></div><div class="help-modal-body">${data.body.map((line) => `<p>${esc(line)}</p>`).join("")}</div><button type="button" class="btn btn-primary btn-small help-modal-ok" data-close-help>知道了</button></div></div>`;
}

/* -------------------------------------------------------------------------- */
/* Render                                                                     */
/* -------------------------------------------------------------------------- */

function renderApp(scroll = true) {
  const route = parseRoute();
  const [section = "", sub = ""] = route.seg;
  document.documentElement.dataset.theme = state.theme;
  let body = "";
  let active = "";
  if (!section) {
    body = homePage();
  } else if (section === "works") {
    active = "works";
    body = sub ? workDetailPage(sub) : worksPage();
  } else if (section === "community") {
    active = "community";
    body = sub ? topicPage(sub) : communityPage();
  } else if (section === "experiences") {
    active = "experiences";
    body = sub ? experienceDetailPage(sub) : experiencesPage();
  } else if (section === "resources") {
    active = "resources";
    body = sub ? resourceDetailPage(sub) : resourcesPage();
  } else if (section === "about") {
    active = "about";
    body = aboutPage();
  } else if (section === "login") {
    body = loginPage();
  } else if (section === "account") {
    body = accountPage(sub || "overview");
  } else {
    body = notFoundPage();
  }
  document.querySelector("#app").innerHTML = `${demoStrip()}${headerMarkup(isAuthed(), active)}<main class="site-main">${body}</main>${footerMarkup()}`;
  document.title = `${active ? (NAV.find((item) => item.id === active)?.label || "ZHIRAI") + "｜" : section === "account" ? "用户中心｜" : ""}ZHIRAI · 客户端设计样稿`;
  if (scroll) window.scrollTo(0, 0);
}

function openHelp(key) {
  document.querySelector("#helpRoot").innerHTML = helpModal(key);
  document.querySelector("[data-close-help]")?.focus();
}

function closeHelp() {
  document.querySelector("#helpRoot").innerHTML = "";
}

function closeStatPanels() {
  document.querySelectorAll(".stat-metric-wrap.is-open").forEach((wrap) => {
    wrap.classList.remove("is-open");
    wrap.querySelector("[data-stat-toggle]")?.setAttribute("aria-expanded", "false");
  });
}

function positionStatPanel(trigger) {
  const wrap = trigger.closest(".stat-metric-wrap");
  const tip = wrap?.querySelector(".stat-tip");
  if (!wrap || !tip) return;
  const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom || 0;
  const aboveTop = trigger.getBoundingClientRect().top - tip.offsetHeight - 10;
  wrap.classList.toggle("is-below", aboveTop < headerBottom + 8);
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const helpButton = target.closest("[data-help]");
  if (helpButton) {
    openHelp(helpButton.dataset.help);
    return;
  }
  if (target.matches("[data-modal-backdrop]") || target.closest("[data-close-help]")) {
    closeHelp();
    return;
  }
  const statButton = target.closest("[data-stat-toggle]");
  if (statButton) {
    const wrap = statButton.closest(".stat-metric-wrap");
    const willOpen = !wrap.classList.contains("is-open");
    closeStatPanels();
    if (willOpen) {
      wrap.classList.add("is-open");
      statButton.setAttribute("aria-expanded", "true");
      positionStatPanel(statButton);
    }
    return;
  }
  if (target.closest("[data-stat-close]")) {
    closeStatPanels();
    return;
  }
  if (!target.closest(".stat-metric-wrap")) closeStatPanels();
  if (target.closest("[data-theme-toggle]")) {
    state.theme = state.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("zhirai-client-preview-theme", state.theme);
    } catch {
      // The preview still works without storage.
    }
    renderApp(false);
    return;
  }
  if (target.closest("[data-mobile-toggle]")) {
    state.mobileNav = !state.mobileNav;
    renderApp(false);
    return;
  }
  const navLink = target.closest(".site-nav a");
  if (navLink && state.mobileNav) state.mobileNav = false;
  const workFilter = target.closest("[data-work-filter]");
  if (workFilter) {
    state.workFilter = workFilter.dataset.workFilter;
    renderApp(false);
    return;
  }
  const communityFilter = target.closest("[data-community-filter]");
  if (communityFilter) {
    state.communityFilter = communityFilter.dataset.communityFilter;
    renderApp(false);
    return;
  }
  const experienceFilter = target.closest("[data-experience-filter]");
  if (experienceFilter) {
    state.experienceFilter = experienceFilter.dataset.experienceFilter;
    renderApp(false);
    return;
  }
  const resourceFilter = target.closest("[data-resource-filter]");
  if (resourceFilter) {
    state.resourceFilter = resourceFilter.dataset.resourceFilter;
    renderApp(false);
    return;
  }
  if (target.closest("[data-gallery-prev]")) {
    const count = D.workDetails?.[parseRoute().seg[1]]?.work.images?.length || 0;
    state.galleryIndex = (state.galleryIndex - 1 + count) % Math.max(1, count);
    renderApp(false);
    return;
  }
  if (target.closest("[data-gallery-next]")) {
    const count = D.workDetails?.[parseRoute().seg[1]]?.work.images?.length || 0;
    state.galleryIndex = (state.galleryIndex + 1) % Math.max(1, count);
    renderApp(false);
    return;
  }
  const galleryIndex = target.closest("[data-gallery-index]");
  if (galleryIndex) {
    state.galleryIndex = Number(galleryIndex.dataset.galleryIndex) || 0;
    renderApp(false);
    return;
  }
  const docTab = target.closest("[data-doc-tab]");
  if (docTab) {
    state.docTab = docTab.dataset.docTab;
    renderApp(false);
    return;
  }
  const loginMode = target.closest("[data-login-mode]");
  if (loginMode) {
    state.loginMode = loginMode.dataset.loginMode;
    renderApp(false);
    return;
  }
  if (target.closest("[data-fill-demo]")) {
    const form = document.querySelector("#login-form");
    if (form) {
      form.elements.username.value = "demo";
      form.elements.password.value = "zhirai-demo-user";
      const error = form.querySelector("[data-form-error]");
      if (error) error.textContent = "";
    }
    return;
  }
  if (target.closest("[data-logout]")) {
    state.authed = false;
    go("#/login");
    return;
  }
  const messageButton = target.closest("[data-message-id]");
  if (messageButton) {
    state.messageId = messageButton.dataset.messageId;
    renderApp(false);
    return;
  }
  const soon = target.closest("[data-soon]");
  if (soon) {
    toast(`${soon.dataset.soon}将在确认设计后接入真实交互。`);
  }
});

document.addEventListener("pointerover", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const statButton = target.closest("[data-stat-toggle]");
  if (statButton) positionStatPanel(statButton);
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && target.matches("[data-work-sort]")) {
    state.workSort = target.value;
    renderApp(false);
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  if (form.id === "login-form") {
    event.preventDefault();
    const username = form.elements.username?.value.trim();
    const password = form.elements.password?.value;
    const error = form.querySelector("[data-form-error]");
    if (!username || !password) {
      if (error) error.textContent = "请填写用户名和密码。";
      return;
    }
    if (state.loginMode === "register" && !form.elements.nickname?.value.trim()) {
      if (error) error.textContent = "请填写一个昵称。";
      return;
    }
    state.authed = true;
    go("#/account");
    return;
  }
  const replyForm = form.closest("[data-reply-form]");
  if (replyForm) {
    event.preventDefault();
    const id = replyForm.dataset.replyForm;
    const body = replyForm.elements.body.value.trim();
    if (!body) return;
    state.localReplies[id] = [...(state.localReplies[id] || []), { id: `local_${Date.now()}`, authorId: D.viewer.id, author: D.viewer.nickname, body, createdAt: new Date().toISOString() }];
    renderApp(false);
    toast("静态样稿：回复只保留在当前页面");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeHelp();
    closeStatPanels();
  }
});

window.addEventListener("hashchange", () => {
  state.galleryIndex = 0;
  state.docTab = "intro";
  state.mobileNav = false;
  const route = parseRoute();
  if (route.seg[0] === "account") {
    const id = route.query.get("id");
    state.messageId = id || null;
  }
  renderApp(true);
});

renderApp(true);
