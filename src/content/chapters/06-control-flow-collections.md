---
title: 流程控制与常用集合
group: 核心概念
order: 6
---

# 流程控制与常用集合

## 条件判断

```rust
let score = 85;

if score >= 90 {
    println!("优秀");
} else if score >= 60 {
    println!("及格");
} else {
    println!("不及格");
}
```

条件必须是 `bool`，不能像某些语言一样使用数字代替真假。

## loop 循环

`loop` 会无限循环，直到遇到 `break`：

```rust
let mut count = 0;

let result = loop {
    count += 1;

    if count == 5 {
        break count * 2;
    }
};

println!("{result}"); // 10
```

`break` 后可以返回值。

## while 循环

```rust
let mut number = 3;

while number > 0 {
    println!("{number}");
    number -= 1;
}

println!("发射！");
```

## for 遍历

遍历范围：

```rust
for i in 1..=5 {
    println!("{i}");
}
```

遍历集合：

```rust
let names = vec!["Rust", "Cargo", "Tauri"];

for name in &names {
    println!("{name}");
}
```

如果需要下标，可以使用 `enumerate`：

```rust
for (index, name) in names.iter().enumerate() {
    println!("{index}: {name}");
}
```

## Vec：可变长数组

```rust
let mut numbers = Vec::new();
numbers.push(1);
numbers.push(2);
numbers.push(3);

let first = numbers[0];

if let Some(last) = numbers.pop() {
    println!("最后一个元素：{last}");
}
```

也可以使用宏快速创建：

```rust
let colors = vec!["red", "green", "blue"];
```

安全访问越界位置：

```rust
match numbers.get(10) {
    Some(value) => println!("{value}"),
    None => println!("索引不存在"),
}
```

## String：可修改的 UTF-8 字符串

```rust
let mut text = String::from("Hello");
text.push(' ');
text.push_str("Rust");

println!("{text}");
```

拼接：

```rust
let first = String::from("Hello");
let second = String::from("World");
let combined = format!("{first}, {second}!");
```

字符串不能直接按字节下标访问，因为中文等字符可能由多个字节组成：

```rust
let text = "你好";

for ch in text.chars() {
    println!("{ch}");
}
```

## HashMap：键值对

```rust
use std::collections::HashMap;

let mut scores = HashMap::new();

scores.insert(String::from("Rust"), 95);
scores.insert(String::from("Cargo"), 88);

if let Some(score) = scores.get("Rust") {
    println!("Rust 分数：{score}");
}
```

只在键不存在时插入：

```rust
scores.entry(String::from("Tauri")).or_insert(90);
```

统计单词出现次数：

```rust
use std::collections::HashMap;

let words = vec!["rust", "cargo", "rust", "tauri", "rust"];
let mut count = HashMap::new();

for word in words {
    *count.entry(word).or_insert(0) += 1;
}

println!("{count:?}");
```

## 常用迭代器方法

```rust
let numbers = vec![1, 2, 3, 4, 5];

let doubled: Vec<i32> = numbers
    .iter()
    .map(|x| x * 2)
    .collect();

let even: Vec<&i32> = numbers
    .iter()
    .filter(|x| *x % 2 == 0)
    .collect();

let sum: i32 = numbers.iter().sum();
```

## 练习

1. 使用 `for` 循环计算 1 到 100 的和。
2. 用 `Vec` 保存 5 个数字，过滤出偶数并求和。
3. 读取一段英文，使用 `HashMap` 统计每个单词出现次数。
