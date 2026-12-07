# 四季纸艺个人网站

以四季纸艺场景为首页的个人网站。夏季纸卡通往博客，秋季照片墙通往相册，冬季邮筒通往联系页。各入口一同构建为静态站点。[访问网站](https://blog.withdong02.top/)

<a name="credits"></a>

## 项目致谢

### 纸艺场景原站

首页基于 **Aimee Xu’s Papercraft World**，沿用四季舞台、滚动相机路线和纸艺模型，再改造人物与道具，接入自己的博客和相册。[原站](https://aimees-papercraft-world.com/) · [Andrew Woan 的源码仓库](https://github.com/andrewwoan/aimee-xus-papercraft-world) · [采用的提交](https://github.com/andrewwoan/aimee-xus-papercraft-world/tree/794d011da7c7b05d5abee09f06097581794d5b3e) · [许可证](./LICENSE.md)

- 首页用 [React](https://react.dev/) 构建界面，用 [Three.js](https://threejs.org/)、[React Three Fiber](https://r3f.docs.pmnd.rs/) 和 [Drei](https://github.com/pmndrs/drei) 渲染场景并加载模型。[Draco](https://github.com/google/draco) 解码压缩模型，[GSAP](https://gsap.com/) 和 [Lenis](https://github.com/darkroomengineering/lenis) 处理动画与滚动，[Zustand](https://github.com/pmndrs/zustand) 保存路线、缩放和界面状态。
- **上游的设计参考**包括 Joshua’s World 的三维岛屿探索和 Bilal Show 的三维木偶剧场。Aimee 原项目将两者列为灵感，具体借鉴的细节没有注明。[Joshua’s World](https://www.awwwards.com/sites/joshuas-world) · [Bilal Show](https://bilal.show/)
- **上游素材与造型参考**包括纸张材质、Slime Box 字体、Q 版人物表情和冬季布景。[纸张材质](https://superhivemarket.com/products/crafty-asset-pack) · [Slime Box](https://www.fontspace.com/slime-box-font-f29820) · [表情参考](https://www.animeoutline.com/chibi-anime-facial-expressions-drawing-tutorial/) · [完整素材署名](https://github.com/andrewwoan/aimee-xus-papercraft-world/blob/794d011da7c7b05d5abee09f06097581794d5b3e/README.md)

### 其他部分

- **博客**由 [Hugo](https://gohugo.io/) 构建，采用 Amuthavarsni 的 Hugo Notebook 主题，加入了四季横幅和纸艺配色。[主题仓库](https://github.com/its-ammu/hugo-notebook) · [采用的提交](https://github.com/its-ammu/hugo-notebook/tree/644a3fe82efedcb84c3df6c75c8b2b73b35dbbeb) · [许可证](./blog/themes/notebook/LICENSE)
- **相册**使用个人照片，存储在腾讯云 COS，用 [PhotoSwipe](https://photoswipe.com/) 浏览、切换和缩放大图。[素材文档](./docs/assets.md#相册照片)
- **构建工具**使用 [Vite](https://vite.dev/) 开发和打包、[sharp](https://sharp.pixelplumbing.com/) 处理本地照片、[ESLint](https://eslint.org/) 检查代码、[Blender](https://www.blender.org/) 编辑和导出纸艺模型。npm 依赖版本见 [package-lock.json](./package-lock.json)。

## 本地开发

使用与 CI 一致的 Node.js 24、npm 和 Hugo extended 0.161.1。运行部署测试需要 Python 3.12 或更新版本。先用 `node --version`、`hugo version`、`python --version` 确认终端选中了对应版本，再在项目根目录运行 `npm ci`。

```powershell
# 终端一
npm run blog:dev

# 终端二
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

打开[本地首页](http://127.0.0.1:5173/)或[博客](http://127.0.0.1:5173/posts/)。文章位于 [blog/content/posts/](./blog/content/posts/)。

```powershell
npm run check                         # 场景、博客与相册检查
npm run lint                          # 代码检查
python tests/deploy/deploy-site-check.py  # 部署工具检查
npm run build                         # 合并前端和 Hugo 产物到 dist/
python -m http.server 5175 --bind 127.0.0.1 --directory dist
```

打开[整站静态预览](http://127.0.0.1:5175/)。

## 目录与维护

| 位置 | 内容 |
| --- | --- |
| [场景](./src/scene/)、[界面](./src/ui/)、[共享状态](./src/stores/) | 首页源码 |
| [布局](./blog/layouts/)、[资源](./blog/assets/) | 博客模板覆盖和样式 |
| [相册入口](./albums/)、[相册界面](./src/ui/albums/)、[照片清单](./assets/photos/catalog.json) | 秋季照片墙按清单的 `autumn` 字段选取五张 |
| [发布资源](./public/)、[源素材](./assets/) | 场景和站点素材 |
| [工具脚本](./scripts/)、[检查脚本](./tests/) | 素材、构建和部署 |

推送 `main` 后由 GitHub Actions 构建并发布到 Nginx。[发布与回滚](./docs/deployment.md)

[设计](./docs/design.md) · [素材](./docs/assets.md) · [迁移进度](./docs/migration.md) · [开发约定](./AGENTS.md)
