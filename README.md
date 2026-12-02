# Tasmania 四日海岛寻宝记 · 2026

基于 **Vite + React + TypeScript + MapLibre GL + Framer Motion** 开发的 **手绘插画海岛寻宝风（Style B）** 交互式地图相册。

## 本地运行与预览

```bash
npm install
npm run dev
```

默认访问地址：`http://localhost:5173`

## 自定义配置与修改指南

- **修改密码锁口令 / 主标题 / 大本营信息**：编辑 [`src/config.ts`](./src/config.ts)（默认 4 位口令为出发日 `1125`）。
- **修改每一站的故事随笔 / 站点名称 / 封面图**：编辑 [`src/data/tripData.ts`](./src/data/tripData.ts)。
- **重新导入或新增原片（HEIC / MOV）**：运行 `npm run process-media`。

## 一键部署公网（Cloudflare Pages / Vercel）

所有单文件体积均已控制在 `< 20 MB`（兼容 Cloudflare Pages 免费静态托管 25 MiB 限制）：

- **构建命令**：`npm run build`
- **输出目录**：`dist`
