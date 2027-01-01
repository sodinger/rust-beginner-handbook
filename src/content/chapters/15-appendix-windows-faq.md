---
title: 附录 A：Windows 安装与常见问题
group: 附录
order: 15
---

# 附录 A：Windows 安装与常见问题

Windows 上的 Rust 开发绝大多数问题都出在三件事上：**工具链选择、C++ 链接器、路径与环境变量**。这篇附录把最常见的问题和排查命令集中在一起，遇到报错时按顺序对照即可。

## 先确认三件事

### 1. 是否通过 rustup 安装

在终端执行：

```powershell
rustup --version
rustc --version
cargo --version
```

如果 `cargo` 或 `rustc` 提示“不是内部或外部命令”“无法将项识别为 cmdlet”，通常是没有安装 rustup，或者 `%USERPROFILE%\.cargo\bin` 没有加入 `PATH`。

安装完成后需要重新打开终端；如果仍然找不到，检查系统环境变量 `Path` 中是否包含：

```text
%USERPROFILE%\.cargo\bin
```

### 2. 使用的是 MSVC 还是 GNU 工具链

执行：

```powershell
rustup show
rustc -vV
```

在 `rustc -vV` 的输出中查看 `host`：

```text
host: x86_64-pc-windows-msvc
```

或：

```text
host: x86_64-pc-windows-gnu
```

**推荐 Windows 用户使用 MSVC 工具链**。它与 Microsoft 的链接器和 Windows SDK 配合最稳定，第三方 crate 的预编译库默认也以 MSVC 为目标。

### 3. 是否安装了 C++ 生成工具

MSVC 工具链需要系统里有 `link.exe`。最省事的方式是安装 Visual Studio Build Tools，并在安装器中勾选“使用 C++ 的桌面开发”工作负载，确保包含：

- MSVC v143 或更新版本的 C++ 生成工具
- Windows 10 SDK 或 Windows 11 SDK

安装完成后重新打开终端。

## 常见问题一：找不到 `link.exe`

报错通常类似：

```text
error: linker `link.exe` not found
  |
  = note: program not found
```

原因：使用 MSVC 工具链，但没有安装 Visual Studio Build Tools，或者安装时没有勾选 C++ 工作负载。

处理方式：

1. 安装 Visual Studio Build Tools，勾选“使用 C++ 的桌面开发”。
2. 重新打开终端，执行 `cargo build`。
3. 如果仍然失败，打开“Developer Command Prompt for VS”，或在普通终端中先运行 `vcvars64.bat` 再编译。

如果不想安装 Build Tools，也可以切换回 GNU 工具链，但需要自己准备可用的 MinGW-w64 环境。

```powershell
rustup toolchain install stable-x86_64-pc-windows-msvc
rustup default stable-x86_64-pc-windows-msvc
```

## 常见问题二：GNU 工具链在中文路径下失败

GNU 工具链自带的 `ld.exe`、`windres.exe` 等工具在部分版本中对非 ASCII 路径支持不好。典型报错包括：

```text
ld.exe: cannot open output file ...: Invalid argument
windres.exe: can't open icon file `...`: Invalid argument
```

或者链接阶段找不到带中文路径的 `.rlib` 文件。

如果你看到的是类似“Invalid argument”“No such file or directory”，并且项目路径中含有中文、空格或特殊字符，可以按下面顺序处理：

1. **把项目放到纯英文路径**，例如 `D:\CodeBuddy-workspace\my-app`，再重新编译。
2. 如果必须使用中文路径，切换到 MSVC 工具链。
3. 清理旧的构建产物后再试：

```powershell
cargo clean
cargo build
```

> 经验：GNU 工具链对路径最敏感，MSVC 工具链兼容性更好。遇到莫名其妙的链接器错误时，先把项目移到纯英文路径验证一次，能快速判断是不是路径问题。

## 常见问题三：切换工具链后 cargo 仍使用旧版本

查看当前安装的工具链：

```powershell
rustup toolchain list
```

临时使用某个工具链：

```powershell
cargo +stable-x86_64-pc-windows-msvc build
```

设置项目级工具链：在项目根目录创建 `rust-toolchain.toml`：

```toml
[toolchain]
channel = "stable"
```

或者使用 rustup 命令固定当前项目的工具链：

```powershell
rustup override set stable-x86_64-pc-windows-msvc
```

这样在项目目录下执行 `cargo` 时会自动使用指定工具链，不会影响其他项目。

## 常见问题四：编译时报 `Access is denied` 或文件被占用

Windows 下如果上一次运行的程序还没有退出，新的编译会无法覆盖可执行文件：

```text
error: linking with `link.exe` failed
note: exit status: 1123
```

处理方式：

1. 关闭正在运行的程序窗口。
2. 在任务管理器中结束残留的 `.exe` 进程。
3. 执行 `cargo clean` 后重新编译。
4. 检查杀毒软件或同步网盘是否占用了 `target` 目录，必要时把 `target` 加入白名单。

## 常见问题五：依赖下载慢或超时

默认使用 crates.io 下载依赖，网络不稳定时可以配置国内镜像。编辑 `%USERPROFILE%\.cargo\config.toml`，加入：

```toml
[source.crates-io]
replace-with = "ustc"

[source.ustc]
registry = "sparse+https://mirrors.ustc.edu.cn/crates.io-index/"
```

保存后重新执行 `cargo build`。如果仍然超时，可以先检查网络或代理设置，再尝试其他镜像。

## 常见问题六：WebView2 与 Tauri 相关错误

如果项目使用 Tauri 2（例如本手册的桌面端），Windows 10/11 通常已经自带 WebView2 运行时。如果启动或打包时报缺少 WebView2：

1. 到 Microsoft 官网下载安装 Microsoft Edge WebView2 Runtime。
2. 使用 MSVC 工具链重新编译。
3. 打包前先执行 `npm run build` 确认前端构建通过。

Tauri 的 Windows 安装包还需要 NSIS 工具。`npm run tauri build` 会自动下载所需组件，首次打包需要保持网络畅通。

## 如何阅读 Cargo 报错

Cargo 输出的错误很多，但不要一次处理所有错误，按下面的顺序读：

1. **从第一个 `error` 开始**：后面的错误常常是第一个错误引起的连锁反应。
2. 找到错误码，例如 `E0382`，可以查阅附录 B 或官方错误索引。
3. 关注编译器给出的 `help:` 和 `note:`，它们经常直接指出原因。
4. 修改后优先用 `cargo check` 快速验证类型和借用关系，再 `cargo build` 或 `cargo run`。

常用排查命令：

```powershell
cargo check
cargo build
cargo run
cargo clean
cargo tree
rustup show
rustc -vV
```

## 转行者提示

- 在 Java 或 Python 项目里，路径通常不是问题；Rust 编译要调用外部链接器，C/C++ 工具链的路径处理会直接影响结果。
- Rust 的安装和环境问题几乎都可以通过 `rustc -vV`、`rustup show` 和 `cargo check` 定位，不需要重装系统。
- 中文路径、空格路径、杀毒软件锁定文件是 Windows 上最常见的三类“非代码错误”，先排除它们再怀疑代码。

## 检查清单

在开始学习下一章之前，确认下面几项全部通过：

- [ ] `rustc --version` 和 `cargo --version` 能正常输出版本号
- [ ] `rustc -vV` 中的 `host` 是 `x86_64-pc-windows-msvc`（推荐）
- [ ] 能在纯英文路径下创建并运行 `cargo new hello && cd hello && cargo run`
- [ ] 知道如何用 `cargo check` 快速检查项目
- [ ] 知道如何切换工具链、清理构建目录和查看构建错误
