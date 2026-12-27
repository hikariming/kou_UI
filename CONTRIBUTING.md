# Contributing to kou_UI

感谢关注与贡献 `kou_UI`！在提交 Pull Request 前，请确保遵循以下核心原则：

1. **遵守设计规则**：页面放在 `KouAppShell` 里，用细线分区；不使用彩色标签、多个主按钮或卡片套卡片；新的图表组件只用 `--accent` 与 `--h1`~`--h5`。
2. **无障碍对比度**：任何官方预设或色彩推导修改必须通过 `pnpm test` 中的 WCAG AA/AAA 对比度断言（正文 `≥ 7:1`，主按钮 `≥ 4.5:1`，最小字号 `≥ 12px`）。
3. **代码卫生**：单文件不超过 `450` 行，开启 TypeScript `strict` 模式，零 `any`，零静默 `catch`。

```bash
pnpm build && pnpm typecheck && pnpm test
```
