---
title: 常见坑与进阶路线
group: 进阶与总结
order: 12
---

# 常见坑与进阶路线

## 1. 分不清 String 和 &str

简单记忆：

- `String`：拥有所有权、可增长、分配在堆上。
- `&str`：字符串切片引用，通常用于只读参数。
- 函数参数优先使用 `&str`。
- 需要存储、修改或转移所有权时使用 `String`。

```rust
fn print_message(message: &str) {
    println!("{message}");
}

let owned = String::from("hello");
print_message(&owned);
print_message("world");
```

## 2. 不必要的 clone

`clone()` 可以快速解决所有权错误，但频繁克隆大字符串、大集合会带来性能开销。代码跑通后，可以尝试用引用优化：

```rust
fn length(text: &String) -> usize {
    text.len()
}
```

而不是：

```rust
fn length(text: String) -> usize {
    text.len()
}
```

## 3. 可变借用和不可变借用冲突

同一时间不能既有可变引用，又有其他引用。遇到这类错误时，检查引用的使用范围是否可以提前结束，或者是否需要重新设计数据结构。

```rust
let mut numbers = vec![1, 2, 3];

let first = &numbers[0];
// numbers.push(4); // 错误：push 需要可变借用，而 first 仍在使用

println!("{first}");
```

可以先复制需要的值：

```rust
let first = numbers[0]; // i32 实现了 Copy
numbers.push(4);
println!("{first}");
```

## 4. 整数溢出

Debug 模式下整数溢出会 panic，Release 模式下会按类型范围回绕。处理不可信输入或计算大小时，应使用检查方法：

```rust
let a: u8 = 250;
let b: u8 = 10;

let result = a.checked_add(b); // None
let saturated = a.saturating_add(b); // 255
```

## 5. 滥用 unwrap

`unwrap()` 和 `expect()` 适合示例、测试和“理论上不可能失败”的情况。处理文件、网络、用户输入时，应返回或展示可理解的错误。

## 6. 在异步代码中执行阻塞操作

在 Tokio 等异步运行时中，直接执行长时间阻塞的文件、数据库或 CPU 密集任务，可能卡住异步工作线程。阻塞任务应使用专门的阻塞接口，例如：

```rust
tokio::task::spawn_blocking(|| {
    // 耗时同步操作
});
```

## 7. 与编译器对抗

Rust 报错通常包含：

- 错误位置
- 原因说明
- 修复建议
- 相关代码行

建议从第一个错误开始修复。后面的错误可能只是第一个错误引发的连锁反应。

## 后续学习方向

### Web 后端

- `axum`：简洁的异步 Web 框架。
- `tokio`：异步运行时。
- `sqlx` 或 `sea-orm`：数据库访问。
- `serde` / `serde_json`：序列化和反序列化。

### 命令行工具

- `clap`：参数解析。
- `anyhow` / `thiserror`：错误处理。
- `indicatif`：进度条。
- `colored`：终端颜色。

### 桌面应用

- Tauri 2：Web 前端加 Rust 后端，适合小安装包桌面应用。
- `egui`：纯 Rust 即时模式 GUI。
- `slint`：声明式 UI 框架。

### 系统与底层

- 操作系统、嵌入式、WebAssembly。
- `unsafe` Rust、FFI、裸指针和内存布局。
- 并发、通道、`Arc`、`Mutex`、`RwLock`。

## 推荐实践项目

1. **Markdown 文件统计器**：支持目录递归和多文件汇总。
2. **待办命令行工具**：使用 JSON 或 SQLite 持久化任务。
3. **HTTP 文件下载器**：支持进度条、断点续传和错误重试。
4. **本地 Markdown 手册桌面应用**：使用 Tauri 封装教程、搜索和阅读进度。
5. **小型 Web API**：实现用户增删改查、参数校验和数据库存储。

## 学习建议

不要等到“完全学完语法”才开始写项目。掌握变量、函数、所有权、结构体、枚举、`Result` 和集合后，就可以开始做小工具。项目中遇到的每个编译错误，都会帮助你把概念真正落地。

坚持小步迭代：先让最小功能运行，再增加搜索、持久化、测试和打包发布。
