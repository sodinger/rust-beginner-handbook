---
title: 所有权与借用
group: 核心概念
order: 4
---

# 所有权与借用

所有权是 Rust 最核心的概念。它让编译器在没有垃圾回收器的情况下管理内存。

## 所有权基本规则

1. Rust 中每个值都有一个所有者。
2. 同一时刻只能有一个所有者。
3. 所有者离开作用域时，值会被自动释放。

```rust
fn main() {
    let s = String::from("hello"); // s 拥有这个字符串
} // s 离开作用域，内存被释放
```

## 移动语义

把一个堆数据赋值给另一个变量时，默认是移动，而不是复制：

```rust
let s1 = String::from("hello");
let s2 = s1;

// println!("{s1}"); // 编译错误：s1 的所有权已经移动给 s2
println!("{s2}");
```

这样可以避免两个变量同时释放同一块内存。

如果确实需要复制字符串内容，可以使用 `clone`：

```rust
let s1 = String::from("hello");
let s2 = s1.clone();

println!("{s1} {s2}");
```

整数、布尔值、字符等实现了 `Copy` trait 的简单类型会自动复制：

```rust
let x = 5;
let y = x;

println!("{x} {y}"); // x 仍然可用
```

## 函数传参与返回值

把值传给函数也会发生移动：

```rust
fn take_ownership(text: String) {
    println!("{text}");
} // text 被释放

fn main() {
    let message = String::from("hello");
    take_ownership(message);
    // message 在这里不再可用
}
```

如果函数需要使用值但不获取所有权，可以使用引用：

```rust
fn calculate_length(text: &String) -> usize {
    text.len()
}

fn main() {
    let message = String::from("hello");
    let length = calculate_length(&message);
    println!("{message} 的长度是 {length}");
}
```

## 不可变引用与可变引用

`&T` 是不可变引用，只读取数据：

```rust
fn print_text(text: &String) {
    println!("{text}");
}
```

`&mut T` 是可变引用，可以修改数据：

```rust
fn append_world(text: &mut String) {
    text.push_str(", world");
}

fn main() {
    let mut message = String::from("hello");
    append_world(&mut message);
    println!("{message}");
}
```

借用规则：

- 同一时间可以有任意多个不可变引用。
- 或者只能有一个可变引用。
- 引用必须始终有效，不能指向已经释放的数据。

下面的代码无法通过编译：

```rust
let mut s = String::from("hello");

let r1 = &s;
let r2 = &s;
let r3 = &mut s; // 错误：不能在已有不可变引用时创建可变引用

println!("{r1} {r2} {r3}");
```

## 悬垂引用会被编译器阻止

```rust
// 错误示例：返回局部字符串的引用
// fn dangle() -> &String {
//     let s = String::from("hello");
//     &s
// } // s 在这里被释放，返回的引用将失效
```

可以直接返回 `String`，把所有权转移给调用者：

```rust
fn no_dangle() -> String {
    String::from("hello")
}
```

## 字符串切片

切片是对集合中一段连续元素的引用：

```rust
let message = String::from("hello rust");

let hello: &str = &message[0..5];
let rust: &str = &message[6..10];

println!("{hello} {rust}");
```

字符串字面量的类型就是 `&'static str`。函数参数优先使用 `&str`，可以同时接收 `String` 和字符串字面量：

```rust
fn first_word(text: &str) -> &str {
    match text.find(' ') {
        Some(index) => &text[..index],
        None => text,
    }
}
```

## 学习建议

所有权初期不需要背下所有规则。每次遇到编译错误时，重点看编译器提示的是：

- `moved`：所有权被移动
- `borrow`：引用规则冲突
- `does not live long enough`：生命周期或引用有效范围问题

先通过 `clone()` 让程序跑起来也可以，但之后要思考：这里是否真的需要复制，还是应该使用引用。
