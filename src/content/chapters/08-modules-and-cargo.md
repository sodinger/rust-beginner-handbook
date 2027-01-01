---
title: 模块、包与 Cargo
group: 工程组织
order: 8
---

# 模块、包与 Cargo

当项目变大后，不能把所有代码都写在 `main.rs` 中。Rust 使用模块系统组织代码。

## 包、crate 与模块

- **包（Package）**：一个 Cargo 项目，包含 `Cargo.toml`。
- **crate**：编译单元，可以是二进制 crate 或库 crate。
- **模块（module）**：在 crate 内部划分代码。

二进制项目入口通常是 `src/main.rs`，库项目入口通常是 `src/lib.rs`。

## 定义模块

在 `main.rs` 中使用 `mod`：

```rust
mod math;

fn main() {
    println!("{}", math::add(2, 3));
}
```

对应文件：

```text
src/
├── main.rs
└── math.rs
```

`src/math.rs`：

```rust
pub fn add(a: i32, b: i32) -> i32 {
    a + b
}
```

模块中的函数默认是私有的，需要使用 `pub` 暴露。

## 嵌套模块与文件夹

也可以使用文件夹组织子模块：

```text
src/
├── main.rs
├── user/
│   ├── mod.rs
│   ├── model.rs
│   └── repository.rs
```

较新的 Rust 风格也可以写成：

```text
src/
├── main.rs
├── user.rs
└── user/
    ├── model.rs
    └── repository.rs
```

在 `user.rs` 中声明：

```rust
pub mod model;
pub mod repository;
```

## use 引入路径

```rust
use std::collections::HashMap;
use crate::math::add;

fn main() {
    let mut map = HashMap::new();
    map.insert("answer", 42);

    println!("{}", add(1, 2));
}
```

可以使用 `as` 重命名：

```rust
use std::collections::HashMap as Map;
```

## Cargo.toml 示例

```toml
[package]
name = "my_app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
reqwest = { version = "0.12", features = ["json"] }
tokio = { version = "1", features = ["full"] }
```

添加依赖可以使用：

```bash
cargo add serde --features derive
cargo add serde_json
```

## 常用 Cargo 命令

```bash
cargo new my_lib --lib   # 创建库
cargo build              # 编译
cargo run                # 运行
cargo test               # 测试
cargo check              # 快速检查
cargo fmt                # 格式化
cargo clippy             # 静态检查
cargo update             # 更新兼容版本依赖
cargo doc --open         # 生成并打开文档
```

## 依赖版本与特性

Cargo 默认遵循语义化版本。`"1.0"` 通常表示兼容 `1.x.y` 的最新版本。

某些 crate 需要通过 feature 开启额外功能，例如：

```toml
tokio = { version = "1", features = ["rt-multi-thread", "macros"] }
```

feature 可以减少默认编译体积，也可能用于区分平台能力。

## 工作区简介

多个相关 crate 可以组成 Cargo workspace：

```toml
[workspace]
members = [
    "core",
    "cli",
    "desktop",
]
```

工作区适合把核心逻辑、命令行程序和桌面界面分离。例如本手册后续可以把 Markdown 解析、阅读进度存储等逻辑拆成独立 crate。

## 练习

1. 创建一个二进制项目和一个 `calculator` 模块。
2. 在模块中实现 `add`、`subtract`、`multiply`。
3. 使用 `cargo fmt` 和 `cargo clippy` 检查代码。
4. 使用 `cargo doc --open` 查看标准库或自己的文档注释。
