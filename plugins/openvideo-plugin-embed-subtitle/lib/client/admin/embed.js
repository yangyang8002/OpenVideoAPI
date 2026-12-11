/* OpenVideoAPI 插件 —— 内封字幕采集：后台「内封字幕」tab
 * v1.5.0：新增字幕概览统计、全量扫描后台任务（进度/暂停/停止）、视频列表（可按有无字幕筛选），
 *        全量扫描不再同步阻塞浏览器请求（原实现 2000+ 视频必然超时）。
 */
(function () {
    'use strict';
    var D = {
        zh: {
            title: '内封字幕采集', tip: '输入服务器本地视频文件路径（相对项目根，如 public/videos/demo.mkv，或绝对路径），或直接粘贴 http(s) 视频链接，检测其内嵌字幕轨道并用 ffmpeg 提取到字幕库。',
            file: '视频文件路径 / 链接', detect: '检测内封字幕', detecting: '检测中...', none: '未检测到文本字幕轨道',
            image: '图形字幕', text: '文本', lang: '语言', codec: '编码', def: '默认', forced: '强制',
            extractSel: '提取所选轨道到字幕库', extracting: '提取中...', done: '已提取 N 条字幕并加入字幕库',
            vid: '关联视频码（可选）', needFile: '请输入视频文件路径', needTrack: '请勾选至少一条文本字幕轨道',
            notFound: 'ffprobe 执行失败：请确认服务器已安装 ffmpeg，或在插件配置中指定 ffprobePath / ffmpegPath',
            scanAll: '扫描全部视频', scanning: '全量扫描中…（视频较多时可能耗时）', scanDone: '已检测 N1 个视频，提取 N2 条字幕',
            empty: '暂无',
            overview: '字幕概览', refresh: '刷新', scanAllTitle: '全量扫描',
            scanAllTip: '遍历全部已注册视频，检测内封字幕并自动提取到字幕库。后台执行，进度可在顶栏任务列表查看，支持暂停/继续/停止。',
            stop: '停止', pause: '暂停', resume: '继续', paused: '已暂停', starting: '正在启动…', stopping: '正在停止…',
            sExtracted: '提取', skipped: '跳过', failed: '失败',
            listTitle: '视频列表', fAll: '全部', fWith: '有字幕', fNone: '无字幕',
            search: '搜索 vid / 文件名', loading: '加载中…', loadFail: '加载失败',
            colFile: '文件', colSubs: '已关联字幕', track: '内封轨', extSub: '外挂', noSubsCol: '暂无',
            more: '仅显示前 500 条，可用搜索缩小范围', linkedTo: '已关联视频码',
            sTotal: '视频总数', sWith: '有字幕', sNo: '无字幕', sClean: '已记忆无字幕',
            sEmbed: '内封字幕', sOpenlist: '外挂字幕'
        },
        en: {
            title: 'Embedded Subtitles', tip: 'Enter a local video file path on the server (relative to the project root, e.g. public/videos/demo.mkv, or absolute) or paste an http(s) video link directly, detect its embedded subtitle tracks and extract them into the subtitle library with ffmpeg.',
            file: 'Video file path / URL', detect: 'Detect embedded subtitles', detecting: 'Detecting...', none: 'No text subtitle tracks found',
            image: 'image', text: 'text', lang: 'Lang', codec: 'Codec', def: 'default', forced: 'forced',
            extractSel: 'Extract selected tracks to library', extracting: 'Extracting...', done: 'N subtitles extracted and added to the library',
            vid: 'Video ID to link (optional)', needFile: 'Enter the video file path', needTrack: 'Select at least one text subtitle track',
            notFound: 'ffprobe failed: make sure ffmpeg is installed on the server, or set ffprobePath / ffmpegPath in the plugin config',
            scanAll: 'Scan all videos', scanning: 'Scanning all… (may take a while)', scanDone: 'Scanned N1 videos, extracted N2 subtitles',
            empty: 'none',
            overview: 'Overview', refresh: 'Refresh', scanAllTitle: 'Full scan',
            scanAllTip: 'Walk every registered video, detect embedded subtitle tracks and extract them into the library. Runs in background; progress appears in the top-bar task list with pause/resume/stop.',
            stop: 'Stop', pause: 'Pause', resume: 'Resume', paused: 'paused', starting: 'Starting…', stopping: 'Stopping…',
            sExtracted: 'extracted', skipped: 'skipped', failed: 'failed',
            listTitle: 'Videos', fAll: 'All', fWith: 'With subs', fNone: 'Without subs',
            search: 'Search vid / filename', loading: 'Loading…', loadFail: 'Load failed',
            colFile: 'File', colSubs: 'Linked subtitles', track: 'track', extSub: 'external', noSubsCol: 'none',
            more: 'Showing first 500 rows, use search to narrow down', linkedTo: 'linked to vid',
            sTotal: 'Videos', sWith: 'With subs', sNo: 'Without subs', sClean: 'Known clean',
            sEmbed: 'Embedded', sOpenlist: 'External'
        },
        zhHant: {
            title: '內封字幕採集', tip: '輸入服務器本地視頻文件路徑（相對項目根，如 public/videos/demo.mkv，或絕對路徑），或直接粘貼 http(s) 視頻鏈接，檢測其內嵌字幕軌道並用 ffmpeg 提取到字幕庫。',
            file: '視頻文件路徑 / 鏈接', detect: '檢測內封字幕', detecting: '檢測中...', none: '未檢測到文本字幕軌道',
            image: '圖形字幕', text: '文本', lang: '語言', codec: '編碼', def: '默認', forced: '強制',
            extractSel: '提取所選軌道到字幕庫', extracting: '提取中...', done: '已提取 N 條字幕並加入字幕庫',
            vid: '關聯視頻碼（可選）', needFile: '請輸入視頻文件路徑', needTrack: '請勾選至少一條文本字幕軌道',
            notFound: 'ffprobe 執行失敗：請確認服務器已安裝 ffmpeg，或在插件配置中指定 ffprobePath / ffmpegPath',
            scanAll: '掃描全部視頻', scanning: '全量掃描中…（影片較多時可能耗時）', scanDone: '已檢測 N1 個視頻，提取 N2 條字幕',
            empty: '暫無',
            overview: '字幕概覽', refresh: '刷新', scanAllTitle: '全量掃描',
            scanAllTip: '遍歷全部已註冊視頻，檢測內封字幕並自動提取到字幕庫。後台執行，進度可在頂欄任務列表查看，支援暫停/繼續/停止。',
            stop: '停止', pause: '暫停', resume: '繼續', paused: '已暫停', starting: '正在啟動…', stopping: '正在停止…',
            sExtracted: '提取', skipped: '跳過', failed: '失敗',
            listTitle: '視頻列表', fAll: '全部', fWith: '有字幕', fNone: '無字幕',
            search: '搜尋 vid / 檔名', loading: '載入中…', loadFail: '載入失敗',
            colFile: '檔案', colSubs: '已關聯字幕', track: '內封軌', extSub: '外掛', noSubsCol: '暫無',
            more: '僅顯示前 500 條，可用搜尋縮小範圍', linkedTo: '已關聯視頻碼',
            sTotal: '視頻總數', sWith: '有字幕', sNo: '無字幕', sClean: '已記憶無字幕',
            sEmbed: '內封字幕', sOpenlist: '外掛字幕'
        },
        wyw: {
            title: '內封字幕之採', tip: '入伺服本視頻文徑（對項目根，如 public/videos/demo.mkv，或絕徑），或直粘 http(s) 視頻鏈，察其內嵌字幕軌並以 ffmpeg 取入字幕庫。',
            file: '視頻文徑 / 鏈', detect: '察內封字幕', detecting: '察中...', none: '未察得文字幕軌',
            image: '圖幕', text: '文', lang: '語', codec: '碼', def: '常', forced: '強',
            extractSel: '取所選軌入字幕庫', extracting: '取中...', done: '已取 N 條字幕入字幕庫',
            vid: '關聯視頻碼（可選）', needFile: '請入視頻文徑', needTrack: '請勾至少一文字幕軌',
            notFound: 'ffprobe 行未成：請察伺服已裝 ffmpeg，或於插件之設指 ffprobePath / ffmpegPath',
            scanAll: '遍察諸視', scanning: '遍察中…', scanDone: '已察 N1 視，取 N2 幕',
            empty: '暫無'
        },
        ja: {
            title: '埋め込み字幕の抽出', tip: 'サーバー上の動画ファイルのパスを入力（プロジェクトルート相対、例 public/videos/demo.mkv、または絶対パス）、または http(s) 動画リンクを直接貼り付けます。埋め込み字幕トラックを検出し、ffmpeg で字幕ライブラリに抽出します。',
            file: '動画ファイルパス / URL', detect: '埋め込み字幕を検出', detecting: '検出中...', none: 'テキスト字幕トラックが見つかりません',
            image: '画像字幕', text: 'テキスト', lang: '言語', codec: 'コーデック', def: 'デフォルト', forced: '強制',
            extractSel: '選択したトラックをライブラリに抽出', extracting: '抽出中...', done: 'N 件の字幕を抽出してライブラリに追加しました',
            vid: '関連付ける動画ID（任意）', needFile: '動画ファイルパスを入力してください', needTrack: 'テキスト字幕トラックを1つ以上選択してください',
            notFound: 'ffprobe の実行に失敗：サーバーに ffmpeg がインストールされているか、プラグイン設定で ffprobePath / ffmpegPath を指定してください',
            scanAll: '全動画をスキャン', scanning: 'スキャン中…（時間がかかる場合があります）', scanDone: 'N1 件の動画を検査し、N2 件の字幕を抽出しました',
            empty: 'なし'
        },
        fr: {
            title: 'Extraction des sous-titres incrustés', tip: 'Saisissez le chemin d\'un fichier vidéo local (relatif à la racine du projet, ex. public/videos/demo.mkv, ou absolu) ou collez directement un lien vidéo http(s) pour détecter ses pistes de sous-titres incrustés et les extraire dans la bibliothèque avec ffmpeg.',
            file: 'Chemin du fichier / URL', detect: 'Détecter les sous-titres incrustés', detecting: 'Détection...', none: 'Aucune piste de sous-titres texte trouvée',
            image: 'image', text: 'texte', lang: 'Langue', codec: 'Codec', def: 'défaut', forced: 'forcé',
            extractSel: 'Extraire les pistes sélectionnées', extracting: 'Extraction...', done: 'N sous-titres extraits et ajoutés à la bibliothèque',
            vid: 'ID vidéo à lier (optionnel)', needFile: 'Saisissez le chemin du fichier vidéo', needTrack: 'Sélectionnez au moins une piste de sous-titres texte',
            notFound: 'ffprobe a échoué : vérifiez que ffmpeg est installé sur le serveur, ou définissez ffprobePath / ffmpegPath dans la configuration du plugin',
            scanAll: 'Scanner toutes les vidéos', scanning: 'Analyse en cours… (peut prendre du temps)', scanDone: 'N1 vidéos analysées, N2 sous-titres extraits',
            empty: 'aucun'
        }
    };
    function T(k) {
        var lang = (window.I18N && I18N.lang) || 'zh';
        var d = D[lang] || D.en;
        if (d[k] != null) return d[k];
        /* v1.5.0：新增键未翻译时回退英文/中文，避免界面直接显示键名 */
        if (D.en && D.en[k] != null) return D.en[k];
        if (D.zh && D.zh[k] != null) return D.zh[k];
        return k;
    }
    function esc2(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
    function fmtNum(n) { return (n == null ? 0 : n).toLocaleString('zh-CN'); }

    OpenVideoAdmin.registerTab({
        id: 'embed-subtitle',
        title: '内封字幕',
        mount: function (el) {
            el.innerHTML = `
                <div class="card">
                    <h3><span class="dot" style="background:var(--primary);box-shadow:0 0 6px var(--primary)"></span>${esc2(T('overview'))}
                        <button class="btn btn-sm" id="esRefreshStats" style="float:right">${esc2(T('refresh'))}</button></h3>
                    <div id="esStats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:10px;margin-top:12px"></div>
                </div>
                <div class="card">
                    <h3><span class="dot" style="background:var(--accent);box-shadow:0 0 6px var(--accent)"></span>${esc2(T('scanAllTitle'))}</h3>
                    <div class="cfg-hint" style="margin-bottom:10px">${esc2(T('scanAllTip'))}</div>
                    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                        <button class="btn btn-sm btn-primary" id="esScanAllBtn">${esc2(T('scanAll'))}</button>
                        <button class="btn btn-sm" id="esPauseBtn" style="display:none"></button>
                        <button class="btn btn-sm" id="esStopBtn" style="display:none">${esc2(T('stop'))}</button>
                        <span id="esScanMsg" style="font-size:12px;color:var(--text3)"></span>
                    </div>
                    <div id="esScanBar" style="display:none;margin-top:10px;height:6px;border-radius:3px;background:var(--surface2);overflow:hidden">
                        <div id="esScanFill" style="height:100%;width:0%;background:var(--primary);border-radius:3px;transition:width .3s"></div>
                    </div>
                </div>
                <div class="card">
                    <h3><span class="dot" style="background:var(--warn);box-shadow:0 0 6px var(--warn)"></span>${esc2(T('title'))}</h3>
                    <div class="cfg-hint" style="margin-bottom:10px">${esc2(T('tip'))}</div>
                    <div class="cfg-row"><span>${esc2(T('file'))}</span>
                        <input type="text" id="esFile" placeholder="public/videos/demo.mkv 或 https://..." style="flex:1;padding:7px 10px;border:1px solid var(--border);border-radius:6px;background:var(--surface2);color:var(--text);font-size:12px;outline:none">
                    </div>
                    <div class="cfg-row"><span>${esc2(T('vid'))}</span>
                        <input type="text" id="esVid" placeholder="" style="flex:1;padding:7px 10px;border:1px solid var(--border);border-radius:6px;background:var(--surface2);color:var(--text);font-size:12px;outline:none">
                    </div>
                    <div style="margin-top:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                        <button class="btn btn-sm btn-primary" id="esDetectBtn">${esc2(T('detect'))}</button>
                        <button class="btn btn-sm" id="esExtractBtn" style="display:none">${esc2(T('extractSel'))}</button>
                        <span id="esMsg" style="font-size:12px;color:var(--text3)"></span>
                    </div>
                    <div id="esTracks" style="margin-top:14px;display:flex;flex-direction:column;gap:8px"></div>
                </div>
                <div class="card">
                    <h3>${esc2(T('listTitle'))} <span id="esListStat" style="font-size:12px;color:var(--text3);font-weight:normal"></span></h3>
                    <div style="display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap">
                        <select id="esFilter" style="padding:6px 10px;border:1px solid var(--border);border-radius:6px;background:var(--surface2);color:var(--text);font-size:12px">
                            <option value="all">${esc2(T('fAll'))}</option>
                            <option value="with">${esc2(T('fWith'))}</option>
                            <option value="none">${esc2(T('fNone'))}</option>
                        </select>
                        <input id="esSearch" placeholder="${esc2(T('search'))}" style="flex:1;min-width:160px;padding:6px 10px;border:1px solid var(--border);border-radius:6px;background:var(--surface2);color:var(--text);font-size:12px;outline:none">
                        <button class="btn btn-sm" id="esReloadList">${esc2(T('refresh'))}</button>
                    </div>
                    <div id="esList" style="max-height:420px;overflow:auto"></div>
                </div>`;

            var msgEl = document.getElementById('esMsg');
            var tracksEl = document.getElementById('esTracks');
            var extractBtn = document.getElementById('esExtractBtn');
            var state = { streams: [], file: '' };

            function setMsg(m, ok) { msgEl.textContent = m; msgEl.style.color = ok ? 'var(--success)' : 'var(--danger)'; }

            /* ---------- 概览统计 ---------- */
            function loadStats() {
                var box = document.getElementById('esStats');
                box.innerHTML = '<div style="color:var(--text3);font-size:12px">' + esc2(T('loading')) + '</div>';
                OpenVideoAdmin.api('/api/plugin/embed-sub/stats').then(function (d) {
                    if (d.code !== 0) { box.innerHTML = '<div style="color:var(--danger);font-size:12px">' + esc2(d.msg || '') + '</div>'; return; }
                    var s = d.data || {};
                    var cells = [
                        [T('sTotal'), fmtNum(s.total), 'var(--text)'],
                        [T('sWith'), fmtNum(s.withSubs), 'var(--success)'],
                        [T('sNo'), fmtNum(s.noSubs), 'var(--text3)'],
                        [T('sClean'), fmtNum(s.cleanSkipped), 'var(--accent)'],
                        [T('sEmbed'), fmtNum(s.embedSubs), 'var(--primary)'],
                        [T('sOpenlist'), fmtNum(s.openlistSubs), 'var(--warn)']
                    ];
                    box.innerHTML = cells.map(function (c) {
                        return '<div style="padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:rgba(255,255,255,.02)">' +
                            '<div style="font-size:11px;color:var(--text3);margin-bottom:4px">' + esc2(c[0]) + '</div>' +
                            '<div style="font-size:19px;font-weight:600;color:' + c[2] + '">' + c[1] + '</div></div>';
                    }).join('');
                }).catch(function () { box.innerHTML = '<div style="color:var(--danger);font-size:12px">' + esc2(T('loadFail')) + '</div>'; });
            }
            document.getElementById('esRefreshStats').addEventListener('click', function () { loadStats(); loadList(); });

            /* ---------- 视频列表 ---------- */
            var VIDEOS = [];
            var LN = { sc: '简体中文', chs: '简体中文', 'zh-cn': '简体中文', zh: '简体中文', tc: '繁體中文', cht: '繁體中文', 'zh-tw': '繁體中文', en: 'English', eng: 'English', ja: '日本語', jpn: '日本語', ko: '한국어', kor: '한국어', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português', it: 'Italiano', ru: 'Русский' };
            function fileName(u) { try { var s = String(u).split('?')[0].split('/').pop(); return decodeURIComponent(s) || s; } catch (e) { return String(u).slice(-40); } }
            function renderList() {
                var f = document.getElementById('esFilter').value;
                var q = (document.getElementById('esSearch').value || '').trim().toLowerCase();
                var rows = VIDEOS.filter(function (v) {
                    if (f === 'with' && !(v.subCount > 0)) return false;
                    if (f === 'none' && v.subCount > 0) return false;
                    if (q) { var hay = (v.vid + ' ' + v.url + ' ' + fileName(v.url)).toLowerCase(); if (hay.indexOf(q) < 0) return false; }
                    return true;
                });
                document.getElementById('esListStat').textContent = '（' + rows.length + ' / ' + VIDEOS.length + '）';
                if (!rows.length) { document.getElementById('esList').innerHTML = '<div class="empty-state">' + esc2(T('empty')) + '</div>'; return; }
                var html = '<table style="width:100%;border-collapse:collapse;font-size:12px"><tr style="color:var(--text3)"><th style="text-align:left;padding:6px 8px;font-weight:normal">vid</th><th style="text-align:left;padding:6px 8px;font-weight:normal">' + esc2(T('colFile')) + '</th><th style="text-align:left;padding:6px 8px;font-weight:normal">' + esc2(T('colSubs')) + '</th></tr>';
                html += rows.slice(0, 500).map(function (v) {
                    var subs = (v.subs || []).map(function (s) {
                        var ln = LN[String(s.lang || '').toLowerCase()] || s.lang || s.name || s.id;
                        var tr = String(s.source || '').indexOf('embed:') === 0 ? ' · ' + T('track') + s.source.slice(6) : (String(s.source || '').indexOf('openlist:') === 0 ? ' · ' + T('extSub') : '');
                        return '<span style="display:inline-block;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:5px;padding:1px 7px;margin:2px 4px 2px 0;font-size:11px">' + esc2(ln) + esc2(tr) + '</span>';
                    }).join('');
                    return '<tr style="border-bottom:1px solid var(--border)">' +
                        '<td style="padding:6px 8px;font-family:monospace;color:var(--text3)">' + esc2(v.vid) + '</td>' +
                        '<td style="padding:6px 8px;max-width:360px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc2(v.url) + '">' + esc2(fileName(v.url)) + '</td>' +
                        '<td style="padding:6px 8px">' + (subs || '<span style="color:var(--text3)">' + esc2(T('noSubsCol')) + '</span>') + '</td></tr>';
                }).join('');
                html += '</table>';
                if (rows.length > 500) html += '<div style="padding:8px;color:var(--text3);font-size:11px">' + esc2(T('more')) + '</div>';
                document.getElementById('esList').innerHTML = html;
            }
            function loadList() {
                OpenVideoAdmin.api('/api/plugin/embed-sub/videos').then(function (d) {
                    if (d.code !== 0) { document.getElementById('esList').innerHTML = '<div style="color:var(--danger);font-size:12px">' + esc2(d.msg || '') + '</div>'; return; }
                    VIDEOS = (d.data && d.data.videos) || [];
                    renderList();
                }).catch(function () {});
            }
            document.getElementById('esFilter').addEventListener('change', renderList);
            document.getElementById('esSearch').addEventListener('input', renderList);
            document.getElementById('esReloadList').addEventListener('click', function () { loadStats(); loadList(); });

            /* ---------- 全量扫描（后台任务） ---------- */
            var scanTimer = null;
            function pollScan() {
                OpenVideoAdmin.api('/api/plugin/embed-sub/scan-status').then(function (d) {
                    if (d.code !== 0) return;
                    var s = d.data || {};
                    var btn = document.getElementById('esScanAllBtn');
                    var pb = document.getElementById('esPauseBtn');
                    var sb = document.getElementById('esStopBtn');
                    var bar = document.getElementById('esScanBar');
                    var fill = document.getElementById('esScanFill');
                    var msg = document.getElementById('esScanMsg');
                    if (s.running) {
                        btn.disabled = true;
                        pb.style.display = ''; sb.style.display = '';
                        pb.textContent = s.paused ? T('resume') : T('pause');
                        bar.style.display = '';
                        var pct = s.total ? Math.round((s.done || 0) * 100 / s.total) : 0;
                        fill.style.width = pct + '%';
                        fill.style.background = 'var(--primary)';
                        msg.textContent = (s.paused ? '⏸ ' + T('paused') + ' · ' : '') + pct + '% · ' + (s.done || 0) + '/' + (s.total || '?') +
                            ' · ' + T('sExtracted') + ' ' + (s.extracted || 0) + ' · ' + T('skipped') + ' ' + (s.skipped || 0) + ' · ' + T('failed') + ' ' + (s.failed || 0) + (s.lastVid ? ' · ' + s.lastVid : '');
                        msg.style.color = 'var(--warn)';
                        if (!scanTimer) scanTimer = setInterval(pollScan, 2000);
                    } else {
                        if (scanTimer) { clearInterval(scanTimer); scanTimer = null; }
                        btn.disabled = false;
                        pb.style.display = 'none'; sb.style.display = 'none';
                        if (s.lastSummary) {
                            msg.textContent = s.lastSummary;
                            msg.style.color = 'var(--success)';
                            bar.style.display = '';
                            /* v1.5.3：按实际进度显示（停止时不再误显示 100%），并按结果着色 */
                            var pctEnd = s.total ? Math.round((s.done || 0) * 100 / s.total) : 0;
                            fill.style.width = pctEnd + '%';
                            fill.style.background = /已停止/.test(String(s.lastSummary)) ? 'var(--warn)'
                                : (s.failed ? 'var(--danger)' : 'var(--primary)');
                            loadStats(); loadList();
                        } else { bar.style.display = 'none'; }
                    }
                }).catch(function () {});
            }
            function scanAll() {
                var btn = document.getElementById('esScanAllBtn');
                btn.disabled = true;
                document.getElementById('esScanMsg').textContent = T('starting');
                OpenVideoAdmin.api('/api/plugin/embed-sub/scan-all', { method: 'POST', body: '{}' }).then(function (d) {
                    if (d.code !== 0) { btn.disabled = false; document.getElementById('esScanMsg').textContent = d.msg || T('loadFail'); return; }
                    pollScan();
                }).catch(function () { btn.disabled = false; });
            }
            document.getElementById('esScanAllBtn').addEventListener('click', scanAll);
            document.getElementById('esPauseBtn').addEventListener('click', function () {
                OpenVideoAdmin.api('/api/plugin/embed-sub/scan-control', { method: 'POST', body: JSON.stringify({ action: document.getElementById('esPauseBtn').textContent === T('pause') ? 'pause' : 'resume' }) })
                    .then(function () { pollScan(); }).catch(function () {});
            });
            document.getElementById('esStopBtn').addEventListener('click', function () {
                /* v1.5.2：后端会立即终止当前探测/提取，这里先给出反馈 */
                document.getElementById('esScanMsg').textContent = T('stopping');
                document.getElementById('esScanMsg').style.color = 'var(--warn)';
                OpenVideoAdmin.api('/api/plugin/embed-sub/scan-control', { method: 'POST', body: JSON.stringify({ action: 'stop' }) })
                    .then(function () { pollScan(); }).catch(function () {});
            });

            /* ---------- 单文件检测 ---------- */
            document.getElementById('esDetectBtn').addEventListener('click', function () {
                var file = document.getElementById('esFile').value.trim();
                if (!file) return setMsg(T('needFile'), false);
                setMsg(T('detecting'), true);
                document.getElementById('esDetectBtn').disabled = true;
                OpenVideoAdmin.api('/api/plugin/embed-sub/detect', { method: 'POST', body: JSON.stringify({ file: file }) })
                    .then(function (d) {
                        document.getElementById('esDetectBtn').disabled = false;
                        if (d.code !== 0) { setMsg(d.msg || T('notFound'), false); return; }
                        state.file = file;
                        state.streams = d.data.streams || [];
                        renderTracks();
                        setMsg(state.streams.length ? '' : T('none'), false);
                    })
                    .catch(function () { document.getElementById('esDetectBtn').disabled = false; setMsg(T('notFound'), false); });
            });

            extractBtn.addEventListener('click', function () {
                var checked = Array.from(document.querySelectorAll('#esTracks .es-cb:checked')).map(function (c) { return parseInt(c.value); });
                if (!checked.length) return setMsg(T('needTrack'), false);
                setMsg(T('extracting'), true);
                extractBtn.disabled = true;
                OpenVideoAdmin.api('/api/plugin/embed-sub/extract-all', { method: 'POST', body: JSON.stringify({ file: state.file, indexes: checked, vid: document.getElementById('esVid').value.trim() || '' }) })
                    .then(function (d) {
                        extractBtn.disabled = false;
                        if (d.code !== 0) { setMsg(d.msg, false); return; }
                        var items = (d.data && d.data.items) || [];
                        var linked = items[0] && items[0].vid ? '（' + T('linkedTo') + ' ' + items[0].vid + '）' : '';
                        setMsg(T('done').replace('N', items.length) + linked, true);
                        loadStats(); loadList();
                    })
                    .catch(function () { extractBtn.disabled = false; setMsg(T('notFound'), false); });
            });

            function renderTracks() {
                var list = state.streams;
                tracksEl.innerHTML = list.length ? list.map(function (s) {
                    var langName = s.language ? s.language.toUpperCase() : '—';
                    var badges = [];
                    if (s.image) badges.push('<span class="pl-chip" style="color:var(--warn)">' + esc2(T('image')) + '</span>');
                    else badges.push('<span class="pl-chip" style="color:var(--success)">' + esc2(T('text')) + '</span>');
                    if (s.default) badges.push('<span class="pl-chip">' + esc2(T('def')) + '</span>');
                    if (s.forced) badges.push('<span class="pl-chip" style="color:var(--accent)">' + esc2(T('forced')) + '</span>');
                    return '<div style="display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--border);border-radius:10px;background:rgba(255,255,255,.02);font-size:12.5px;flex-wrap:wrap">' +
                        '<input type="checkbox" class="es-cb" value="' + s.index + '" ' + (s.image ? 'disabled' : '') + ' style="accent-color:var(--primary)">' +
                        '<span style="color:var(--text3);font-family:monospace">#' + s.index + '</span>' +
                        '<b style="color:var(--text)">' + langName + '</b>' +
                        '<span style="color:var(--text3)">' + esc2(s.title || '') + '</span>' +
                        '<span style="color:var(--text3);font-size:11px">' + esc2(s.codec || '') + '</span>' +
                        badges.join('') + '</div>';
                }).join('') : '<div class="empty-state">' + esc2(T('empty')) + '</div>';
                extractBtn.style.display = list.length ? '' : 'none';
            }

            /* 初始化 */
            loadStats();
            loadList();
            pollScan();
        }
    });
})();
