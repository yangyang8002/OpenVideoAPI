#!/usr/bin/env node
'use strict';
/* ==========================================================================
 * 主题背景图抓取（可选工具）
 *
 * 从哔哩哔哩公开排行接口取封面图，落地到 data/theme-media/ 供前台背景使用。
 * 说明：
 *   - 图片不入 git（data/ 已在 .gitignore 语义之外，由部署脚本处理），避免仓库携带
 *     第三方版权素材；每张图记录来源标题/链接，可随时删除或替换为自己的图片。
 *   - 仅作个人自托管站点装饰用途，版权归原作者/哔哩哔哩所有；商用请自行替换。
 *
 * 用法：
 *   node tools/fetch-theme-media.js            # 默认抓 6 张（动画区）
 *   node tools/fetch-theme-media.js 10         # 抓 10 张
 *   node tools/fetch-theme-media.js 6 4        # 6 张，分区 rid=4（游戏）
 * ========================================================================== */
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const COUNT = Math.max(1, Math.min(20, parseInt(process.argv[2], 10) || 6));
const RID = String(process.argv[3] || '1');   /* 1=动画 4=游戏 3=音乐 0=全站 */
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = process.env.OPENVIDEO_DATA_DIR ? path.resolve(process.env.OPENVIDEO_DATA_DIR) : path.join(ROOT, 'data');
const OUT_DIR = path.join(DATA_DIR, 'theme-media');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36';
const REFERER = 'https://www.bilibili.com/';

function get(url, { json = false, timeout = 20000 } = {}) {
    return new Promise((resolve, reject) => {
        const lib = url.startsWith('https:') ? https : http;
        const req = lib.get(url, { timeout, headers: { 'User-Agent': UA, Referer: REFERER, 'Accept': '*/*' } }, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                res.resume();
                return get(new URL(res.headers.location, url).toString(), { json, timeout }).then(resolve, reject);
            }
            if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
            const chunks = [];
            res.on('data', (d) => chunks.push(d));
            res.on('end', () => {
                const buf = Buffer.concat(chunks);
                if (!json) return resolve(buf);
                try { resolve(JSON.parse(buf.toString('utf8'))); } catch (e) { reject(new Error('JSON 解析失败')); }
            });
        });
        req.on('timeout', () => req.destroy(new Error('超时')));
        req.on('error', reject);
    });
}

/* 部分 pic 是 http，统一升 https，并请求大图（@1600w） */
function bigPic(pic) {
    let u = String(pic || '').replace(/^http:/, 'https:');
    if (!u) return '';
    if (!/@\d+w/.test(u)) u += (u.indexOf('@') >= 0 ? '&' : '@') + '1600w.jpg';
    return u;
}
const safeName = (s) => String(s || '').replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 60);

(async () => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    console.log('[theme-media] 输出目录: ' + OUT_DIR);
    const api = 'https://api.bilibili.com/x/web-interface/ranking/v2?rid=' + RID + '&type=all';
    const j = await get(api, { json: true });
    if (!j || j.code !== 0) throw new Error('排行接口返回异常: ' + (j && j.message));
    const list = (j.data && j.data.list) || [];
    console.log('[theme-media] 候选 ' + list.length + ' 条，目标 ' + COUNT + ' 张');

    const manifest = [];
    for (let i = 0; i < list.length && manifest.length < COUNT; i++) {
        const v = list[i];
        const url = bigPic(v.pic);
        if (!url) continue;
        const name = 'bg-' + (manifest.length + 1) + '.jpg';
        const dest = path.join(OUT_DIR, name);
        try {
            const buf = await get(url);
            if (!buf || buf.length < 20 * 1024) { console.log('  跳过（体积过小）: ' + v.title.slice(0, 20)); continue; }
            fs.writeFileSync(dest, buf);
            manifest.push({
                file: name,
                bytes: buf.length,
                title: String(v.title || '').slice(0, 80),
                author: String((v.owner && v.owner.name) || ''),
                link: 'https://www.bilibili.com/video/' + (v.bvid || ('av' + v.aid)),
                source: 'bilibili',
                note: '版权归原作者所有，仅个人站点装饰使用；可随时删除或替换'
            });
            console.log('  ✓ ' + name + ' ' + Math.round(buf.length / 1024) + 'KB  ' + String(v.title).slice(0, 30));
        } catch (e) {
            console.log('  ✗ ' + String(v.title).slice(0, 20) + ' — ' + e.message);
        }
    }
    if (!manifest.length) throw new Error('一张都没抓到，请检查网络');
    /* 清理旧的多余图片（保留本次结果） */
    const keep = new Set(manifest.map(m => m.file));
    for (const f of fs.readdirSync(OUT_DIR)) {
        if (/^bg-\d+\.jpg$/.test(f) && !keep.has(f)) { try { fs.unlinkSync(path.join(OUT_DIR, f)); } catch (e) {} }
    }
    fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), rid: RID, images: manifest }, null, 2));
    console.log('[theme-media] 完成：' + manifest.length + ' 张，已写 manifest.json');
})().catch((e) => { console.error('[theme-media] 失败: ' + e.message); process.exit(1); });
