---
title: 泛型、Trait 与生命周期
group: 进阶入门
order: 9
---

# 泛型、Trait 与生命周期

## 泛型：编写适用于多种类型的代码

一个函数如果想同时支持 `i32` 和 `i64`，可以使用泛型：

```rust
fn largest<T: PartialOrd>(list: &[T]) -> Option<&T> {
    let mut largest = list.first()?;

    for item in &list[1..] {
        if item > largest {
            largest = item;
        }
    }

    Some(largest)
}

fn main() {
    let numbers = [1, 5, 3, 9, 2];
    let words = ["rust", "cargo", "tauri"];

    println!("{:?}", largest(&numbers));
    println!("{:?}", largest(&words));
}
```

`<T>` 表示类型参数，`T: PartialOrd` 表示 T 必须支持比较运算。

## 泛型结构体

```rust
struct Point<T> {
    x: T,
    y: T,
}

impl<T> Point<T> {
    fn x(&self) -> &T {
        &self.x
    }
}

let int_point = Point { x: 1, y: 2 };
let float_point = Point { x: 1.5, y: 2.5 };
```

## Trait：定义共享行为

Trait 类似其他语言中的接口，但更灵活。它定义一组方法签名：

```rust
trait Summary {
    fn summary(&self) -> String;

    // 可以提供默认实现
    fn short_summary(&self) -> String {
        format!("摘要：{}", self.summary())
    }
}
```

为具体类型实现 Trait：

```rust
struct Article {
    title: String,
    author: String,
}

impl Summary for Article {
    fn summary(&self) -> String {
        format!("《{}》作者：{}", self.title, self.author)
    }
}
```

调用：

```rust
let article = Article {
    title: String::from("Rust 入门"),
    author: String::from("Sodinger"),
};

println!("{}", article.summary());
```

## Trait 约束

函数可以要求参数实现某个 Trait：

```rust
fn notify(item: &impl Summary) {
    println!("{}", item.summary());
}
```

它等价于更明确的泛型写法：

```rust
fn notify<T: Summary>(item: &T) {
    println!("{}", item.summary());
}
```

多个约束可以使用 `+`：

```rust
fn process<T: Summary + Clone>(item: T) {
    let cloned = item.clone();
    println!("{}", cloned.summary());
}
```

## 常用标准 Trait

| Trait | 作用 |
| --- | --- |
| `Debug` | 支持 `{:?}` 调试输出 |
| `Clone` | 允许显式复制值 |
| `Copy` | 允许按位复制简单类型 |
| `Default` | 提供默认值 |
| `PartialEq` | 支持 `==` 和 `!=` |
| `PartialOrd` | 支持大小比较 |
| `From` / `Into` | 类型转换 |

很多 Trait 可以通过派生宏自动实现：

```rust
#[derive(Debug, Clone, PartialEq)]
struct User {
    id: u32,
    name: String,
}
```

## 生命周期入门

生命周期用来告诉编译器：引用在多长时间内有效。大多数情况下编译器可以自动推断，但当函数返回引用时，可能需要显式标注。

```rust
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() {
        x
    } else {
        y
    }
}
```

这里的 `'a` 表示：返回的引用有效期，是 `x` 和 `y` 中较短的那个有效期。

生命周期不会改变值本身的存活时间，只是帮助编译器检查引用是否可能失效。

## 初学者掌握到什么程度

第一阶段不需要精通复杂生命周期。你只需要：

1. 能看懂函数签名中的 `'a`。
2. 知道返回引用时可能需要生命周期标注。
3. 遇到生命周期错误时，先检查是否返回了局部变量引用。
4. 必要时改用拥有所有权的 `String`，而不是强行写复杂标注。

## 练习

1. 定义 `Area` trait，并为 `Circle` 和 `Rectangle` 实现。
2. 写一个泛型函数 `first_item<T>(list: &[T]) -> Option<&T>`。
3. 为一个结构体派生 `Debug` 和 `Clone`，观察输出和复制行为。
