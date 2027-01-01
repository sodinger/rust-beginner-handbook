---
title: 实战：命令行待办清单
group: 进阶实战
order: 13
---

# 实战：命令行待办清单

这一章不再引入新的语法点，而是把结构体、枚举思想、模式匹配、`Vec`、`Result`、命令行参数和文件读写串起来，做一个真正能用的小工具：命令行待办清单。

它支持四个子命令：

```text
todo add 买牛奶
todo list
todo done 1
todo remove 2
```

任务保存在当前目录的 `todo.txt` 中，不依赖任何第三方 crate，便于先把基础打牢。

## 功能设计

### 数据结构

一条任务包含三个字段：

```rust
struct Todo {
    id: u32,
    done: bool,
    title: String,
}
```

### 文件格式

`todo.txt` 每行保存一条任务，字段之间用竖线 `|` 分隔：

```text
1|0|买牛奶
2|1|复习所有权
```

第一个字段是编号，第二个字段 `0` 表示未完成、`1` 表示已完成，后面是任务内容。解析时使用 `splitn(3, '|')`，这样任务内容里即使出现竖线也不会被截断。

### 命令分派

用户输入的第一个参数是子命令，用 `match` 分派：

- `add`：新增任务
- `list`：列出全部任务
- `done`：把指定编号标记为已完成
- `remove`：删除指定编号
- `help`：打印帮助

## 完整代码

先创建项目：

```bash
cargo new todo_cli
cd todo_cli
```

将 `src/main.rs` 替换为：

```rust
use std::env;
use std::error::Error;
use std::fs;
use std::path::Path;

const DATA_FILE: &str = "todo.txt";

#[derive(Debug)]
struct Todo {
    id: u32,
    done: bool,
    title: String,
}

fn load_todos(path: &Path) -> Result<Vec<Todo>, Box<dyn Error>> {
    if !path.exists() {
        return Ok(Vec::new());
    }

    let raw = fs::read_to_string(path)?;
    let mut todos = Vec::new();

    for (line_no, line) in raw.lines().enumerate() {
        if line.trim().is_empty() {
            continue;
        }

        let mut parts = line.splitn(3, '|');
        let id = parts
            .next()
            .unwrap_or("")
            .parse::<u32>()
            .map_err(|_| format!("第 {} 行编号无效", line_no + 1))?;
        let done = parts.next().unwrap_or("0") == "1";
        let title = parts.next().unwrap_or("").trim().to_string();

        if title.is_empty() {
            return Err(format!("第 {} 行缺少任务内容", line_no + 1).into());
        }

        todos.push(Todo { id, done, title });
    }

    Ok(todos)
}

fn save_todos(path: &Path, todos: &[Todo]) -> Result<(), Box<dyn Error>> {
    let mut output = String::new();
    for todo in todos {
        let done_flag = if todo.done { 1 } else { 0 };
        output.push_str(&format!("{}|{}|{}\n", todo.id, done_flag, todo.title));
    }
    fs::write(path, output)?;
    Ok(())
}

fn next_id(todos: &[Todo]) -> u32 {
    todos.iter().map(|todo| todo.id).max().unwrap_or(0) + 1
}

fn print_list(todos: &[Todo]) {
    if todos.is_empty() {
        println!("还没有任务，使用 `todo add 内容` 添加一条。");
        return;
    }

    for todo in todos {
        let mark = if todo.done { "[x]" } else { "[ ]" };
        println!("{:>2}. {} {}", todo.id, mark, todo.title);
    }
}

fn run() -> Result<(), Box<dyn Error>> {
    let mut args = env::args().skip(1);
    let command = args.next().unwrap_or_else(|| String::from("help"));
    let path = Path::new(DATA_FILE);
    let mut todos = load_todos(path)?;

    match command.as_str() {
        "add" => {
            let title = args.collect::<Vec<_>>().join(" ");
            let title = title.trim();
            if title.is_empty() {
                return Err("用法：todo add <任务内容>".into());
            }

            let todo = Todo {
                id: next_id(&todos),
                done: false,
                title: title.to_string(),
            };
            println!("已添加：{}", todo.title);
            todos.push(todo);
            save_todos(path, &todos)?;
        }
        "list" => print_list(&todos),
        "done" => {
            let id = args
                .next()
                .ok_or("用法：todo done <编号>")?
                .parse::<u32>()?;
            let todo = todos
                .iter_mut()
                .find(|todo| todo.id == id)
                .ok_or_else(|| format!("找不到编号 {id} 的任务"))?;
            todo.done = true;
            println!("已完成：{}", todo.title);
            save_todos(path, &todos)?;
        }
        "remove" => {
            let id = args
                .next()
                .ok_or("用法：todo remove <编号>")?
                .parse::<u32>()?;
            let before = todos.len();
            todos.retain(|todo| todo.id != id);
            if todos.len() == before {
                return Err(format!("找不到编号 {id} 的任务").into());
            }
            println!("已删除编号 {id} 的任务");
            save_todos(path, &todos)?;
        }
        "help" | "--help" | "-h" => {
            println!("用法：");
            println!("  todo add <任务内容>");
            println!("  todo list");
            println!("  todo done <编号>");
            println!("  todo remove <编号>");
        }
        other => {
            return Err(format!("未知命令：{other}，运行 `todo help` 查看用法").into());
        }
    }

    Ok(())
}

fn main() {
    if let Err(error) = run() {
        eprintln!("错误：{error}");
        std::process::exit(1);
    }
}
```

