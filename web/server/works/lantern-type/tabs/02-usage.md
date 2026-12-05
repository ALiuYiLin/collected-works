在 CSS 里直接按可变字体调用（第 2–4 行高亮）：

```css{2-4}
@font-face {
  font-family: 'Lantern Type';
  src: url('/fonts/lantern.woff2') format('woff2-variations');
  font-weight: 200 800;
}
```

正文默认用 14 档，标题自动切到 20 以上：

| 场景 | 字号 | 字重 |
| --- | --- | --- |
| 正文 | 14 | 420 |
| 小标题 | 18 | 560 |
| 大标题 | 32 | 680 |
