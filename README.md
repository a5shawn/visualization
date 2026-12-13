# 21 周全栈数字孪生 · 学习工作区

> 路线原文：[21周全栈数字孪生转型计划.md](21周全栈数字孪生转型计划.md)
> 起算日：**2026-12-13（周日）= Day 1** → 终点：**2027-05-08（周六）= Day 147**
> 当前进度：**Day 1–2 已完成，当前 Day 3–4 —— 1 / 61 项**

---

## 每天怎么用这个工作区

**开始学习时，跟我说一句：`今天 Day X`**（或 `继续`）。我会：
1. 把当天任务拆成能直接动手的步骤，先讲清原理（零基础语言，不甩术语）
2. 给出验收标准（做到什么样算过）
3. 你写代码时卡住 / 报错，直接把报错原文丢给我

**结束学习时**，做三件事（3 分钟）：
1. 填 `notes/day-XXX.md`（模板见 `notes/_模板.md`）
2. 把 `progress.md` 里的 `[ ]` 改成 `[x]`
3. 提交代码（见下方「打卡命令」）

---

## 目录结构

| 路径 | 用途 |
|---|---|
| `21周全栈数字孪生转型计划.md` | 原始路线（只读，别改） |
| `progress.md` | **147 天进度表**：任务打勾 + 性能数据 + 简历素材 + 踩坑记录 |
| `notes/` | 每日笔记，一天一个 `day-XXX.md` |
| `code/` | 所有练习代码，按周分目录 |
| `code/w01-native-three/` | W1 原生 Three.js 练习（Day 1 从这里开始） |
| `assets/` | 截图、录屏、FPS 对比图（简历要用，必须留） |
| `tools/` | `serve.mjs` 本地预览服务 + `check-docker-mirrors.mjs` 镜像源体检 |

每个阶段会新建自己的目录：`code/w02-tresjs/`、`code/w08-cesium/`、`code/w13-nestjs/` ……

---

## 每天怎么预览

在工作区根目录（`D:\Program\vis`）执行：

```powershell
node tools/serve.mjs
```

然后浏览器打开 **http://127.0.0.1:8080/** ，点进当天目录即可。
改完代码 `Ctrl+S` 保存 → 浏览器 `F5` 刷新就能看到效果。

> ❌ 不要双击 html 用 `file://` 打开，会报 `CORS policy ... origin 'null'`。
> 装 VS Code 的 **Live Server** 插件也可以（能自动刷新），二选一。

---

## 打卡命令

仓库已接通：**https://github.com/a5shawn/visualization**（SSH 远程，不用账号密码）

```powershell
git add -A
git commit -m "Day 12: TresJS ref 驱动立方体旋转"
git push
```

| 项 | 值 |
|---|---|
| 远程 | `git@github.com:a5shawn/visualization.git` |
| 分支 | `main` |
| 提交信息 | 建议 `Day N: 干了什么`（可中英混写） |

> 面试官看的是**提交记录的连续性**，不是代码多漂亮。哪怕当天只改了一行文档，也要 commit。
> 断更比写错更致命。

---

## AI 工具分工（DSH + Claude Code）

这套学习的开发方式固定为 **AI 辅助开发**，两套工具分工：

| 工具 | 版本 | 干什么 |
|---|---|---|
| **DSH**（本会话） | — | 拆任务、讲原理、**代码 review**、排错、维护进度表 / 性能数据 / 简历素材。有整个工作区的长期上下文和你 147 天的踩坑记录 |
| **Claude Code** | v2.1.233 | 在终端里直接改文件。适合"一次动很多文件"的重构、批量生成、跑命令 |
| VS Code + Live Server | — | 手写代码 + 浏览器实时预览 |

**建议的分工原则**（随时可调整）：

- 概念不懂 / 报错看不懂 / 想知道"为什么" → 问 DSH
- 「把这三个文件都改成 xxx 写法」这类体力活 → Claude Code
- 两边都能干时 → 谁来都行，但**改完的代码回来给我过一遍**

⚠️ **一条底线**：AI 可以帮你写代码，但 `notes/day-XXX.md` 里「今天真正搞懂的概念」**必须自己写**。
面试官会追问原理，Claude Code 不能替你去面试。

---

## 本机环境（2026-12-13 实测）

| 组件 | 状态 | 备注 |
|---|---|---|
| Node.js v24.1.0 / npm 11.19 / pnpm 11.24 | ✅ | registry 已切 npmmirror，装包快 |
| git 2.52 | ✅ | 已配 `a5shawn` / `a5shawn@163.com`，远程走 SSH |
| Chrome + Edge | ✅ | W5 的 Performance 面板要用 Chrome |
| NVIDIA RTX 4060 Ti | ✅ | Cesium 大场景、1000 台设备并发毫无压力 |
| VS Code + Live Server | ✅ | 手写代码 + 浏览器实时预览 |
| **DSH** | ✅ | 教练 / review / 排错 / 进度管理 |
| **Claude Code** | ✅ v2.1.233 | 终端里的批量改码助手 |
| Docker Desktop | ✅ v29.10.1 | CLI 已装（用户级安装）。**引擎需手动启动**（`AutoStart=false`），镜像加速还没配 → 见下方坑 8 |

---

## 🐳 Docker 备忘（W9 起天天用）

