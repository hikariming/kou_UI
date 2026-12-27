# Contributing to kou_UI（扣 · 皇 · 工）

感谢关注与贡献 `kou_UI`！在提交 Pull Request 前，请确保遵循以下核心原则：

1. **审美克制（Taste-Skill Baseline）**：不引入五彩碎胶囊（Badge Soup）、多实心按钮并排或框套框（Box-in-Box）结构；新增可视化组件应消费 `--accent` 与 `--h1`~`--h5` 单色墨阶变量。
2. **无障碍对比度**：任何官方预设或色彩推导修改必须通过 `pnpm test` 中的 WCAG AA/AAA 对比度断言（正文 `≥ 7:1`，主按钮 `≥ 4.5:1`，最小字号 `≥ 12px`）。
3. **代码卫生**：单文件不超过 `450` 行，开启 TypeScript `strict` 模式，零 `any`，零静默 `catch`。

```bash
pnpm build && pnpm typecheck && pnpm test
```
