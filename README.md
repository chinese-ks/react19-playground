# React 19 Playground + 面试笔记

本地可点的 React 示例（`react@19.3`）+ 完整面试笔记。

## 启动

```bash
cd learn/react19-playground
npm install
npm run dev
```

打开终端里的地址（当前若已启动则是 `http://127.0.0.1:5173`）。

## 怎么看

1. **浏览器左侧**
   - `笔记` → 面试笔记全文
   - `JS 基础` → 事件循环、`setTimeout`、`Promise.then`、手写 `Promise.all` / `race`、`debounce`
   - `常用 Hooks / 常用模式` → 18 也高频的可运行示例
   - `手写题` / `React 19*` → 场景题与新 API
2. **Markdown 源文件**（IDE 预览更舒服）  
   [`docs/interview-notes.md`](./docs/interview-notes.md)

URL 带 `?demo=...`，刷新会停在同一页。例如：

- `?demo=notes` 笔记
- `?demo=ref-as-prop` 你之前卡住的 ref
- `?demo=use-state` useState 批处理

## 说明

- 这是 Vite **CSR**，没有真实 Server Components / Server Actions。
- RSC、Server Action、Fiber 细节等写在 `docs/interview-notes.md`。
- 你业务项目若是 React 18.3：看「18：forwardRef」；19 的 `ref` 作 prop 在 18 会得到 `null`。
