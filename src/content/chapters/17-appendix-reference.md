---
title: 附录 C：Cargo 命令、术语表与学习资源
group: 附录
order: 17
---

# 附录 C：Cargo 命令、术语表与学习资源

这篇附录是日常查阅页：常用 Cargo 和 rustup 命令、核心术语对照，以及读完本手册之后去哪里继续深入。

## Cargo 常用命令

### 创建与添加依赖

| 命令 | 作用 |
| --- | --- |
| `cargo new demo` | 创建二进制项目 `demo` |
| `cargo new --lib demo` | 创建库项目 |
| `cargo init` | 在当前目录初始化 Cargo 项目 |
| `cargo add serde` | 添加最新版本依赖到 `Cargo.toml` |
| `cargo add serde --features derive` | 添加依赖并启用特性 |

### 构建、运行与检查

| 命令 | 作用 |
| --- | --- |
| `cargo check` | 只做类型和借用检查，不生成可执行文件，速度最快 |
| `cargo build` | 调试模式编译 |
| `cargo build --release` | 发布模式编译，开启优化 |
| `cargo run` | 编译并运行 |
| `cargo run -- add 买牛奶` | 把 `--` 之后的参数传给程序 |
| `cargo clean` | 删除 `target` 目录中的构建产物 |

### 测试与质量工具

| 命令 | 作用 |
| --- | --- |
| `cargo test` | 运行单元测试、集成测试和文档测试 |
| `cargo test -- --nocapture` | 运行测试并显示测试中的标准输出 |
| `cargo test some_test` | 只运行名称包含 `some_test` 的测试 |
| `cargo fmt` | 使用 rustfmt 格式化代码 |
| `cargo fmt --check` | 只检查格式，不修改文件 |
| `cargo clippy` | 运行 Clippy 静态检查 |
| `cargo clippy -- -D warnings` | 将所有 Clippy 警告视为错误 |

### 文档与依赖管理

| 命令 | 作用 |
| --- | --- |
| `cargo doc --open` | 为项目及其依赖生成文档并在浏览器打开 |
| `cargo tree` | 以树状结构显示依赖 |
| `cargo tree --duplicates` | 查看重复版本的依赖 |
| `cargo tree -i serde` | 查看哪些依赖使用了 `serde` |
| `cargo update` | 在 `Cargo.lock` 允许范围内更新依赖版本 |
| `cargo metadata` | 以 JSON 输出项目元数据，适合脚本处理 |

## rustup 常用命令

| 命令 | 作用 |
| --- | --- |
| `rustup show` | 查看当前工具链、安装目标和组件 |
| `rustup update` | 更新所有已安装工具链 |
| `rustup toolchain list` | 列出已安装工具链 |
| `rustup toolchain install stable` | 安装 stable 工具链 |
| `rustup default stable` | 设置默认工具链 |
| `rustup override set stable` | 为当前项目目录固定工具链 |
| `rustup component add rustfmt clippy` | 安装格式化和检查组件 |
| `rustup target add wasm32-unknown-unknown` | 安装交叉编译目标 |

在 Windows 上切换工具链时，优先写出完整目标名，例如：

```powershell
rustup default stable-x86_64-pc-windows-msvc
```

## 术语表

| 术语 | 英文 | 一句话理解 |
| --- | --- | --- |
| 所有权 | ownership | 每个值同一时刻只有一个所有者，所有者离开作用域时值被释放 |
| 移动 | move | 把值的所有权转交给另一个变量，原变量失效 |
| 复制 | Copy | 按位复制后原变量仍然可用，适用于简单栈上类型 |
| 克隆 | Clone | 显式复制数据，通常用于 `String`、`Vec` 等堆上数据 |
| 借用 | borrowing | 通过引用使用值而不取得所有权 |
| 不可变引用 | shared reference `&T` | 可以同时存在多个，只能读取 |
| 可变引用 | mutable reference `&mut T` | 同一时刻只能有一个，可以修改 |
| 生命周期 | lifetime | 描述引用有效范围的编译期标记，保证引用不悬垂 |
| 结构体 | struct | 把多个相关字段组合成一个自定义类型 |
| 枚举 | enum | 一个类型的所有可能取值，每个取值可以携带数据 |
| 模式匹配 | pattern matching | 用 `match`、`if let`、`while let` 等解构并分支处理值 |
| Trait | trait | 一组共享行为的约定，类似接口，但支持关联类型和默认实现 |
| 泛型 | generics | 编写适用于多种类型的代码，编译期单态化 |
| crate | crate | Rust 的编译单元，可以是库或可执行程序 |
| 模块 | module | 用 `mod` 组织的作用域和可见性边界 |
| 包 | package | 由 `Cargo.toml` 描述的项目，可包含一个库和多个二进制目标 |
| 工作区 | workspace | 多个相关包组成的仓库，共享 `Cargo.lock` 和 `target` |
| `Option<T>` | option | 表示可能有值 `Some(T)` 或没有值 `None`，避免空指针 |
| `Result<T, E>` | result | 表示成功 `Ok(T)` 或失败 `Err(E)`，用 `?` 向上传播错误 |
| panic | panic | 不可恢复错误的展开或中止，通常用于程序 bug 或不可继续状态 |
| 迭代器 | iterator | 惰性处理序列的抽象，通过 `next` 逐个产出元素 |
| 闭包 | closure | 能捕获环境的匿名函数，常与迭代器配合使用 |
| 智能指针 | smart pointer | 带额外语义的指针，如 `Box<T>`、`Rc<T>`、`Arc<T>` |
| 内部可变性 | interior mutability | 在共享引用下修改数据的模式，如 `Cell<T>`、`RefCell<T>`、`Mutex<T>` |

