# hwcloud-chrome

基于 [xiit02/hwcloud](https://github.com/xiit02/hwcloud) 的轻量镜像：保留上游 CloudGrow 程序、入口和数据路径，安装官方 Google Chrome，并设置 `CHROME_PATH=/usr/bin/google-chrome-stable`。

镜像：`ghcr.io/colorzf/hwcloud-chrome:latest`，仅支持 `linux/amd64`。

首次构建和 Chrome 测试已于 2026-12-17 通过，镜像已验证可匿名拉取。

## 自动更新

- 每天北京时间 / 香港时间 **02:17、14:17** 检查上游镜像 digest（GitHub 定时执行可能延迟）。
- 上游变化或本仓库构建配置变化时重建；每周至少重建一次，以更新 Chrome 和系统软件包。
- 使用检测到的上游 digest 构建，避免检查和构建之间 `latest` 变化。
- 发布前在 Xvfb 中验证官方 Chrome 能以有头模式启动、通过上游 Playwright 驱动运行，并在原生 UA 和上游 Windows UA 两种场景发送带 `Google Chrome` 的 Client Hints。
- 验证失败会停止发布，保留已发布的 `latest`。测试不登录 GitCode，不需要账号或密码，也不保证站点以后不会调整 WAF 规则。
- 每个成功构建同时保留 `upstream-…` 标签，方便回滚。
- 连续 30 天没有提交时，Actions 自动提交 `.github/keepalive`，避免公开仓库定时任务因长期无活动被停用。

需要立即重建时：**Actions → Sync hwcloud with Google Chrome → Run workflow**，勾选 `force`。

## 第一次使用

1. 确认镜像为 **Public**，供服务器匿名拉取；本仓库的首次发布已完成此项验证。自行复制此仓库时，若镜像为私有，可到 GitHub Packages 中修改可见性。
2. 在现有 Portainer Stack / Compose 中将镜像改为：

   ```yaml
   image: ghcr.io/colorzf/hwcloud-chrome:latest
   ```

3. 保留已有端口、环境变量和 `cloudgrow-data:/data` 挂载，然后重新拉取镜像并部署。如果 Compose 显式设置了 `CHROME_PATH=/usr/bin/chromium`，应删除该覆盖或改为 `/usr/bin/google-chrome-stable`。
4. 已运行的 Watchtower 可以继续更新这个镜像。自动构建不会自行连接或操作你的服务器。

完整的参考配置见 `docker-compose.example.yml`；它是示例，不应直接覆盖现有 Stack。

## 本地构建与回滚

```sh
docker build --pull --no-cache -t hwcloud-chrome:local .
```

回滚可在 Compose 中指定某个已发布的 `upstream-…` 标签；也可以恢复上游镜像 `ghcr.io/xiit02/hwcloud:latest`。两者均继续使用原有 `/data` 数据。

本仓库不修改上游 Go 源码，因此无需合并上游代码。若上游改动基础系统、浏览器接口或驱动路径，构建 / 验证可能失败，需根据 Actions 日志调整包装层。
