/* 公开路由：公共配置 / 主题 / favicon / player / admin 入口
 * 由 tools/refactor-gen.js 从单文件 server.js 机械拆分生成（语句逐条保留原语义）。 */
const express = require('express');
const path = require('path');
const fs = require('fs');

/* ── 主题背景图（可选，v26.10.6）──────────────────────────────────
   由 tools/fetch-theme-media.js 抓取到 data/theme-media/（不入 git），
   可随时替换为自己的图片或清空（清空后前台自动不用背景）。
   定义在模块级：mount() 提供静态路由，mountFallback() 的着陆页也要用。 */
const APP_ROOT = path.resolve(__dirname, '..', '..');
const THEME_DATA_DIR = process.env.OPENVIDEO_DATA_DIR
    ? path.resolve(process.env.OPENVIDEO_DATA_DIR)
    : path.join(APP_ROOT, 'data');
const MEDIA_DIR = path.join(THEME_DATA_DIR, 'theme-media');
const MEDIA_RE = /^[A-Za-z0-9_-]{1,40}\.(jpg|jpeg|png|webp)$/i;
function themeImages() {
    try {
        return fs.readdirSync(MEDIA_DIR).filter((f) => MEDIA_RE.test(f)).sort();
    } catch (e) { return []; }
}

module.exports = {
    mount(ctx) {
        const { app, readConfig, getNavConfig, ROOT_DIR } = ctx;

    /* ── 原 server.js L1835-1838 ── */
    app.get('/api/config/public', (req, res) => {
        const config = readConfig();
        res.json({ code: 0, data: { cdn: config.cdn, theme: config.theme || 'bili', render: config.render, timezone: config.timezone || 'Asia/Shanghai', language: config.language || 'zh', nav: getNavConfig() } });
    });

    /* ── 原 server.js L3807-3807 ── */
    // 主题 API

    /* ── 原 server.js L3808-3808 ── */
    // ==================== 页面路由 ====================

    /* ── 原 server.js L3810-3810 ── */
    const THEME_DIR = path.join(ROOT_DIR, 'theme');

    /* ── 原 server.js L3811-3823 ── */
    app.get('/api/theme/:type/list', (req, res) => {
        const type = req.params.type === 'player' || req.params.type === 'admin' ? req.params.type : null;
        if (!type) return res.status(400).json({ code: 1, msg: '类型错误' });
        const dir = path.join(THEME_DIR, type);
        if (!fs.existsSync(dir)) return res.json({ code: 0, data: [] });
        const list = fs.readdirSync(dir).filter(n => fs.existsSync(path.join(dir, n, 'theme.json'))).map(n => {
            try {
                const j = JSON.parse(fs.readFileSync(path.join(dir, n, 'theme.json'), 'utf8'));
                return { id: j.id || n, name: j.displayName || n };
            } catch (e) { return { id: n, name: n }; }
        });
        res.json({ code: 0, data: list });
    });

    /* ── 原 server.js L3824-3831 ── */
    app.get('/api/theme/:type.css', (req, res) => {
        const type = req.params.type === 'player' || req.params.type === 'admin' ? req.params.type : null;
        if (!type) return res.status(400).json({ code: 1, msg: '类型错误' });
        const file = path.join(THEME_DIR, type + '.css');
        if (!fs.existsSync(file)) return res.status(404).json({ code: 1, msg: 'CSS 未构建' });
        res.setHeader('Content-Type', 'text/css; charset=utf-8');
        res.sendFile(file);
    });

    /* 主题背景图静态服务（白名单文件名，防目录穿越） */
    app.get('/theme-media/:file', (req, res) => {
        const name = String(req.params.file || '');
        if (!MEDIA_RE.test(name)) return res.status(400).end();
        const full = path.join(MEDIA_DIR, name);
        if (full !== MEDIA_DIR && !full.startsWith(MEDIA_DIR + path.sep)) return res.status(400).end();
        if (!fs.existsSync(full)) return res.status(404).end();
        res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
        res.sendFile(full);
    });

    /* 背景图清单（播放器等前端随机取用） */
    app.get('/api/theme-backdrop', (req, res) => {
        const imgs = themeImages();
        res.json({ code: 0, data: { images: imgs.map((f) => '/theme-media/' + f) } });
    });

    /* ── 原 server.js L3833-3836 ── */
    app.get('/favicon.ico', (req, res) => {
        res.setHeader('Content-Type', 'image/svg+xml');
        res.sendFile(path.join(ROOT_DIR, 'public', 'favicon.svg'));
    });

    /* ── 原 server.js L3838-3840 ── */
    app.get('/player/', (req, res) => {
        /* v26.10.9：同上，播放器页面也需及时更新（样式/移动端适配迭代频繁） */
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.sendFile(path.join(ROOT_DIR, 'public', 'player.html'));
    });

    },

    /* ── admin 入口兜底（原 server.js L3842-3861）：自定义 adminPath 即时生效。
       注意：由 app.js 在全部路由挂载完成后最后调用（对应原 L3850 的末位注册）；
       若随本模块按 MOUNT_ORDER 第 8 位挂载，adminPath='api' 时会剥掉 /api 前缀、
       吞掉后挂的 security/db/backup/subtitle/deps/plugins/update 模块路由 ── */
    mountFallback(ctx) {
        const { app, readConfig, ROOT_DIR } = ctx;
        function adminBasePath() {
            const config = readConfig();
            const ap = (config.security && config.security.adminPath) ? String(config.security.adminPath).replace(/^\/+|\/+$/g, '') : '';
            return ap ? '/' + ap : '/admin';
        }
        const adminStatic = express.static(path.join(ROOT_DIR, 'public'));
        /* 根路径引导页：adminPath 自定义（如 /yangyang）后 / 没有任何路由会直接 404，
           这里给出播放入口与管理入口，避免直接访问域名看到 404（v26.10.2）
           v26.10.5：升级为 MD3（Material Design 3）设计语言 —— 与后台共用色彩角色/
           形状/elevation/动效/字阶，支持明暗两种模式（prefers-color-scheme） */
        app.get('/', (req, res) => {
            const base = adminBasePath();
            const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
            const cfg = readConfig();
            const appName = (cfg && cfg.ui && cfg.ui.siteName) ? String(cfg.ui.siteName) : 'OpenVideoAPI';
            /* 随机挑一张主题背景（无图则纯渐变） */
            let bgFile = '';
            try {
                const imgs = themeImages();
                if (imgs.length) bgFile = imgs[Math.floor(Math.random() * imgs.length)];
            } catch (e) {}
            const html = `<!DOCTYPE html>
<html lang="zh"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(appName)}</title>
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/misans@4.1.0/lib/Normal/MiSans-Regular.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/misans@4.1.0/lib/Normal/MiSans-Medium.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/misans@4.1.0/lib/Normal/MiSans-Semibold.min.css">
<style>
/* ===== MD3 设计令牌（深色为主，浅色由 prefers-color-scheme 覆盖） ===== */
:root{
  --primary:#a78bfa; --primary2:#7c5cfc; --accent:#62d5ff;
  --bg:#080810; --surface:#111122; --surface2:#16162a;
  --text:#e4e4f0; --text2:#a9a9c4; --text3:#6d6d88;
  --border:rgba(255,255,255,.09);
  --md-primary-container:color-mix(in srgb,var(--primary) 24%,var(--surface));
  --md-on-primary-container:#c9b8ff;
  --md-secondary-container:color-mix(in srgb,var(--accent) 18%,var(--surface));
  --md-on-secondary-container:#a8e8ff;
  --md-surface-container:var(--surface);
  --md-surface-container-high:var(--surface2);
  --md-on-surface:var(--text);
  --md-on-surface-variant:var(--text2);
  --md-outline:color-mix(in srgb,var(--text3) 60%,transparent);
  --md-outline-variant:var(--border);
  --md-shape-sm:8px;--md-shape-md:12px;--md-shape-lg:16px;--md-shape-xl:28px;--md-shape-full:999px;
  --md-elev-1:0 1px 2px rgba(0,0,0,.30),0 1px 3px 1px rgba(0,0,0,.15);
  --md-elev-2:0 1px 2px rgba(0,0,0,.30),0 2px 6px 2px rgba(0,0,0,.15);
  --md-elev-3:0 4px 8px 3px rgba(0,0,0,.15),0 1px 3px rgba(0,0,0,.30);
  --md-ease-standard:cubic-bezier(.2,0,0,1);
  --md-ease-emphasized:cubic-bezier(.05,.7,.1,1);
  --md-dur-short:150ms;--md-dur-med:250ms;
  color-scheme:dark;
}
@media (prefers-color-scheme: light){
  :root{
    --bg:#f6f9fb; --surface:#fcffff; --surface2:#e8ecee;
    --text:#0b0f14; --text2:#404e57; --text3:#6b7880;
    --primary:#6b4fd8; --primary2:#4c37a8; --accent:#00789c;
    --border:#c3d0d8;
    --md-primary-container:color-mix(in srgb,var(--primary) 18%,#fff);
    --md-on-primary-container:#4c37a8;
    --md-secondary-container:color-mix(in srgb,var(--accent) 14%,#fff);
    --md-on-secondary-container:#005f7a;
    --md-elev-1:0 1px 2px rgba(0,0,0,.10),0 1px 3px 1px rgba(0,0,0,.06);
    --md-elev-2:0 1px 2px rgba(0,0,0,.10),0 2px 6px 2px rgba(0,0,0,.06);
    --md-elev-3:0 4px 8px 3px rgba(0,0,0,.07),0 1px 3px rgba(0,0,0,.10);
    color-scheme:light;
  }
}
*{box-sizing:border-box}
html,body{height:100%}
body{
  margin:0;display:grid;place-items:center;padding:24px;
  background:var(--bg);color:var(--md-on-surface);
  font-family:"MiSans",system-ui,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  -webkit-font-smoothing:antialiased;
  background-image:radial-gradient(ellipse 70% 55% at 50% -10%, color-mix(in srgb,var(--primary) 16%,transparent), transparent 70%);
}
/* 背景图 + MD3 渐变遮罩（无图时仅渐变） */
.bg{
  position:fixed;inset:0;z-index:-2;
  background-size:cover;background-position:center;
  filter:saturate(1.05);
  transform:scale(1.03);
}
.scrim{
  position:fixed;inset:0;z-index:-1;
  background:
    radial-gradient(ellipse 75% 60% at 50% 0%, color-mix(in srgb,var(--primary) 26%,transparent), transparent 68%),
    linear-gradient(180deg, color-mix(in srgb,var(--bg) 72%,transparent) 0%, color-mix(in srgb,var(--bg) 92%,transparent) 55%, var(--bg) 100%);
}
.hero{
  width:100%;max-width:430px;text-align:center;
  background:color-mix(in srgb,var(--md-surface-container) 82%,transparent);
  backdrop-filter:blur(22px) saturate(1.2);
  -webkit-backdrop-filter:blur(22px) saturate(1.2);
  border:1px solid color-mix(in srgb,var(--md-outline-variant) 120%,transparent);
  border-radius:var(--md-shape-xl);
  padding:40px 32px 34px;
  box-shadow:var(--md-elev-3);
  animation:rise var(--md-dur-med) var(--md-ease-emphasized) both;
}
@keyframes rise{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}
.mark{
  width:64px;height:64px;margin:0 auto 20px;border-radius:var(--md-shape-lg);
  display:grid;place-items:center;
  background:var(--md-primary-container);color:var(--md-on-primary-container);
  box-shadow:var(--md-elev-1);
}
.mark svg{width:34px;height:34px}
h1{font-size:26px;font-weight:600;margin:0 0 6px;letter-spacing:.2px}
.sub{font-size:13.5px;color:var(--md-on-surface-variant);margin:0 0 28px}
.actions{display:flex;flex-direction:column;gap:10px}
a.btn{
  display:flex;align-items:center;justify-content:center;gap:8px;
  padding:14px 20px;border-radius:var(--md-shape-full);
  font-size:14.5px;font-weight:500;text-decoration:none;
  transition:background var(--md-dur-short) var(--md-ease-standard),
             box-shadow var(--md-dur-short) var(--md-ease-standard),
             transform var(--md-dur-short) var(--md-ease-standard);
}
a.btn:active{transform:scale(.985)}
a.btn:focus-visible{outline:3px solid color-mix(in srgb,var(--primary) 55%,transparent);outline-offset:3px}
a.filled{background:var(--primary);color:#fff;box-shadow:var(--md-elev-1)}
a.filled:hover{background:color-mix(in srgb,var(--primary) 88%,#fff);box-shadow:var(--md-elev-2)}
a.tonal{background:var(--md-secondary-container);color:var(--md-on-secondary-container)}
a.tonal:hover{background:color-mix(in srgb,var(--accent) 26%,var(--surface))}
a.ghost{background:transparent;color:var(--md-on-surface-variant);border:1px solid var(--md-outline)}
a.ghost:hover{background:color-mix(in srgb,var(--text) 7%,transparent)}
.foot{margin-top:24px;font-size:11.5px;color:var(--text3);letter-spacing:.2px}
@media (max-width:420px){ .hero{padding:32px 22px 26px} h1{font-size:22px} }
</style>
</head><body>
${bgFile ? '<div class="bg" style="background-image:url(\'/theme-media/' + bgFile + '\')"></div>' : ''}
<div class="scrim"></div>
<main class="hero">
  <div class="mark" aria-hidden="true">
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="28,26 28,54 47,40" fill="currentColor" stroke="none"/>
      <line x1="47" y1="40" x2="54" y2="26"/>
      <line x1="54" y1="26" x2="54" y2="54" opacity=".6"/>
    </svg>
  </div>
  <h1>${esc(appName)}</h1>
  <p class="sub">自托管弹幕视频播放服务</p>
  <div class="actions">
    <a class="btn filled" href="/player/">▶&nbsp;&nbsp;打开播放器</a>
    <a class="btn tonal" href="${esc(base)}/">管理后台</a>
  </div>
  <div class="foot">OpenVideoAPI · Material Design 3</div>
</main>
</body></html>`;
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
            res.type('html').send(html);
        });
        app.use((req, res, next) => {
            const base = adminBasePath();
            if (req.path === base || (base !== '/' && req.path.startsWith(base + '/'))) {
                res.setHeader('X-Frame-Options', 'DENY');
                if (req.path === base || req.path === base + '/') {
                    /* v26.10.9：后台入口禁用强缓存 —— 否则样式/布局更新后，手机浏览器
                       可能长时间沿用旧 HTML（本次移动端布局修复就遇到过此坑） */
                    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
                    res.setHeader('Pragma', 'no-cache');
                    return res.sendFile(path.join(ROOT_DIR, 'public', 'admin.html'));
                }
                req.url = req.url.slice(base.length) || '/';
                return adminStatic(req, res, next);
            }
            next();
        });
    }
};
