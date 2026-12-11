# 部署辅助文件

## systemd 守护（推荐）

2026-12 一次线上事故：进程被静默 SIGKILL 后 **51 天无人拉起**（无 systemd/pm2 守护，
nohup 启动的进程死了不会自愈，也没有任何告警）。

### 安装

```bash
# 1. 复制单元文件
sudo cp deploy/openvideoapi.service /etc/systemd/system/
# 2. 按实际部署路径修改 WorkingDirectory / ExecStart（默认 npm 包布局）
sudo systemctl daemon-reload
sudo systemctl enable --now openvideoapi.service
sudo systemctl status openvideoapi.service
```

### 关键配置说明

| 配置 | 作用 |
|---|---|
| `Restart=always` | 进程以任意方式退出（崩溃 / SIGKILL / OOM）都会自动重启 |
| `RestartSec=5` | 重启间隔 5 秒，避免抖动 |
| `User=www` | 与数据文件属主一致，避免写入权限问题 |
| `StandardOutput=append:...` | 日志直接追加到 logs/server.log（与手动启动一致） |

### 验证自愈

```bash
kill -9 $(systemctl show -p MainPID --value openvideoapi.service)
sleep 8   # 约 5-8 秒后自动拉起
systemctl is-active openvideoapi.service   # active
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:1919/healthz   # 200
```

### 手动启动回退

systemd 不可用时：

```bash
pkill -f 'node_modules/open-video-api/server.js' || true
sleep 1
su -s /bin/bash www -c 'cd /www/wwwroot/openvideoapi && nohup node node_modules/open-video-api/server.js >> logs/server.log 2>&1 &'
```
