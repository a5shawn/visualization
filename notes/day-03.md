# Day 3–4 · OrbitControls 鼠标环绕

> 计划日期：2026-12-15 ~ 12-16（你提前开始，按实际进度走就行）
> 练习文件：[day03-orbitcontrols.html](../code/w01-native-three/day03-orbitcontrols.html)
> 基础代码：你自己 Day 1 的代码（已经搬进去了，只留 5 个 TODO）

## 🎯 今日目标

让鼠标**围着立方体转视角**：左键拖拽旋转、滚轮拉近拉远、右键平移。
就 3 行核心代码，但它是后面所有 3D 项目的基础操作 —— 看工业设备、看园区、看机房，全靠它。

**预计 1–2 小时**

---

## 🧠 最关键的一个认知：现在有「两种旋转」，别混

| | 谁在转 | 代码改的是什么 |
|---|---|---|
| **立方体自转**（Day 1 写的） | 物体自己 | `cube.rotation.x += 0.01` —— 改物体自身的旋转变换 |
| **相机环绕**（今天学的） | 物体没动，是**你在动** | `OrbitControls` 改的是 `camera.position` |

画面上看起来都是"在转"，但一个是物体转、一个是相机绕。**面试问「3D 视角控制和物体动画的区别」，答的就是这个。**

## 🔍 OrbitControls 到底干了什么

它只做三件事：

1. 在画布上监听鼠标事件（左键拖 / 滚轮 / 右键拖）
2. 把相机的位置，用**球坐标**算出来：`半径 distance + 水平角 azimuth + 俯仰角 polar`
3. 始终让相机 `lookAt(target)` —— `target` 默认是 `(0, 0, 0)`，也就是立方体的位置

所以你拖鼠标时，**相机是在一个球面上绕着原点滑动**，不是平移、也不是物体在转。

> 默认键位（记牢，以后每天都要用）：
> - 左键拖拽 = 绕 target 旋转视角
> - 滚轮 = 拉近 / 拉远（改 distance）
> - 右键拖拽 = 平移 target（视角整体挪）
> - 触摸屏：单指转、双指缩放/平移

## 🪜 执行步骤

文件里 5 个 TODO，按顺序来：

| TODO | 干什么 | 关键点 |
|---|---|---|
| TODO 1 | `import { OrbitControls } from "three/addons/..."` | 在 `import * as THREE` 下面 |
| TODO 0 | `renderer.setPixelRatio(...)` | 补 Day 1 漏的一行，高 DPI 屏不发虚 |
| TODO 2 | `const controls = new OrbitControls(camera, renderer.domElement)` | **必须写在 `animate()` 调用之前** |
| TODO 2.5 | `controls.enableDamping = true` | 松开鼠标后镜头会滑一下再停 |
| TODO 3 | 在 `animate()` 里加 `controls.update()` | 让阻尼真正生效 |
| TODO 4-5 | 可选：`minDistance` / `maxDistance` / `autoRotate` | 加分项 |

---

## ✅ 通关标准（4 条）

- [ ] 左键拖拽 → **视角**绕着立方体转（立方体自身还在自转，两者叠加）
- [ ] 滚轮 → 镜头拉近拉远，立方体变大变小
- [ ] 松手后镜头会**滑一下再停**（阻尼生效）
- [ ] 浏览器窗口拉伸后，画面不变形（Day 1 的 resize 还活着）

---

## 🚑 今天的坑（大概率会遇到其中之一）

| 现象 | 根因 | 解法 |
|---|---|---|
| `Failed to resolve module specifier "three/addons/controls/OrbitControls.js"` | importmap 里漏了 `three/addons/` 这条前缀 | 检查 importmap 两个 key 都在 |
| `Cannot access 'controls' before initialization` | `const controls` 写在了 `animate()` 调用**之后**，第一帧就用到它 | 挪到 `animate()` 之前（TODO 2 的位置） |
| 拖拽能转，但松手就硬停、没有滑行感 | `enableDamping = true` 开了，但 `animate` 里没有 `controls.update()` | 补 TODO 3 |
| 拖拽完全没反应 | 控制器绑的画布错了：传了 `document.body` 而不是 `renderer.domElement` | 改成 `renderer.domElement` |
| `OrbitControls is not defined` | 忘了 TODO 1 的 import 或名字写错（大小写敏感） | `OrbitControls` 首字母大写 |
| 画面在动但物体出了视野 | 右键拖拽把 target 挪走了 | 刷新页面，或 `controls.target.set(0,0,0)` |

---

## 🤔 想清楚这 3 个问题（写进「我的笔记」）

1. 「立方体自转」和「相机环绕」分别改的是什么？为什么画面上看起来都在转？
2. 为什么 `enableDamping = true` 必须配 `controls.update()` 才有效？不配会怎样？
3. `OrbitControls` 的 `target` 是什么？如果我把它设成 `(0, 5, 0)`，画面会怎样？

---

## 🔮 下一步（Day 5–6）

**光照**。现在用 `MeshBasicMaterial`（不受光影响），所以永远是死的纯红。接 `AmbientLight` + `DirectionalLight` 换 `MeshStandardMaterial` 后，立方体会有明暗面、有立体感 —— 那时才真正像 3D。这也是 Day 7 加载 `.glb` 工业模型的前提（模型基本都吃光照）。

---

## 📝 我的笔记

### 1. 两种旋转的区别
（写这里）

### 2. 为什么必须 controls.update()
（写这里）

### 3. 今天卡在哪
（写这里）
