# Day 1–2 · 2026-12-13 ~ 12-14（周日、周一）

## 🎯 今日目标

在一个空 HTML 里用 CDN 引入 Three.js，画出一个**自己转的红色立方体**。

看到它转起来，3D 这一步就算破了。后面 20 周，全是这个立方体的变体和升级版。

**预计 2–4 小时**（零基础正常，超时不用慌）

> 📄 练习文件已经建好了：[code/w01-native-three/index.html](../code/w01-native-three/index.html)
> 里面 HTML 骨架和 importmap 都填好了，留了 5 个 TODO，照着往下写就行。
> 参考成品：同目录的 `参考-红色旋转立方体.html`（**卡住 20 分钟以上再看**）。

---

## 🧠 先建立 3 个概念（花 10 分钟，别急着写代码）

| 概念                | 打比方 | 一句话作用                                                  |
| ------------------- | ------ | ----------------------------------------------------------- |
| **Scene 场景**      | 影棚   | 所有 3D 物体都得 `scene.add()` 进去，否则它不存在于这个世界 |
| **Camera 相机**     | 摄影机 | 决定你从哪个角度看场景。有物体没相机 = 黑屏                 |
| **Renderer 渲染器** | 放映机 | 把「场景 + 相机」算成一张 2D 图片，贴到网页的 canvas 上     |

> **关键认知**：3D 不是「画一次」，而是**每秒重画约 60 次**。
> 所以「旋转」不是把立方体转到某个角度，而是**每帧把角度加一点点**。
> 记住这一点 —— 后面 WebSocket 推数据让模型变色、让风扇转，全是同一套机制。

**坐标系（右手系）**

- x 轴：向右为正
- y 轴：向上为正
- z 轴：**正方向朝屏幕外（朝你）**
- 相机默认看向自己的 -z 方向

所以相机放 `z = 5`、立方体在原点，你就在「盒子外面」看它；相机放 `(0,0,0)` 就会在立方体内部 → 全黑。

---

## 🪜 执行步骤

### 第 1 步：建文件

在 `code/w01-native-three/` 下新建 `index.html`。

> 先自己敲！卡住了再对照同目录的 `参考-红色旋转立方体.html`。抄一遍没有肌肉记忆。

### 第 2 步：HTML 骨架

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>Day 1 · 红色立方体</title>
    <style>
      html,
      body {
        margin: 0;
        height: 100%;
        overflow: hidden;
        background: #111;
      }
    </style>
  </head>
  <body>
    <script type="importmap">
      {
        "imports": {
          "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
          "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"
        }
      }
    </script>

    <script type="module">
      // 今天所有 JS 代码都写在这里
    </script>
  </body>
</html>
```

**为什么要 importmap**：浏览器不认识 `import ... from 'three'` 这种「裸包名」。importmap 就是一本字典，告诉浏览器 `three` 去哪个网址下载。`three/addons/` 是给后面 OrbitControls、GLTFLoader 用的路径前缀。

⚠️ importmap 必须写在任何 `type="module"` **之前**，且只能有一个。

### 第 3 步：三件套

```js
import * as THREE from "three";

// 1. 影棚
const scene = new THREE.Scene();

// 2. 摄影机：视野角度(度) / 宽高比 / 近裁面 / 远裁面
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 0, 5);

