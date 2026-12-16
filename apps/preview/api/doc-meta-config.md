# DocMetaConfig

- Import: `@inp146/inpress`
- Kind: TypeScript interface

Controls the document metadata row.

```ts
interface DocMetaConfig {
  author?: string
  homeLabel?: string
  readingSpeed?: number
}
```

| Field | Default | Description |
| --- | --- | --- |
| `author` | `undefined` | Fallback author used when a page does not define one |
| `homeLabel` | Localized | Accessible label and tooltip for the home breadcrumb |
| `readingSpeed` | `220` | Number of words or CJK characters read per minute. Non-positive or non-finite values fall back to `220`. |

`DocMetaPageConfig` is also exported for typed page metadata integrations. It accepts `author`, `date`, `views`, `wordCount`, and `readingTime`.

`readingTime` is in minutes and accepts decimals (for example, `1.5` means 90 seconds). A positive `readingTime` overrides the estimate. Otherwise, InPress estimates the time from the word count and `readingSpeed`.
