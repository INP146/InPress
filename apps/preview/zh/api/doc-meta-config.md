# DocMetaConfig

- 导入路径：`@inp146/inpress`
- 类型：TypeScript interface

控制文档信息栏。

```ts
interface DocMetaConfig {
  author?: string
  homeLabel?: string
  readingSpeed?: number
}
```

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `author` | `undefined` | 页面未声明作者时使用的默认作者 |
| `homeLabel` | 根据语言生成 | 首页面包屑的无障碍标签和提示文字 |
| `readingSpeed` | `220` | 每分钟阅读的单词或中日韩字符数。非正数或非有限值会回退到 `220`。 |

包还会导出 `DocMetaPageConfig`，用于带类型的页面信息集成。该接口包含 `author`、`date`、`views`、`wordCount` 和 `readingTime`。

`readingTime` 以分钟为单位，支持小数（例如 `1.5` 表示 90 秒）。填写正数会覆盖估算值；否则 InPress 会根据字数和 `readingSpeed` 估算阅读时长。
