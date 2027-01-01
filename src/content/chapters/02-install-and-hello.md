---
title: 安装与第一个程序
group: 入门准备
order: 2
---

# 安装与第一个程序

## Windows 安装前提

在 Windows 上编译 Rust 程序，通常需要先安装 **Visual Studio C++ Build Tools**：

1. 下载并安装 “Visual Studio Build Tools”。
2. 勾选“使用 C++ 的桌面开发”工作负载。
3. 安装完成后，通过 `rustup` 安装 Rust。

也可以使用 `winget` 安装：

```powershell
winget install Rustlang.Rustup
```

安装后重新打开终端，检查版本：

```bash
rustc --version
cargo --version
rustup --version
```

如果能看到版本号，说明工具链基本可用。

## 使用 Cargo 创建项目

Cargo 是 Rust 的构建工具和包管理器，相当于 Maven、npm 和构建脚本的组合。

```bash
cargo new hello_rust
cd hello_rust
```

项目结构大致如下：

```text
hello_rust/
├── Cargo.toml
└── src/
    └── main.rs
```

`Cargo.toml` 用来声明项目信息和依赖，`src/main.rs` 是二进制程序入口。

## Hello, World

打开 `src/main.rs`，默认代码是：

```rust
fn main() {
    println!("Hello, world!");
}
```

运行：

```bash
cargo run
```

`cargo run` 会自动完成编译和执行。

## 常用 Cargo 命令

| 命令 | 作用 |
| --- | --- |
| `cargo new name` | 创建新项目 |
| `cargo build` | 编译 Debug 版本 |
| `cargo run` | 编译并运行 |
| `cargo check` | 只检查编译错误，不生成最终程序，速度更快 |
| `cargo test` | 运行测试 |
| `cargo fmt` | 格式化代码 |
| `cargo clippy` | 检查常见坏味道和潜在问题 |
| `cargo build --release` | 编译优化后的发布版本 |

Debug 产物通常位于：

```text
target/debug/
```

Release 产物位于：

```text
target/release/
```

## 输出与输入初探

`println!` 是宏，不是普通函数，它支持格式化占位符：

```rust
fn main() {
    let name = "Rust";
    let version = 1.80;

    println!("你好，{}！", name);
    println!("版本：{version}");
    println!("{name} 的版本是 {version:.1}");
}
```

如果需要读取用户输入，可以使用标准库：

```rust
use std::io;

fn main() {
    let mut input = String::new();

    println!("请输入你的名字：");
    io::stdin()
        .read_line(&mut input)
        .expect("读取输入失败");

    println!("你好，{}", input.trim());
}
```

## 练习

1. 创建一个名为 `rust_practice` 的项目。
2. 让程序输出三行个人学习目标。
3. 使用 `cargo check` 和 `cargo run` 分别执行，观察区别。
4. 尝试故意删掉一个分号，阅读编译器给出的错误提示。
