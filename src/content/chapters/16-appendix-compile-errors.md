---
title: 附录 B：高频编译错误速查
group: 附录
order: 16
---

# 附录 B：高频编译错误速查

Rust 编译器以“报错信息清晰”著称，但初学者面对长串输出时仍然容易慌。这篇附录整理了学习阶段最高频的错误码、典型场景和修复思路。遇到报错时，先在终端里找到以 `error[EXXXX]` 开头的行，再对照本文定位。

> 说明：编译器的提示文本会随版本略有变化，下面以 `error[EXXXX]` 错误码和报错含义为准。完整错误索引见文末链接。

## 快速定位步骤

1. 只处理**第一个** `error`，后面的错误通常是连锁反应。
2. 看 `-->` 指向的文件和行号，找到出问题的表达式。
3. 看 `help:` 给出的建议，多数情况下可以直接照做。
4. 如果拿不准，把代码最小化到能复现错误的最短片段，再对照下表。

## E0382：使用了已被移动的值

**报错含义：**

```text
error[E0382]: borrow of moved value: `s`
```

**典型代码：**

```rust
fn main() {
    let s = String::from("rust");
    let t = s;
    println!("{}", s);
}
```

`String` 没有实现 `Copy`，赋值给 `t` 时所有权已经移动，原来的 `s` 不能继续使用。

**修复方式：**

```rust
fn main() {
    let s = String::from("rust");
    let t = s.clone();
    println!("{} {}", s, t);
}
```

如果不需要保留两份数据，改为借用：

```rust
fn print_len(s: &str) {
    println!("{}", s.len());
}

fn main() {
    let s = String::from("rust");
    print_len(&s);
    println!("{}", s);
}
```

**记忆要点：** 赋值、传参、`push` 进集合都可能发生移动。要么借用，要么显式克隆，要么不要再使用原变量。

## E0502：可变借用和不可变借用冲突

**报错含义：**

```text
error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable
```

**典型代码：**

```rust
fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    v.push(4);
    println!("{}", first);
}
```

`first` 是对 `v` 的不可变借用，在它仍然使用时不能对 `v` 进行可变借用。

**修复方式：**

先复制需要的值，结束借用后再修改：

```rust
fn main() {
    let mut v = vec![1, 2, 3];
    let first = v[0];
    v.push(4);
    println!("{}", first);
}
```

或者缩小借用作用域，确保不可变借用已经不再使用。

## E0499：同一作用域内多次可变借用

**报错含义：**

```text
error[E0499]: cannot borrow `s` as mutable more than once at a time
```

**典型代码：**

```rust
fn main() {
    let mut s = String::from("a");
    let r1 = &mut s;
    let r2 = &mut s;
    println!("{} {}", r1, r2);
}
```

同一时刻只能存在一个可变引用。

**修复方式：**

让可变借用依次使用，而不是同时存在：

```rust
fn main() {
    let mut s = String::from("a");
    {
        let r1 = &mut s;
        r1.push('b');
    }
    {
        let r2 = &mut s;
        r2.push('c');
    }
    println!("{}", s);
}
```

## E0596：借用可变变量却没有声明 `mut`

**报错含义：**

```text
error[E0596]: cannot borrow `s` as mutable, as it is not declared as mutable
```

**典型代码：**

```rust
fn main() {
    let s = String::from("a");
    s.push('b');
}
```

**修复方式：**

```rust
fn main() {
    let mut s = String::from("a");
    s.push('b');
}
```

如果是在函数参数中修改，也需要把参数声明为可变绑定：

```rust
fn add_b(s: &mut String) {
    s.push('b');
}
```

## E0308：类型不匹配

**报错含义：**

```text
error[E0308]: mismatched types
 expected `String`, found `&str`
```

**典型代码：**

```rust
fn greet(name: String) {
    println!("你好，{}", name);
}

fn main() {
    greet("Rust");
}
```

`"Rust"` 是字符串字面量，类型是 `&str`，不是 `String`。

**修复方式：**

让函数参数接受借用，调用处更自然：

```rust
fn greet(name: &str) {
    println!("你好，{}", name);
}

fn main() {
    greet("Rust");
}
```

如果函数确实需要拥有字符串，可以调用 `.to_string()`：

```rust
greet("Rust".to_string());
```

**记忆要点：** 只读参数优先使用 `&str`；需要保存或修改字符串时再使用 `String`。

## E0277：Trait 约束未满足

**报错含义：**

```text
error[E0277]: `Vec<i32>` doesn't implement `std::fmt::Display`
```

**典型代码：**

```rust
fn main() {
    let nums = vec![1, 2, 3];
    println!("{}", nums);
}
```

`{}` 需要 `Display`，而 `Vec` 没有实现 `Display`。

**修复方式：**

使用调试输出 `{:?}`：

```rust
fn main() {
    let nums = vec![1, 2, 3];
    println!("{:?}", nums);
}
```

自定义结构体使用 `{:?}` 时需要派生 `Debug`：

```rust
#[derive(Debug)]
struct Point {
    x: i32,
    y: i32,
}
```

如果错误提示是自定义泛型函数缺少约束，检查函数签名是否需要加上 `T: PartialOrd`、`T: Display` 等。

## E0106：缺少生命周期标注

**报错含义：**

