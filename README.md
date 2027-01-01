# Rust 小白手册桌面端

基于 **Tauri 2 + Vite + 原生 JavaScript** 的 Rust 入门手册桌面应用。内置 17 章教程（12 章基础正文 + 2 章进阶实战 + 3 章附录），支持全文搜索、收藏、阅读进度恢复、本章大纲、代码复制和深浅色主题。

作者：Sodinger

当前版本：**v1.0.0**（2027-01-01 正式发布）

仓库地址：<https://github.com/sodinger/rust-beginner-handbook>

## 下载安装

Windows 安装包见 [GitHub Release v1.0.0](https://github.com/sodinger/rust-beginner-handbook/releases/tag/v1.0.0)：

- `RustBeginnerHandbook_1.0.0_x64-setup.exe`（本地构建产物文件名为 `Rust小白手册_1.0.0_x64-setup.exe`）

当前安装包未做代码签名，Windows SmartScreen 可能提示“未知发布者”，选择“更多信息 → 仍要运行”即可。应用不提供自动更新，后续版本需从 GitHub Releases 手动下载。

## 功能

- 章节目录与分组导航
- 内置 Rust 入门 Markdown 教程（仅内置内容，不支持导入外部 Markdown）
- 章节、关键字和代码全文搜索
- 章节收藏与收藏筛选
- 继续阅读卡片和全书完成进度
- 手动标记章节已读完，目录显示完成状态
- 字号、行距、正文宽度阅读设置
- 自动保存每章阅读位置
- 右侧大纲与滚动联动
- 右侧栏底部固定显示作者、联系方式、版本、发布日期和 GitHub 仓库地址
- 三栏常显滚动条（目录、正文、大纲在内容溢出时显示）
- 代码块一键复制
- 浅色 / 深色主题
- 上一章 / 下一章和快捷键
- Windows NSIS 安装包打包配置

## 开发环境

需要安装：

1. Node.js 18+（推荐 20 或 22）
2. Rust stable 工具链：<https://rustup.rs/>
3. Windows 上安装 Visual Studio C++ Build Tools
4. WebView2（Windows 10/11 通常已自带）

检查环境：

```bash
node -v
npm -v
rustc --version
cargo --version
```

## 安装依赖

```bash
npm install
```

## 本地开发

```bash
npm run tauri dev
```

该命令会启动 Vite 开发服务器，并打开 Tauri 桌面窗口。

只调试前端页面时可以执行：

```bash
npm run dev
```

然后在浏览器打开 <http://localhost:1420>。注意：纯浏览器模式不具备 Tauri 原生能力，但当前版本的阅读功能主要依赖 Web API 和 localStorage，因此大部分界面功能可直接调试。

## 构建 Windows 安装包

在 Windows 环境执行：

```powershell
npm run tauri build
```

默认生成 NSIS 安装包，位置类似：

```text
src-tauri\target\release\bundle\nsis\Rust小白手册_1.0.0_x64-setup.exe
```

当前项目配置为当前用户安装，不需要管理员权限。

## 目录结构

```text
rust-beginner-handbook/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.js
│   ├── styles/main.css
│   └── content/
│       ├── index.js
│       └── chapters/
│           ├── 01-welcome.md
│           ├── ...
│           └── 17-appendix-reference.md
└── src-tauri/
    ├── Cargo.toml
    ├── build.rs
    ├── tauri.conf.json
    ├── capabilities/default.json
    ├── icons/
    └── src/main.rs
```

## 新增章节

在 `src/content/chapters/` 中新增 Markdown 文件，例如：

```text
18-ownership-patterns.md
```

文件开头添加元信息：

```markdown
---
title: 所有权常见模式
group: 进阶与总结
order: 18
---

# 所有权常见模式

正文……
```

应用会在构建时自动加载该文件，无需手动注册路由。

## 数据保存在哪里

当前版本使用 WebView 的 `localStorage` 保存：

- 最近阅读章节
- 每章滚动位置
- 章节完成状态
- 收藏列表与目录收藏
- 字号、行距、正文宽度等阅读设置
- 主题和收藏筛选状态

Windows WebView2 的本地数据由 Tauri/WebView2 按应用标识管理。后续如需跨设备同步或备份，可再接入 Tauri 文件系统或 SQLite。

## 常用命令

```bash
npm run dev           # 仅启动前端
npm run build         # 构建前端静态资源
npm run tauri dev     # 启动桌面开发环境
npm run tauri build   # 构建桌面安装包
```

Rust 侧可在 `src-tauri` 目录执行：

```bash
cargo fmt
cargo clippy
cargo check
```

## 后续可迭代方向

- 面向有其他语言经验的转行者持续补强教程内容
- 书签与章节笔记、高亮
- 学习打卡和更细的章节完成统计
- 使用 SQLite 存储笔记和进度
- 自动更新与 GitHub Release 发布
- macOS `.dmg` 和 Linux 安装包

> 当前阶段不做：导入外部 Markdown、任何形式的导出（Markdown/PDF/HTML）、在线编译、社区和开发工作台。

## 许可证

- 应用代码采用 `MIT OR Apache-2.0` 双许可，详见 [LICENSE-MIT](./LICENSE-MIT) 和 [LICENSE-APACHE](./LICENSE-APACHE)。
- 教程文字和原创图表采用 [CC BY-NC-SA 4.0](./CONTENT_LICENSE.md)。
- 第三方参考资料的来源与许可见 [REFERENCES.md](./REFERENCES.md)。
