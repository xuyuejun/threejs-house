# Three.js Playground

用 Vue 3、TypeScript、Three.js 和 Vite 搭建的 3D 场景实验室。项目使用 npm 管理依赖。

## 001 · 温馨的小家 · Уютный домик

一张送给白俄罗斯朋友的中俄双语新年贺卡。场景是一座虚构的五层公寓小院。正面能看到两处单元门和不同住户的阳台，转到侧面可以看到火箭马赛克。建筑、树木、车辆和贴图都由代码生成。

| 新年夜 | 夏日白天 |
| --- | --- |
| ![屋檐灯串、飘雪和新年树](docs/new-year.jpg) | ![树荫、花箱和晾衣绳](docs/summer-day.jpg) |

- 底部的中俄双语按钮可以独立切换白天或夜晚、新年或夏天，切换时保留当前视角。
- 首次点击画面或控件后循环播放黑耀的《失真回忆》。右上角可暂停或继续播放，切换场景时保留播放状态。
- 鼠标左键拖动旋转，右键拖动平移，滚轮缩放。触屏支持单指旋转和双指缩放、平移。
- 右上角依次为自动旋转、重置视角、全屏。浏览器不支持全屏时隐藏对应按钮。
- 开启系统的减少动态效果选项后，雪花与萤火虫保持静止，昼夜直接切换。

## 本地运行

建议使用 Node.js 22.12 或更新版本，以及支持 WebGL 2 的浏览器。

```sh
npm ci
npm run dev
```

运行 `npm run dev` 后，本机打开终端显示的 `Local` 地址。同一局域网内的手机或电脑可打开对应的 `Network` 地址。请在可信网络中使用，预览结束后按 `Ctrl+C` 停止服务。

运行 `npm run build` 进行类型检查并构建到 `dist/`，再运行 `npm run preview` 预览生产版本。

## 发布到 GitHub Pages

在项目根目录运行以下命令，更新[线上贺卡](https://xuyuejun.github.io/threejs-house/)。

```sh
npm run deploy
```

npm 会先运行 `predeploy`，检查类型并以 `/threejs-house/` 为资源路径在本地构建。构建成功后，`gh-pages` 将 `dist/` 的内容推送到 `origin` 的 `gh-pages` 分支。

发布使用当前工作区的内容，包括尚未提交的改动。源码单独提交并推送到 `main`，推送 `main` 不会自动发布。无需将 `dist/` 提交到 `main`。

首次发布后，在仓库的 [Settings → Pages](https://github.com/xuyuejun/threejs-house/settings/pages) 中选择 `Deploy from a branch`，将分支设为 `gh-pages`，目录设为 `/ (root)` 并保存。

## 调整场景

`src/App.vue` 负责祝福文案、控件和背景音乐，`src/style.css` 负责页面布局和背景。音乐使用本地文件 `public/失真回忆.mp3`。场景代码集中在 `src/scenes/khrushchyovka/`。

| 文件 | 内容 |
| --- | --- |
| `index.ts` | 灯光、相机、视角控制和渲染循环 |
| `building.ts` | 楼体、门窗、阳台、屋顶和节日灯串 |
| `textures.ts` | 用 Canvas 绘制的墙板、玻璃、门牌与壁画 |
| `courtyard.ts` | 车辆、长椅、路灯、秋千、雪人和晾衣绳 |
| `ground.ts`、`trees.ts` | 地面纹理、道路、草木、积雪和新年树 |
| `weather.ts` | 用着色器实现的飘雪和萤火虫 |
| `model.ts` | 按几何体和材质合并实例、管理季节图层、释放资源 |

场景以 Y 轴向上，楼体正面朝向 +Z。新增摆件可以放在 `courtyard.ts` 中，用 `m.at(x, y, z, yaw, build)` 建立局部坐标。用 `m.during('winter', build)` 或 `m.during('summer', build)` 限定季节。公共物件只需构建一次。