## 常见 Cargo.toml 字段

```toml
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"

[dev-dependencies]
tempfile = "3"

[profile.release]
opt-level = 3
lto = "thin"
```

- `edition` 表示使用的 Rust 版本特性集，新项目建议使用 `2021` 或更新版本。
- `[dependencies]` 是运行时依赖，`[dev-dependencies]` 只用于测试、示例和基准。
- `Cargo.lock` 记录实际解析出的精确版本，应用项目应提交到版本库；库项目也建议提交，以保证可复现构建。

## 推荐学习资源

### 官方文档

| 资源 | 地址 | 适合场景 |
| --- | --- | --- |
| The Rust Programming Language | <https://doc.rust-lang.org/book/> | 系统学习语言主线 |
| Rust 中文文档 | <https://doc.rust-lang.org/stable/book/zh-CN/> | 中文版官方手册 |
| Rust by Example | <https://doc.rust-lang.org/rust-by-example/> | 通过可运行示例理解语法 |
| Rustlings | <https://github.com/rust-lang/rustlings> | 通过小练习巩固语法 |
| 标准库文档 | <https://doc.rust-lang.org/std/> | 查类型、Trait 和方法 |
| docs.rs | <https://docs.rs/> | 查第三方 crate 的 API 文档 |
| Rust 编译器错误索引 | <https://doc.rust-lang.org/error_codes/> | 按 `EXXXX` 错误码查解释 |

### 练习平台与实践建议

- **Rustlings**：做完所有练习，能覆盖本手册中大部分基础语法和所有权场景。
- **重写旧项目**：选一个自己熟悉的小工具（例如文件重命名、日志统计、爬取待读列表），用 Rust 重写。
- **读优秀源码**：从 `ripgrep`、`bat`、`fd` 等命令行工具开始，观察模块划分、错误处理和测试写法。
- **先写小工具，再选方向**：命令行工具、Web 服务、桌面应用、嵌入式开发所需的知识不同，不必一开始全部涉猎。

## 推荐练习路线

### 阶段一：巩固基础

完成本手册第 1 至 9 章后，可以：

1. 用纯 `std` 实现一个命令行计算器。
2. 实现一个文本文件词频统计器，支持按出现次数排序。
3. 给已有项目补充单元测试和 `cargo clippy -- -D warnings` 检查。

### 阶段二：完成综合项目

完成第 10 至 14 章后，可以：

1. 给待办清单增加 JSON 持久化、命令行参数解析（例如 `clap`）。
2. 写一个把自己的配置或笔记导出为 JSON 的小工具。
3. 为项目编写模块文档和 README，使用 `cargo doc --open` 检查文档。

### 阶段三：选择方向继续深入

- **命令行工具**：`clap`、`anyhow`、`thiserror`、`indicatif`。
- **Web 后端**：`axum`、`tokio`、`sqlx`、`serde`。
- **桌面应用**：`tauri` 或 `egui`。
- **系统与嵌入式**：`std` 深入、`embedded`、`no_std`。
- **并发编程**：`std::thread`、`std::sync`，再学习 `tokio` 异步编程。

## 如何高效寻求帮助

遇到问题时，按下面的方式提问更容易得到有效回答：

1. **提供最小复现**：缩减到能触发错误的最短代码片段。
2. **提供完整错误信息**：包含 `error[EXXXX]` 和 `-->` 位置，不要只贴最后一行。
3. **提供环境信息**：`rustc --version`、`cargo --version` 和操作系统。
4. **说明已尝试的方案**：避免别人重复建议你已经试过的做法。

常见渠道：

- Rust 官方用户论坛：<https://users.rust-lang.org/>
- Rust 中文社区：<https://rustcc.cn/>
- 本手册仓库 Issues：<https://github.com/sodinger/rust-beginner-handbook/issues>
- `docs.rs`：查第三方库 API 和示例
- 编译器帮助：`cargo help <命令>`，例如 `cargo help test`

## 参考资料与许可

本手册内容参考了 Rust 官方文档和编译器提示，但正文为原创整理，示例代码均为原创。参考资料清单和内容许可说明见仓库根目录的 `REFERENCES.md` 与 `CONTENT_LICENSE.md`。

- 代码许可：MIT 或 Apache-2.0 双许可
- 内容许可：CC BY-NC-SA 4.0

## 小结

到这里，这本手册的正文和附录就告一段落了。Rust 的学习曲线主要体现在编译期规则上，但这些规则一旦掌握，会在大型项目中持续带来收益。建议把这篇附录当作工具页：忘记命令时查一下，看不懂错误码时翻一下，然后继续动手写代码。编程语言不是读会的，而是写会的。
