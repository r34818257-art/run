# 动作示范素材目录

为了避免控制台和后台日志反复出现不存在文件的 404 请求，当前应用默认直接渲染内置 SVG 动作动画与精细肌肉解剖图。

## 如何启用自定义图片 / 动图 / 视频

1. 将文件放入本目录，例如 `p2_bridge.gif`、`p1_breath90.mp4` 或双帧图 `p2_deadbug_start.jpg` / `p2_deadbug_end.jpg`。
2. 在项目根目录的 `exercises.json` 中，为对应动作填写路径：
   - 单文件：`"mediaUrl": "./public/assets/exercises/p2_bridge.gif"`（支持 `.mp4` / `.gif` / `.webp` / `.jpg` / `.png`）
   - 双帧往复动画：`"startImg": "./public/assets/exercises/p2_deadbug_start.jpg"` 和 `"endImg": "./public/assets/exercises/p2_deadbug_end.jpg"`
3. 刷新页面即可直接加载，未填写 `mediaUrl` 的动作将继续零请求使用 SVG 动画兜底。
