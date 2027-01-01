---
title: 测试、格式化与 Clippy
group: 工程实践
order: 11
---

# 测试、格式化与 Clippy

## 单元测试

Rust 内置测试框架。通常在同一个文件底部添加 `tests` 模块：

```rust
pub fn add(a: i32, b: i32) -> i32 {
    a + b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn add_works() {
        assert_eq!(add(2, 3), 5);
        assert_eq!(add(-1, 1), 0);
    }
}
```

运行：

```bash
cargo test
```

`#[cfg(test)]` 表示测试模块只在执行测试时编译，不会进入正式产物。

## 常用断言

```rust
assert!(value > 0);
assert_eq!(actual, expected);
assert_ne!(a, b);
```

可以添加失败信息：

```rust
assert_eq!(add(2, 2), 4, "加法结果不正确");
```

## 测试 panic

如果希望某个函数在非法输入时 panic，可以使用 `should_panic`：

```rust
fn divide(a: i32, b: i32) -> i32 {
    if b == 0 {
        panic!("除数不能为 0");
    }

    a / b
}

#[test]
#[should_panic(expected = "除数不能为 0")]
fn divide_by_zero_panics() {
    divide(10, 0);
}
```

## 测试 Result

```rust
fn parse_number(text: &str) -> Result<i32, std::num::ParseIntError> {
    text.parse::<i32>()
}

#[test]
fn parse_valid_number() -> Result<(), Box<dyn std::error::Error>> {
    let number = parse_number("42")?;
    assert_eq!(number, 42);
    Ok(())
}
```

## 代码格式化

使用 `rustfmt`：

```bash
cargo fmt
```

检查格式但不修改文件：

```bash
cargo fmt -- --check
```

建议在提交代码前执行一次格式化，避免无意义的格式差异。

## Clippy 静态检查

Clippy 可以发现潜在错误、冗余写法和不符合 Rust 习惯的代码：

```bash
cargo clippy
```

把警告当作错误处理，可用于 CI：

```bash
cargo clippy -- -D warnings
```

例如 Clippy 可能提示：

- 使用更简洁的迭代器方法。
- 不必要的 `clone`。
- 可以合并的条件判断。
- 可能存在的数值转换风险。

## 常用开发循环

日常开发可以反复执行：

```bash
cargo check
cargo test
cargo fmt
cargo clippy
```

如果使用 VS Code，可安装 `rust-analyzer` 扩展，获得自动补全、类型提示、跳转定义和内联错误提示。

## 练习

1. 为文件统计工具的 `analyze` 函数添加至少 3 个测试。
2. 故意写一段不规范格式，运行 `cargo fmt` 查看变化。
3. 运行 `cargo clippy`，修复所有警告。
