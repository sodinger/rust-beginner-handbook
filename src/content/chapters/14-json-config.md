---
title: 实战：JSON 配置文件
group: 进阶实战
order: 14
---

# 实战：JSON 配置文件

真实项目几乎都会读写 JSON：配置文件、接口响应、日志、缓存。这一章用 Rust 生态中最常用的 `serde` 和 `serde_json`，完成一个小工具：读取配置文件，修改后重新写回磁盘。

## 准备依赖

创建项目：

```bash
cargo new config_demo
cd config_demo
```

在 `Cargo.toml` 中加入依赖：

```toml
[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

也可以使用命令添加：

```bash
cargo add serde --features derive
cargo add serde_json
```

`serde` 负责把 Rust 数据结构和各种数据格式互相转换，`derive` 特性会自动为结构体生成序列化和反序列化代码；`serde_json` 提供 JSON 格式支持。

## 定义配置结构体

```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(default)]
struct AppConfig {
    name: String,
    theme: String,
    font_size: u8,
    recent_files: Vec<String>,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            name: String::from("Rust 小白手册"),
            theme: String::from("light"),
            font_size: 16,
            recent_files: Vec::new(),
        }
    }
}
```

这里有两个关键点：

- `Serialize` 表示可以把结构体转换成 JSON；`Deserialize` 表示可以从 JSON 解析成结构体。
- `#[serde(default)]` 表示 JSON 中缺少某个字段时，使用 `Default` 提供的值。这样以后新增配置项，旧配置文件仍然可以正常读取。

## 完整代码

将 `src/main.rs` 替换为：

```rust
use serde::{Deserialize, Serialize};
use std::env;
use std::error::Error;
use std::fs;
use std::path::Path;

#[derive(Debug, Serialize, Deserialize)]
#[serde(default)]
struct AppConfig {
    name: String,
    theme: String,
    font_size: u8,
    recent_files: Vec<String>,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            name: String::from("Rust 小白手册"),
            theme: String::from("light"),
            font_size: 16,
            recent_files: Vec::new(),
        }
    }
}

fn load_config(path: &Path) -> Result<AppConfig, Box<dyn Error>> {
    if !path.exists() {
        return Ok(AppConfig::default());
    }

    let raw = fs::read_to_string(path)?;
    let config = serde_json::from_str(&raw)?;
    Ok(config)
}

fn save_config(path: &Path, config: &AppConfig) -> Result<(), Box<dyn Error>> {
    let json = serde_json::to_string_pretty(config)?;
    fs::write(path, json)?;
    Ok(())
}

fn run() -> Result<(), Box<dyn Error>> {
    let path = env::args()
        .nth(1)
        .unwrap_or_else(|| String::from("config.json"));
    let path = Path::new(&path);

    let mut config = load_config(path)?;
    println!("当前配置：{config:#?}");

    config.recent_files.push(String::from("src/main.rs"));
    save_config(path, &config)?;
    println!("已写入 {}", path.display());

    Ok(())
}

fn main() {
    if let Err(error) = run() {
        eprintln!("处理配置失败：{error}");
        std::process::exit(1);
    }
}
```

## 运行方式

第一次运行：

```bash
cargo run
```

此时 `config.json` 不存在，程序会使用默认配置，然后在项目根目录生成 `config.json`：

```json
{
  "name": "Rust 小白手册",
  "theme": "light",
  "font_size": 16,
  "recent_files": [
    "src/main.rs"
  ]
}
```

再次运行会不断向 `recent_files` 追加内容。可以手动编辑 JSON 后重新运行，观察输出变化。

也可以指定配置文件路径：

```bash
cargo run -- settings.json
```

## 代码说明

### `serde_json::from_str` 与 `to_string_pretty`

- `serde_json::from_str(&raw)`：把字符串解析成 `AppConfig`，返回 `Result`。如果 JSON 语法错误或字段类型不匹配，会得到清晰的错误信息。
- `serde_json::to_string_pretty(config)`：序列化为带缩进的 JSON 字符串，便于人阅读和手工修改。
- 如果只需要压缩输出，可以使用 `serde_json::to_string`。

### 文件不存在时回退到默认配置

`load_config` 先检查 `path.exists()`。配置文件缺失是常见情况，不算异常，直接返回默认配置即可。这样用户的第一次启动体验会更顺畅。

### 部分字段缺失也能读取

如果手动把 `config.json` 改成：

```json
{
  "theme": "dark"
}
```

由于结构体上有 `#[serde(default)]`，其余字段会自动使用默认值，最终得到深色主题、16 号字体和空的最近文件列表。

### 字段名与 JSON 命名风格

Rust 字段名默认使用下划线风格 `font_size`。如果接口返回的是驼峰命名 `fontSize`，可以在结构体或字段上添加属性：

```rust
#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct ApiResponse {
    user_name: String,
    created_at: String,
}
```

这样 Rust 侧仍然使用 `user_name`，JSON 中则是 `userName`。

### 只想读取未知 JSON 时使用 `Value`

如果不确定 JSON 的结构，或者只想取其中几个字段，可以使用动态类型 `serde_json::Value`：

```rust
use std::error::Error;

fn read_summary(raw: &str) -> Result<String, Box<dyn Error>> {
    let value: serde_json::Value = serde_json::from_str(raw)?;
    let ok = value["ok"].as_bool().unwrap_or(false);
    let count = value["count"].as_u64().unwrap_or(0);
    Ok(format!("ok={ok}, count={count}"))
}
```

不过，在结构稳定的业务数据里，优先定义结构体：字段拼写错误、类型不匹配会在编译或反序列化阶段暴露出来，而不是等到运行时才发现。

## 常见错误

### 忘了加 `Serialize` 或 `Deserialize`

```text
error[E0277]: the trait bound `AppConfig: Serialize` is not satisfied
```

检查 `#[derive(Serialize, Deserialize)]` 以及是否导入了 `serde::{Deserialize, Serialize}`。

### JSON 字段类型不匹配

例如把 `"font_size": "16"`（字符串）写入 JSON，而结构体字段是 `u8`，解析会报错。要么修改 JSON，要么把字段类型改成 `String` 后自行解析。

### 可选字段使用 `Option<T>`

如果某个字段确实可以缺失，并且希望区分“没有提供”和“使用了默认值”，可以写成：

```rust
nickname: Option<String>,
```

JSON 中没有 `nickname` 时，解析结果为 `None`。

## 转行者提示

- 可以把它类比为 Java 的 Jackson / Gson 或 Python 的 `dataclass` + `json` 模块。
- 不同点是 Rust 的序列化在编译期通过派生宏生成代码，字段类型由编译器检查，不需要反射。
- `Result` 已经把“读文件失败”和“JSON 格式错误”都变成了普通的错误值，用 `?` 逐层向上传递即可，不需要捕获异常。

## 动手任务

1. 增加 `theme` 的合法性检查，只允许 `light` 和 `dark`。
2. 给 `recent_files` 去重，并只保留最近 5 条。
3. 增加 `reset` 子命令，将配置文件恢复为默认值。
4. 将配置保存逻辑拆到独立模块 `config.rs`，并编写序列化、反序列化测试。
5. 读取一个包含数组和嵌套对象的 JSON 文件，输出其中每个元素的名称。

## 小结

这一章最值得记住的是三个习惯：用结构体描述数据形状、用 `#[serde(default)]` 兼容旧配置、用 `Result` 和 `?` 处理解析错误。掌握它们之后，接入接口、读写配置、保存用户设置都是同一套思路。
