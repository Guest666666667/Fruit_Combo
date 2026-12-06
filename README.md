# 夜魇防线

一个用 Three.js 绘制在单个 canvas 上的网页游戏原型，按微信小游戏的方式组织（所有画面、HUD 和菜单都画在同一个 canvas 里）。

## 运行

纯静态页面，无需构建。在本目录启动任意静态服务器后用浏览器打开 `index.html`，例如：

```
python -m http.server 8000
```

然后访问 http://localhost:8000 。Three.js（r128）和字体从 CDN 加载，需要联网。

## 文件结构

- `index.html` 页面外壳（手机比例的画框）
- `js/data.js` 游戏数据配置
- `js/pets.js` 宠物相关逻辑
- `js/platform.js` 平台适配层
- `js/audio.js` 音效
- `js/render.js` 3D 渲染
- `js/game.js` 核心玩法
- `js/fx.js` 屏幕特效
- `js/boss.js` 夜魇王（Boss）美术与动画
- `js/minions.js` 小怪美术
- `js/ui.js` 界面与交互
- `js/guide.js` 首页与玩法说明卡片
- `js/i18n.js` 中英双语文本