```text
error[E0106]: missing lifetime specifier
```

**典型代码：**

```rust
fn longest(a: &str, b: &str) -> &str {
    if a.len() > b.len() { a } else { b }
}
```

函数返回引用，但存在两个输入引用，编译器不知道返回值借用的是哪一个。

**修复方式一：添加生命周期标注**

```rust
fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}
```

**修复方式二：返回拥有所有权的 `String`**

```rust
fn longest(a: &str, b: &str) -> String {
    if a.len() > b.len() {
        a.to_string()
    } else {
        b.to_string()
    }
}
```

## E0597：借用的值存活时间不够长

**报错含义：**

```text
error[E0597]: `s` does not live long enough
```

**典型代码：**

```rust
fn make_ref() -> &str {
    let s = String::from("hello");
    &s
}
```

`s` 是函数局部变量，函数结束时会被释放，不能把它的引用返回出去。

**修复方式：**

返回拥有所有权的值：

```rust
fn make_string() -> String {
    let s = String::from("hello");
    s
}
```

或者让调用方传入引用，而不是返回局部变量的引用。

## E0507：无法从借用内容中移出值

**报错含义：**

```text
error[E0507]: cannot move out of `user.name` which is behind a shared reference
```

**典型代码：**

```rust
struct User {
    name: String,
}

fn take_name(user: &User) -> String {
    user.name
}
```

`user` 是共享引用，不能直接把其中的 `String` 移走。

**修复方式：**

克隆一份：

```rust
fn take_name(user: &User) -> String {
    user.name.clone()
}
```

或者返回引用：

```rust
fn take_name(user: &User) -> &str {
    &user.name
}
```

或者让函数取得所有权：

```rust
fn take_name(user: User) -> String {
    user.name
}
```

## E0432 / E0433：找不到导入的模块或路径

**报错含义：**

```text
error[E0432]: unresolved import `crate::utils`
error[E0433]: failed to resolve: use of undeclared crate or module `utils`
```

**常见原因：**

1. 模块文件存在，但没有在父模块中声明 `mod utils;`。
2. 路径写错，例如把 `crate::config::load` 写成了 `config::load`。
3. 使用了第三方 crate，但 `Cargo.toml` 里没有添加依赖。
4. 缺少 `use` 导入标准库或第三方类型。

**修复示例：**

```rust
mod utils;

use utils::helper;

fn main() {
    helper();
}
```

如果 `utils` 是一个文件 `src/utils.rs` 或目录 `src/utils/mod.rs`，都需要在 `main.rs` 或 `lib.rs` 中声明 `mod utils;`。

## E0061：参数数量或类型不匹配

**报错含义：**

```text
error[E0061]: this function takes 2 arguments but 1 argument was supplied
```

**典型代码：**

```rust
fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    let sum = add(1);
}
```

**修复方式：**

```rust
let sum = add(1, 2);
```

遇到方法调用报 E0061 时，检查是否漏掉了 `&self` 对应的接收者，或者把方法当成了关联函数调用。

## E0599：找不到方法

**报错含义：**

```text
error[E0599]: no method named `read_to_string` found for struct `File` in the current scope
```

**典型原因：**

1. 类型本身没有这个方法。
2. 方法来自某个 trait，但没有导入该 trait。
3. 调用方式不对，例如把 `&str` 当成 `String` 使用可变方法。

**修复示例：**

```rust
use std::fs::File;
use std::io::Read;

fn main() -> std::io::Result<()> {
    let mut file = File::open("todo.txt")?;
    let mut content = String::new();
    file.read_to_string(&mut content)?;
    Ok(())
}
```

注意第二行 `use std::io::Read;`，没有它就无法调用 `read_to_string`。

## 未使用 `Result` 的警告

报错或警告文本：

```text
warning: unused `Result` that must be used
```

调用可能失败的函数后，不能直接丢掉返回值：

```rust
fs::write("todo.txt", "hello");
```

**修复方式：**

使用 `?` 传递错误：

```rust
fs::write("todo.txt", "hello")?;
```

明确处理错误：

```rust
if let Err(error) = fs::write("todo.txt", "hello") {
    eprintln!("写入失败：{error}");
}
```

或者在测试和小例子中显式 `unwrap()` / `expect("写入失败")`，但要清楚这会在这个位置触发 panic。

## 借用检查器速记

| 规则 | 含义 | 常见修复 |
| --- | --- | --- |
| 同一作用域只能有一个可变引用 | `&mut T` 不能同时存在两个 | 缩小作用域，依次使用 |
| 可变借用与不可变借用不能同时存在 | 有 `&T` 时不能有 `&mut T` | 先结束不可变借用再修改 |
| 值有唯一所有者 | 移动后原变量失效 | 借用或 `clone` |
| 引用必须始终有效 | 不能返回局部变量的引用 | 返回拥有所有权的值 |

## 参考链接

- Rust 编译器错误索引：<https://doc.rust-lang.org/error_codes/>
- Rust 官方文档：<https://doc.rust-lang.org/book/>

## 小结

绝大多数编译错误可以归结为四类：**所有权移动、借用冲突、类型不匹配、Trait 未导入或未实现**。先看错误码判断类别，再结合编译器给出的 `help:` 修改。多改几次之后，你会发现自己能够在编译器报错之前就预判 borrow checker 的态度。
