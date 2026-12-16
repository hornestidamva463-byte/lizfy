# LIZ-MVP-003 验证环境说明

- **操作系统**：Linux x86_64（沙盒环境）
- **Node.js**：`v22.22.2`
- **npm**：`10.9.7`
- **Playwright Chromium**：`v1259`
- **桌面浏览器差异说明**：Linux 沙盒仅提供 Chromium，未安装 Chrome 与 Edge 正式桌面通道，因此 `npm run test:e2e:browsers` 交由本地 Windows 环境（Doubao）在 GitHub 全新克隆并执行 `npm run build` 后复验。
