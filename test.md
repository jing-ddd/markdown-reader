# Markdown阅读器测试

这是一个测试文件，用于验证Markdown阅读器的功能。

## 基础语法

### 文本格式

**粗体文本** 和 *斜体文本*

~~删除线~~

### 列表

无序列表：
- 项目1
- 项目2
- 项目3

有序列表：
1. 第一步
2. 第二步
3. 第三步

### 引用

> 这是一段引用文本
> 
> 可以有多行

### 代码

行内代码：`console.log('Hello')`

代码块：
```javascript
function greet(name) {
  return `Hello, ${name}!`;
}
```

### 表格

| 功能 | 状态 | 说明 |
|------|------|------|
| Markdown渲染 | ✅ | 支持GFM语法 |
| Mermaid图表 | ✅ | 支持多种图表 |
| 主题切换 | ✅ | 亮色/暗色 |
| 文件浏览 | ✅ | 侧边栏文件树 |

### 链接和图片

[GitHub](https://github.com)

---

## Mermaid图表测试

### 流程图

```mermaid
graph TD
    A[开始] --> B{判断}
    B -->|是| C[执行A]
    B -->|否| D[执行B]
    C --> E[结束]
    D --> E
```

### 时序图

```mermaid
sequenceDiagram
    participant Alice
    participant Bob
    Alice->>Bob: 你好Bob
    Bob-->>Alice: 你好Alice
```

### 饼图

```mermaid
pie
    title 项目进度
    "已完成" : 60
    "进行中" : 25
    "未开始" : 15
```

### 甘特图

```mermaid
gantt
    title 项目计划
    dateFormat YYYY-MM-DD
    section 阶段1
    任务1 :a1, 2024-01-01, 30d
    任务2 :after a1, 20d
    section 阶段2
    任务3 : 2024-02-01, 15d
```

---

**测试完成！**