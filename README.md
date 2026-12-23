# agy-aqua-pet

![agy-aqua-pet 效果预览](./docs/preview-banner.png)

零依赖、零侵入的 **Antigravity Desktop** 桌面增强工具：为输入框上方加入 **7 姿态《为美好的世界献上祝福》阿库娅（Aqua）互动桌宠与微型小剧场**，同时自带 **原生风格平滑打字光标** 与 **五级水墨流式文字淡入（CSS Custom Highlight API）**。

> **安全与零侵入**：不修改 Antigravity 安装包、`app.asar` 或任何插件源码，仅通过本地 Chrome DevTools Protocol（`DevToolsActivePort`）热注入 DOM/CSS，随时一键彻底卸载恢复原生。

## ✨ 核心特性

### 1. 7 姿态高清手绘阿库娅桌宠 + 原著性格小剧场

![7 大姿态全图鉴](./docs/preview-poses.png)

完美还原《素晴》原作中阿库娅**呆萌犯蠢、偶尔尖酸刻薄毒舌、动不动神性大发、一秒破防哭唧唧**的反差性格！每 9–14 秒自动在 7 种姿态间不重样随机轮换，每种姿态均配有连续位移、专属粒子特效与原著风吐槽台词（专注打字时自动静默不弹气泡挡视线）：

| 姿态 | 素材 | 小剧情编排 |
| :--- | :--- | :--- |
| **工地搬砖 (`worker`)** | `assets/aqua-worker.webp` | 穿《素晴》第一季开头无外套白 T 恤工装，嘴硬搬砖还债、偶尔犯蠢把门砌死（`🧱💦`） |
| **坐边摸鱼 (`sit`)** | `assets/aqua-sit.webp` | 坐上输入框边缘晃腿、毒舌吐槽写代码慢、突然神性大发要求上供零食与起泡酒 |
| **趴睡做梦 (`sleep`)** | `assets/aqua-sleep.webp` | 趴下打盹、梦里幻想把欠条净化成白开水并甩锅，戳醒会有起床气毒舌 |
| **街边传教 (`walk`)** | `assets/aqua.webp` | 沿输入框顶边左右巡逻，趁你迷糊强塞阿克西斯教入教申请书、毒舌视察代码 |
| **公会宴会 (`jump`)** | `assets/aqua-jump.webp` | 得意忘形蹦跳撒花、踩一捧一惠惠；AI 每次回复完成也会抢功庆祝 |
| **花鸟风月 (`magic`)** | `assets/aqua-magic.webp` | 浮空施放毫无卵用的花鸟风月，或 Purification 过度把缓存一起净化成白开水 |
| **青蛙追击 (`cry`)** | `assets/aqua-cry.webp` | 上一秒嘴硬下一秒见了青蛙/债主破防狂奔逃窜（`🐸💦`），按住拎起或连戳 3 下立刻秒怂大哭 |

### 🌙 夜间睡衣模式（`v2.7.0` 新增）
- **自动换装**：检测到 Antigravity **深色模式**或本地时间进入 **21:00–06:00** 时，阿库娅自动换上 **3 套淡蓝白荷叶边夜间睡衣**（`aqua-night-idle.webp` 睡衣抱枕头、`aqua-night-sit.webp` 睡衣坐边抱起泡酒、`aqua-night-sleep.webp` 盖星月小被子趴睡）。
- **夜间氛围**：自动叠加柔和月光微光滤镜（深色背景不刺眼）、星夜深蓝半透明防遮挡气泡，以及专属深夜熬夜毒舌台词。
- **右键秒切**：**右键点击阿库娅**可在「自动模式 / 强制夜间睡衣 / 强制日间女神装」间随时循环切换并持久化记忆。

### 2. 原生风格平滑打字光标（Smooth Caret）
- 保持原生 `1.5px` 利落线条与标准闪烁节拍，仅增加丝滑的 `68ms` 缓动位移动效。

### 3. 五级水墨流式淡入（Ink-Flow Stream Fade）
- 基于浏览器原生 `CSS.highlights` API 实现 AI 流式输出文字的 5 级渐变淡入，**零 React DOM 节点改写**，不影响复制与选中。

### 4. 轻量无感后台守护（Windows 开机自启）
- 内置 80 字节轻量探针轮询（每 3 秒检测一次，未打开 Antigravity 时零负载；已注入窗口绝不重复传输载荷）。
- 内置单实例 PID 锁，支持无黑框静默开机自启。

## 🚀 快速开始

### 环境要求
- **Node.js >= 22**（零外部 npm 依赖，开箱即用）
- **Antigravity Desktop**（Windows）

### 命令行运行
```bash
git clone https://github.com/Donglh000/agy-aqua-pet.git
cd agy-aqua-pet

# 立即注入到当前 Antigravity 窗口
npm run inject

# 启动后台守护（新开窗口自动补注）
npm run watch

# 停止后台守护 / 移除页面特效
npm run stop
npm run remove
```

### Windows 一键脚本（`scripts/`）
- `scripts/开启特效.cmd` — 单次立即注入
- `scripts/后台常驻.cmd` — 无黑框静默后台常驻
- `scripts/开启开机自启.cmd` — 注册 Windows 登录静默自启，以后打开 Antigravity 3 秒内自动生效
- `scripts/取消开机自启.cmd` — 取消开机自启并停止守护
- `scripts/关闭特效.cmd` — 停止守护并移除页面特效

## 🎨 自定义角色与称呼
- **修改称呼**：在 `src/payload.mjs` 中全局替换 `老大` 为你喜欢的称呼即可。
- **更换自己的二次元角色**：将纯绿幕（`#00FF00`）立绘用 `tools/cutout.py`（需 `Pillow`）一键抠图导出透明 WebP 覆盖 `assets/` 下对应文件即可：
  ```bash
  python tools/cutout.py input.jpg ./assets aqua 240
  ```

## 📄 License
[MIT](./LICENSE)
