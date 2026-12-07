# 待手动清理

## 当前候选

| 路径 | 处理依据 |
| --- | --- |
| `blog/assets/images/contact/author.jpg` | 旧 GitHub 头像。联系页现用主题的 GitHub 图标，当前模板和构建均无引用。 |
| `.tmp/builds/site-*/` | 旧构建暂存和历次输出备份。保留仍需对照的构建及最新一次 `previous-dist/`，其余按目录手动清理。 |
| `.tmp/checks/blog/` | 原固定 Hugo 检查目录，含历史输出。当前使用新的 `.tmp/checks/blog-*/`；旧检查目录只在复核时需要。 |
| `.tmp/checks/blog-*/`、`.tmp/checks/album-*/`、`.tmp/checks/merge-*/`、`.tmp/checks/deploy-check-*/` | 已完成检查的生成目录。保留正在排查故障的输出。 |
| `.tmp/deploy/album-upload/`、`.tmp/deploy/album-upload.zip` | 早期相册 WebP 上传准备。当前相册使用 COS 根目录的 JPG，保留历史材料另有需要时可跳过。 |

保留当前用于预览的 `dist/`、`assets/photos/personal/` 下的照片原件、`assets/` 下的美术重建素材，及仍有用的 `.tmp/maintenance/` 和 `.tmp/preview/` 验收证据。清理结论由用户执行。

## 2026-11-21 整理记录

以下文件当时已退出源码与发布目录，曾放入 `.tmp/cleanup-2026-11-21/`。该目录在 2026-12-07 本机盘点时已不存在。

| 原位置 | 原因 |
| --- | --- |
| `src/Experience/models/Scene_1_Winter.jsx` | 无现役调用的旧场景组件，可从锁定上游或 Git 历史追溯 |
| `src/Experience/models/Scene_3_Summer.jsx` | 无现役调用的旧场景组件，可从锁定上游或 Git 历史追溯 |
| `src/Experience/models/Scene_4_Fall.jsx` | 无现役调用的旧场景组件，可从锁定上游或 Git 历史追溯 |
| `public/models/moveee-transformed.glb` | 旧实验模型，无运行或生成器调用 |
| `raw_assets/moveee.glb` | 旧实验模型，无运行或生成器调用 |
| `public/textures/winter-letters-wall.webp` | 已被现用素材替代的中间贴图 |
| `blog/assets/images/echo.svg` | 当前树木横幅不再使用的重复 SVG |
| `public/media/favicon-96x96.png` | 已被回声 favicon 替代的旧图标 |
| `public/media/favicon.ico` | 已被回声 favicon 替代的旧图标 |
| `public/media/favicon.svg` | 已被回声 favicon 替代的旧图标 |
| `public/images/Moving_Characters_1.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_1_Winter_1.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_1_Winter_2.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_1_Winter_3.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_1_Winter_4.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_2_Spring_1.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_2_Spring_2.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_2_Spring_3.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_2_Spring_4.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_3_Summer_1.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_3_Summer_2.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_3_Summer_3.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_3_Summer_4.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_4_Fall_1.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_4_Fall_2.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/images/Scene_4_Fall_3.ktx2` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/basis/basis_transcoder.js` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/basis/basis_transcoder.wasm` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
| `public/basis/README.md` | 无调用的 KTX2 素材与解码器，当前场景统一读取 WebP |
