---
title: 实战：文件统计小工具
group: 项目实战
order: 10
---

# 实战：文件统计小工具

这一章把前面学过的参数、文件读取、字符串、集合和错误处理组合起来，实现一个简单的命令行工具：统计文本文件的行数、字符数和单词数。

## 创建项目

```bash
cargo new file_stats
cd file_stats
```

## 完整代码

将 `src/main.rs` 替换为：

```rust
use std::env;
use std::error::Error;
use std::fs;

struct FileStats {
    lines: usize,
    words: usize,
    chars: usize,
}

fn analyze(content: &str) -> FileStats {
    let lines = content.lines().count();
    let words = content.split_whitespace().count();
    let chars = content.chars().count();

    FileStats {
        lines,
        words,
        chars,
    }
}

fn run() -> Result<(), Box<dyn Error>> {
    let path = env::args()
        .nth(1)
        .ok_or("请提供文件路径，例如：cargo run -- README.md")?;

    let content = fs::read_to_string(&path)?;
    let stats = analyze(&content);

    println!("文件：{path}");
    println!("行数：{}", stats.lines);
    println!("单词数：{}", stats.words);
    println!("字符数：{}", stats.chars);

    Ok(())
}

fn main() {
    if let Err(error) = run() {
        eprintln!("执行失败：{error}");
        std::process::exit(1);
    }
}
```

## 运行方式

```bash
cargo run -- README.md
```

如果文件不存在，会输出类似：

```text
执行失败：No such file or directory (os error 2)
```

## 代码说明

### 获取命令行参数

```rust
env::args().nth(1)
```

第一个参数是程序名，因此用户传入的文件路径是第二个参数，索引为 `1`。

### 读取文件

```rust
fs::read_to_string(&path)?
```

该函数要求文件内容是合法 UTF-8。如果需要读取任意二进制文件，应使用 `fs::read`。

### 统计字符而不是字节

```rust
content.chars().count()
```

`chars()` 按 Unicode 字符遍历，因此中文一个字会被计为一个字符；如果使用 `content.len()`，得到的是 UTF-8 字节数。

### 统一错误处理

`run` 返回 `Result<(), Box<dyn Error>>`，内部使用 `?` 传播文件读取错误。`main` 中统一打印错误并设置非零退出码。

## 可继续扩展的功能

- 支持多个文件路径。
- 使用 `std::fs::read_dir` 递归统计目录下所有 `.md` 文件。
- 增加参数，例如 `--lines`、`--words`。
- 使用 `clap` crate 解析更复杂的命令行参数。
- 把统计逻辑拆到 `src/lib.rs`，并添加单元测试。

## 递归统计 Markdown 文件示例

下面的函数可以作为扩展参考：

```rust
use std::path::Path;

fn collect_markdown_files(dir: &Path, files: &mut Vec<std::path::PathBuf>) {
    if let Ok(entries) = std::fs::read_dir(dir) {
        for entry in entries.flatten() {
            let path = entry.path();

            if path.is_dir() {
                collect_markdown_files(&path, files);
            } else if path.extension().and_then(|ext| ext.to_str()) == Some("md") {
                files.push(path);
            }
        }
    }
}
```

## 练习

1. 让程序支持一次传入多个文件，并分别输出统计结果。
2. 增加总计数。
3. 把 `analyze` 函数移动到库 crate 中。
4. 为 `analyze` 编写测试，验证空字符串、中文和多行文本。
