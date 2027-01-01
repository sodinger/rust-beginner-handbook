---
title: 结构体、枚举与模式匹配
group: 核心概念
order: 5
---

# 结构体、枚举与模式匹配

## 定义结构体

结构体用来把多个相关字段组合在一起：

```rust
struct User {
    username: String,
    email: String,
    active: bool,
}

fn main() {
    let user = User {
        username: String::from("sodinger"),
        email: String::from("sodinger@example.com"),
        active: true,
    };

    println!("{} 的邮箱是 {}", user.username, user.email);
}
```

可以使用可变结构体修改字段：

```rust
let mut user = User {
    username: String::from("sodinger"),
    email: String::from("old@example.com"),
    active: true,
};

user.email = String::from("new@example.com");
```

## 结构体方法

使用 `impl` 为结构体添加方法：

```rust
struct Rectangle {
    width: f64,
    height: f64,
}

impl Rectangle {
    fn area(&self) -> f64 {
        self.width * self.height
    }

    fn is_square(&self) -> bool {
        self.width == self.height
    }
}

fn main() {
    let rect = Rectangle {
        width: 10.0,
        height: 5.0,
    };

    println!("面积：{}", rect.area());
    println!("是否为正方形：{}", rect.is_square());
}
```

关联函数通常用作构造函数：

```rust
impl Rectangle {
    fn square(size: f64) -> Self {
        Self {
            width: size,
            height: size,
        }
    }
}

let square = Rectangle::square(8.0);
```

## 枚举

枚举允许一个值属于多个变体之一，并且每个变体可以携带不同数据：

```rust
enum Message {
    Quit,
    Text(String),
    Move { x: i32, y: i32 },
    ChangeColor(u8, u8, u8),
}

fn process(message: Message) {
    match message {
        Message::Quit => println!("退出"),
        Message::Text(content) => println!("文本：{content}"),
        Message::Move { x, y } => println!("移动到 ({x}, {y})"),
        Message::ChangeColor(r, g, b) => println!("颜色：{r},{g},{b}"),
    }
}
```

## match 必须覆盖所有情况

Rust 的 `match` 是穷尽的，不能遗漏可能的变体：

```rust
let number = 3;

match number {
    1 => println!("一"),
    2 => println!("二"),
    _ => println!("其他数字"),
}
```

`_` 表示匹配剩余所有情况。

## Option：替代空值

Rust 没有 `null`。可能不存在的值使用 `Option<T>`：

```rust
fn find_user(id: u32) -> Option<String> {
    if id == 1 {
        Some(String::from("Sodinger"))
    } else {
        None
    }
}

fn main() {
    match find_user(1) {
        Some(name) => println!("找到用户：{name}"),
        None => println!("用户不存在"),
    }
}
```

也可以使用 `if let` 只处理关心的分支：

```rust
if let Some(name) = find_user(1) {
    println!("找到：{name}");
}
```

## 常用 Option 方法

```rust
let value: Option<i32> = Some(10);

let doubled = value.map(|x| x * 2); // Some(20)
let or_default = value.unwrap_or(0);
let required = value.expect("值不应该为空");
```

## 练习

1. 定义 `Book` 结构体，包含书名、作者和页数，并添加 `is_thick` 方法。
2. 定义 `Shape` 枚举，包含 `Circle(f64)` 和 `Rectangle(f64, f64)`，用 `match` 计算面积。
3. 写一个函数，根据用户 ID 返回 `Option<String>`，分别处理找到和未找到。