```powershell
# 1. 启动：AutoStart=false，每次开机后要手动开一次
#    双击「Docker Desktop」，等右下角托盘图标变绿（约 10–30 秒）

# 2. 看镜像源是否生效
docker info -f '{{json .RegistryConfig.Mirrors}}'

# 3. 镜像源体检（国内源失效很快，docker pull 拉不动时先跑这个）
node tools/check-docker-mirrors.mjs

# 4. 改完 daemon.json 后让它生效
docker desktop restart
```

- 配置文件：`C:\Users\Administrator\.docker\daemon.json`
- 改动前备份：`daemon.json.bak-20261213`、`daemon.json.bak-20261213-v2`
- 当前镜像源：`https://dockerproxy.net`（主）、`https://docker.xuanyuan.me`（备）
- 已预拉镜像：`postgres:17`（W9 直接可用）

> ⚠️ **DSH 沙箱里 `docker` 命令连不上引擎**（Windows 命名管道被沙箱禁止，报错很像"引擎没启动"）。
> 跑 docker 命令请开普通 PowerShell 窗口，或者跟我说一声，我用「完全权限」执行。

---

## 已知的坑（提前记下，省得到时候抓瞎）

1. **`D:\Program\vis` 有 Windows 权限问题**：已修复，备份在 `.acl-recovery\`（该目录已加入 .gitignore）。如果哪天又出现「拒绝访问」，跟我说。
2. **npm 缓存不能放用户目录**：本机沙箱只允许写工作区，默认的用户级缓存会 `EPERM` 报错。已在 `.npmrc` 里把缓存改到工作区内，**不要删**。
3. **计划里的开源项目偏老**（TvT.js / star3d / vue3-ts-cesium-map-show 都是 2023–2024 年的）。到 W6、W8 时我先验证哪个还能跑，别硬啃老教程。
4. **TDengine 驱动换了**：计划 Day 101 说「可以用原生驱动」，但 `tdengine` 原生包在 npm 上已不存在，Windows 上编译 C++ 客户端是地狱。**W15 直接用 `@tdengine/websocket@3.5.0`**（纯 JS，走 WebSocket，不用编译）。
5. **2027 春节 2 月 6 日**，正好撞在 W8（Cesium 集成周）。预留 3–5 天缓冲，Day 147 实际大概率顺延到 5 月中，不用焦虑。
6. **版本代差**：教程普遍是 2024 年版本，本机装到的是 three 0.187 / TresJS 5.12 / Cesium 1.148 / NestJS 12 / ECharts 6 / Pinia 4 / Vite 8 / TS 7。API 有变化时以官方文档为准，我帮你对照。
7. **git 推送的两个环境坑（已修好，别再踩）**：
   - 全局 `http.proxy = 127.0.0.1:7897`：代理程序没启动时，HTTPS 推送会直接失败（`Failed to connect ... via 127.0.0.1`）。
   - 本仓库已改用 **SSH 远程**，并在 `.git/config` 里把 `core.sshCommand` 指向 Windows 自带 OpenSSH
     （`C:/Windows/System32/OpenSSH/ssh.exe`），绕开 Git 自带 MSYS ssh 在这台机器上创建共享内存被拒的问题。
   - 所以：**推送不需要开代理，也用不到账号密码**。换电脑重新 clone 时这些是机器级设置，需要重新配一次。
8. **Docker 已配好，但这 4 件事要记住**（2026-12-13 实测）：
   - ✅ CLI + 引擎 v29.10.1，`wsl2` 后端，镜像加速已生效：
     `registry-mirrors = ["https://dockerproxy.net", "https://docker.xuanyuan.me"]`
   - ⚠️ `AutoStart=false` —— 开机会不自启，用之前手动开 Docker Desktop（或去设置里打开自启）。
   - ⚠️ **国内镜像源现在大批「半死」**：`docker.1ms.run`、`docker.m.daocloud.io`、`hub.rat.dev` 这类，
     manifest 能拉到，但镜像层被重定向到被墙的 CDN（`r2.daocloud.vip`、CloudFront 等），
     `docker pull` 会在下载层报 `EOF` 失败。**`dockerproxy.net` 是实测唯一层数据直供、不跳 CDN 的源**。
     源失效很快，拉不动时先跑 `node tools/check-docker-mirrors.mjs`（会一直测到真实下载镜像层，不会误判）。
   - ⚠️ **DSH 沙箱里 `docker` 命令连不上引擎**（Windows 命名管道被沙箱禁止，报错很像「引擎没运行」）。
     要用普通 PowerShell 窗口，或者让我用「完全权限」执行。
   - 兜底：**直连 Docker Hub 其实也是通的**（实测 `postgres:17` 37.5 秒、约 4MB/s），
     就算所有镜像源都挂了也不至于卡死。
   - 附注：DSH 沙箱里 `wsl -l -v` 会报 `E_ACCESSDENIED`（沙箱限制，不是 WSL 坏了），要在普通终端查。

---

## 三条铁律（从计划里抄出来的）

1. 绝不手写底层轮子 —— 不会就复制给 AI 转成你要的写法
2. 不纠结数学公式 —— 会调 `camera.position.set(x, y, z)` 就够了
3. 卡住就跳过 —— 先让数据从设备流到屏幕上，回头再补细节
