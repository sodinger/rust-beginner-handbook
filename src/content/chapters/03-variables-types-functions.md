---
title: 变量、类型与函数
group: 基础语法
order: 3
---

# 变量、类型与函数

## 变量默认不可变

Rust 中使用 `let` 声明变量，默认不能修改：

```rust
fn main() {
    let x = 5;
    println!("{x}");

    // x = 6; // 编译错误：cannot assign twice to immutable variable
}
```

需要修改时使用 `mut`：

```rust
fn main() {
    let mut count = 0;
    count += 1;
    println!("count = {count}");
}
```

不可变变量可以让代码更容易推理，也能减少意外修改。

## 常量与变量遮蔽

常量使用 `const`，必须标注类型，并且值必须是编译期可确定的常量表达式：

```rust
const MAX_POINTS: u32 = 100_000;
```

Rust 允许使用同名变量进行“遮蔽”：

```rust
fn main() {
    let value = "5";
    let value = value.parse::<i32>().expect("必须是数字");

    println!("{value}");
}
```

遮蔽不是修改变量，而是重新声明一个同名变量，因此甚至可以改变类型。

## 基本数据类型

### 整数

常用整数类型包括 `i8`、`i16`、`i32`、`i64`、`u8`、`u32`、`usize` 等。

```rust
let a: i32 = -10;
let b: u64 = 100;
let index: usize = 0;
```

整数除法会向零取整：

```rust
assert_eq!(7 / 2, 3);
```

### 浮点数

```rust
let x = 2.0; // f64，默认类型
let y: f32 = 3.0;
```

### 布尔值与字符

```rust
let is_ok: bool = true;
let letter: char = 'R';
let emoji: char = '🦀';
```

`char` 是 Unicode 标量值，占 4 个字节，可以表示中文和 emoji。

### 元组

元组可以保存不同类型的值：

```rust
let user: (&str, i32, bool) = ("Sodinger", 18, true);

let name = user.0;
let age = user.1;

let (n, a, active) = user;
```

### 数组

数组长度固定，元素类型相同：

```rust
let numbers: [i32; 3] = [1, 2, 3];
let zeros = [0; 5]; // [0, 0, 0, 0, 0]

let first = numbers[0];
```

访问越界会在运行时触发 panic。

## 函数

函数使用 `fn` 声明，参数必须标注类型：

```rust
fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    let result = add(3, 5);
    println!("{result}");
}
```

注意：函数末尾的表达式**没有分号**，它就是返回值。如果加上分号，它会变成语句，返回单元类型 `()`。

也可以显式使用 `return`：

```rust
fn divide(a: f64, b: f64) -> Option<f64> {
    if b == 0.0 {
        return None;
    }

    Some(a / b)
}
```

## 语句与表达式

Rust 中很多结构是表达式，例如 `if` 可以返回值：

```rust
fn main() {
    let age = 20;
    let status = if age >= 18 {
        "成年"
    } else {
        "未成年"
    };

    println!("{status}");
}
```

`if` 的每个分支必须返回相同类型。

## 练习

1. 定义一个函数 `square(n: i32) -> i32`，返回平方。
2. 定义元组保存一本书的书名、页数和是否已读完。
3. 使用数组保存 5 个数字，计算它们的总和。
4. 尝试在函数最后一行加分号，观察编译器错误。
