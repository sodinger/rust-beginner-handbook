---
title: 错误处理
group: 核心概念
order: 7
---

# 错误处理

Rust 把错误分成两类：

- **不可恢复错误**：程序出现无法继续的 bug，例如数组越界，使用 `panic!`。
- **可恢复错误**：例如文件不存在、网络超时、用户输入格式错误，使用 `Result<T, E>`。

## panic：程序崩溃

```rust
fn main() {
    panic!("这里发生了不应该出现的问题");
}
```

访问数组越界也会触发 panic：

```rust
let numbers = [1, 2, 3];
let value = numbers[10]; // panic：index out of bounds
```

## Result 枚举

`Result<T, E>` 有两个变体：

```rust
enum Result<T, E> {
    Ok(T),
    Err(E),
}
```

例如解析字符串：

```rust
fn main() {
    let input = "42";

    match input.parse::<i32>() {
        Ok(number) => println!("解析成功：{number}"),
        Err(error) => println!("解析失败：{error}"),
    }
}
```

## unwrap 与 expect

`unwrap()` 在成功时返回值，在失败时直接 panic：

```rust
let number = "42".parse::<i32>().unwrap();
```

`expect()` 可以补充错误信息：

```rust
let number = "42"
    .parse::<i32>()
    .expect("输入必须是合法数字");
```

示例程序、原型开发中可以使用它们，但生产代码应尽量处理错误。

## ? 运算符：传播错误

如果函数希望把错误交给调用者处理，可以使用 `?`：

```rust
use std::fs;
use std::io;

fn read_username() -> Result<String, io::Error> {
    let content = fs::read_to_string("username.txt")?;
    Ok(content.trim().to_string())
}

fn main() {
    match read_username() {
        Ok(name) => println!("用户：{name}"),
        Err(error) => println!("读取失败：{error}"),
    }
}
```

`?` 的含义是：

- 如果是 `Ok(value)`，取出 `value` 继续执行。
- 如果是 `Err(error)`，立刻从当前函数返回该错误。

## 在 main 中返回 Result

```rust
use std::fs;
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let content = fs::read_to_string("config.toml")?;
    println!("{content}");
    Ok(())
}
```

`Box<dyn Error>` 可以容纳多种实现了 `Error` trait 的错误类型，适合小型应用。

## Option 与 Result 转换

`Option` 可以转换为 `Result`：

```rust
let value: Option<i32> = None;
let result = value.ok_or("值不存在");
```

也可以组合多个可能失败的操作：

```rust
fn load_number() -> Result<i32, String> {
    let text = std::fs::read_to_string("number.txt")
        .map_err(|e| format!("读取文件失败：{e}"))?;

    let number = text
        .trim()
        .parse::<i32>()
        .map_err(|e| format!("解析数字失败：{e}"))?;

    Ok(number)
}
```

## 什么时候该 panic

以下情况适合 panic：

- 不变量被破坏，继续运行可能导致更严重问题。
- 测试中的断言失败。
- 程序启动必需的配置缺失，且没有合理降级方案。

以下情况应返回 `Result`：

- 用户输入错误。
- 文件、网络、数据库等外部资源可能失败。
- 调用者可能有恢复或提示方式。

## 练习

1. 写一个函数读取文件并返回 `Result<String, std::io::Error>`。
2. 使用 `?` 简化错误传播。
3. 对用户输入的年龄进行解析，失败时提示“请输入合法数字”，而不是让程序崩溃。
