/* 弹幕发送频控（每 IP 每分钟上限）
 * 由 tools/refactor-gen.js 从单文件 server.js 机械拆分生成（语句逐条保留原语义）。 */

module.exports = {
    define(ctx) {
        const { readConfig } = ctx;

    /* ── 原 server.js L991-991 ── */
    // ==================== 弹幕API ====================

    /* ── 原 server.js L993-993 ── */
    const danmakuCounters = new Map();

    /* ── 原 server.js L995-1014 ── */
    function checkDanmakuLimit(req, res) {
        const config = readConfig();
        if (!config.danmakuLimit || !config.danmakuLimit.enabled) return true;
        if (req.ipWhitelisted) return true;
        const max = config.danmakuLimit.maxPerMinute || 10;
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const key = 'dm_' + ip;
        const now = Date.now();
        let entry = danmakuCounters.get(key);
        if (!entry || now > entry.resetAt) {
            danmakuCounters.set(key, { count: 1, resetAt: now + 60000 });
            return true;
        }
        if (entry.count >= max) {
            res.status(429).json({ code: 3, msg: `发送过快，每分钟最多 ${max} 条弹幕` });
            return false;
        }
        entry.count++;
        return true;
    }

    /* v26.10.3：弹幕限流计数定期回收。
       原实现过期 entry 只会被同一 IP 的下次请求覆盖、从不清除，来源 IP 多时 Map 无界增长 */
    setInterval(() => {
        const now = Date.now();
        for (const [k, v] of danmakuCounters) if (!v || now > (v.resetAt || 0)) danmakuCounters.delete(k);
    }, 5 * 60 * 1000);

        Object.assign(ctx, { danmakuCounters, danmakuCounters, checkDanmakuLimit, checkDanmakuLimit });
    },
};