// 3. 放映机
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 高清屏不发虚，上限 2 防止 4K 屏卡
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement); // 把 canvas 塞进页面
```

> 近裁面 / 远裁面：离相机太近或太远的东西直接不渲染，防穿模和精度问题。

### 第 4 步：造立方体

```js
const geometry = new THREE.BoxGeometry(1, 1, 1); // 形状：1×1×1
const material = new THREE.MeshBasicMaterial({ color: 0xff0000 }); // 外观：纯红
const cube = new THREE.Mesh(geometry, material); // 形状 + 外观 = 一个物体
scene.add(cube); // 放进影棚
```

- `0xff0000` 是十六进制颜色（红）。想换色搜「hex color picker」随便挑。
- `MeshBasicMaterial` 是**不受光照影响**的材质 —— 所以今天不开灯也能看见。光照是 Day 5–6 的事，别提前焦虑。

### 第 5 步：先渲染一帧，确认能看见

```js
renderer.render(scene, camera);
```

刷新页面 → **应该出现一个静止的红色方块**。

**看到它再往下走。** 这一步是地基验收：看不到就别写动画，否则分不清是渲染错了还是动画错了。

### 第 6 步：让它转起来

```js
function animate() {
  requestAnimationFrame(animate); // 告诉浏览器：下一帧再叫我（约 60 次/秒）

  cube.rotation.x += 0.01; // 每帧加一点点 → 视觉上就是匀速旋转
  cube.rotation.y += 0.01;

  renderer.render(scene, camera); // 每帧都要重画，不画就不会动
}
animate();
```

### 第 7 步：窗口自适应（可选，但建议今天就做）

```js
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix(); // 改了相机参数后必须调，否则画面变形
  renderer.setSize(window.innerWidth, window.innerHeight);
});
```

---

## ▶️ 怎么预览

**方式 A（推荐）**：VS Code 装 **Live Server** 插件 → 右键 `index.html` → `Open with Live Server`。
**方式 B**：终端进到 `code/w01-native-three/`，执行 `npx serve .`，打开它给的地址。

❌ **别双击文件用 `file://` 打开**，可能报 CORS 错误，在那上面浪费时间不值得。

---

## ✅ 通关标准（3 条都做到才算过）

- [x] 立方体自己持续旋转，不卡顿
- [x] 把颜色改成 `0x00ff00`（绿）、`0x1e90ff`（蓝）都成功
- [x] 把 `+= 0.01` 改成 `+= 0.05`，肉眼能看出明显变快

---

## 🚑 报错速查

| 现象                                                         | 根因                                            | 解法                                  |
| ------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------- |
| 页面全黑，控制台没报错                                       | 相机位置不对 / 忘了 `renderer.render()`         | `camera.position.set(0, 0, 5)`        |
| `Failed to resolve module specifier "three"`                 | importmap 缺失、写错，或不在 module script 之前 | importmap 放最前，检查引号括号        |
| `CORS policy ... origin 'null'`                              | 用 `file://` 打开的                             | 用 Live Server                        |
| `404 (Not Found) three.module.js`                            | CDN 版本号写错                                  | 必须写 `three@0.187.0` 三段式         |
| 方块是黑的                                                   | 误用了 `MeshStandardMaterial` 但没打光          | 今天用 `MeshBasicMaterial`            |
| 右边/下面有白边和滚动条                                      | body 默认有 margin                              | `margin: 0; overflow: hidden`         |
| 方块边缘很糊                                                 | 没设 pixelRatio                                 | `setPixelRatio(...)`                  |
| `Cannot read properties of undefined (reading 'domElement')` | WebGL 被禁用                                    | Chrome 设置里开硬件加速，或换 Edge 试 |
| 报 `THREE is not defined`                                    | 忘了 `import * as THREE from 'three'`           | 补上 import                           |

---

## 🤔 想清楚这 3 个问题（答案写进下面「我的笔记」）

1. 用自己的话解释：Scene / Camera / Renderer 各是什么？少了哪个会怎样？
2. 为什么旋转要用 `requestAnimationFrame`，而不是 `setInterval(..., 16)`？
3. 今天卡了多久、卡在哪？（报错原文贴进笔记，这是以后最快的查错库）

---

## 🔮 明天（Day 3–4）

引入 `OrbitControls`：鼠标拖拽转视角 + 滚轮缩放。你会第一次体验到「围着立方体转」的爽感。

## 🛠️ W1 结束前要办的事

- [x] 装 Docker Desktop（v29.10.1 已装 ✅）
- [ ] 配镜像加速（`~/.docker/daemon.json` 里还没有 `registry-mirrors`，W9 前必须补）
- [ ] 手动启动一次 Docker Desktop，`docker run hello-world` 验证引擎能跑
- [x] VS Code 装 Live Server 插件
- [x] 去 GitHub 建空仓库，把本地 git 推上去

---

## 📝 我的笔记（自己填，别空着）

### 1. 三件套是什么

（写这里）

### 2. 为什么用 requestAnimationFrame

（写这里）

### 3. 今天卡在哪

（写这里）