## 运行方式

```bash
cargo run -- add 买牛奶
cargo run -- add 复习所有权
cargo run -- list
cargo run -- done 1
cargo run -- remove 2
```

运行 `cargo run -- list` 可能看到：

```text
 1. [x] 买牛奶
 2. [ ] 复习所有权
```

## 代码说明

### 用 `Box<dyn Error>` 统一错误类型

这个程序可能遇到文件读取错误、数字解析错误和业务错误。让 `run` 返回 `Result<(), Box<dyn Error>>`，就可以在同一个函数里用 `?` 传播不同类型的错误。

### `splitn(3, '|')` 限制切分次数

如果使用 `split('|')`，任务内容里的竖线也会被切开。`splitn(3, '|')` 最多切出三段，第三段保留剩余全部内容，因此任务标题可以包含 `|`。

### `iter_mut` 与 `retain`

- `todos.iter_mut().find(...)` 返回可变引用，可以直接修改对应任务的 `done` 字段。
- `todos.retain(|todo| todo.id != id)` 在原集合上删除指定编号，不需要手动记录下标再 `remove`。

### 为什么不用 `unwrap`

文件和用户输入都不可信。这里对关键失败返回明确错误信息，由 `main` 统一输出到标准错误并返回非零退出码，便于脚本判断执行是否成功。

## 转行者提示

如果你熟悉 Java 或 Python，可以这样类比：

- `struct Todo` 类似只有字段的 Java 类或 Python 的 `dataclass`。
- `Vec<Todo>` 类似 `ArrayList<Todo>` 或 Python `list`。
- `match command.as_str()` 类似 `switch`，但 Rust 的 `match` 必须覆盖所有情况，所以最后的 `other => ...` 分支不能省。
- 这里用普通文本文件保存数据，是为了保持零依赖。后续可以换成 JSON、SQLite 或 `serde`，读写逻辑仍然集中在 `load_todos` 和 `save_todos` 两个函数里。

## 动手任务

1. 增加 `todo clear` 命令，删除所有已完成的任务。
2. 增加 `todo undone <编号>`，把已完成的任务改回未完成。
3. 让 `list` 同时输出总数和已完成数量。
4. 增加 `--file <路径>` 参数，指定不同的数据文件。
5. 为 `load_todos` 编写单元测试，覆盖空文件、正常文件和格式错误的行。

## 小结

这一章的重点不是“记住某个 API”，而是体会如何把大问题拆成小函数：加载、保存、查找、修改、输出。每个函数只负责一件事，错误通过 `Result` 向上返回，主干逻辑就会清晰很多。
