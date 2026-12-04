# React 面试笔记（含 React 19 与常用非 19 部分）

配合本目录旁的 Vite 演示：`npm run dev` 后左侧可点示例。  
能跑的逻辑在 `src/demos/`；本文件放概念、对比表、以及无法在纯 CSR 里演示的内容（RSC / Server Actions 等）。

---

## 版本锚点

| 版本 | 时间 | 面试要能讲清的点 |
| --- | --- | --- |
| 18 | 2022 | `createRoot`、自动批处理、`useTransition` / `useDeferredValue`、Suspense 数据、并发渲染 |
| 19 | 2024-12 | Actions、`useActionState`、`useOptimistic`、`use`、`ref` 当普通 prop、Context 直接当 Provider、RSC 稳定 |
| 19.2 | 2025-10 | `<Activity>`、`useEffectEvent` |
| Compiler 1.0 | 2025-10 | 构建期自动 memo |
| 19.3 | 2026-09 | `<ViewTransition>`、Fragment ref、`use(browser())`、Trusted Types |

本 playground 依赖：`react@19.3` / `react-dom@19.3`。

---

## 1. 核心概念（几乎每场）

### React 是什么？

用组件描述「当前 state 下 UI 应该长什么样」，React 负责把 DOM 更新到这个结果。数据从父到子单向流动。公式：**UI = f(state)**。

### JSX

编译成 `react/jsx-runtime` 的 `jsx()` 调用。`className`、`htmlFor`、驼峰事件、标签闭合，表达式写在 `{}`。React 17+ 新 JSX transform 不再要求每个文件 `import React`。

### 函数组件 vs 类组件

新代码用函数组件 + Hooks。Error Boundary 仍是例外：还没有正式的函数版 `getDerivedStateFromError` / `componentDidCatch`。  
React 19 去掉了 `propTypes` 运行时检查，函数组件也不再支持 `defaultProps`（改用默认参数）。

### props vs state

props 只读，来自父组件。state 是组件自己的记忆，只能通过 setter 改。兄弟共享 → 提升到最近共同父组件。

### 为什么列表要 key？

key 让 React 在两次渲染间认出「同一个节点」。用 **稳定业务 id**。`index` 在插入/删除/排序时会串状态；`Math.random()` 每次都是新 key。  
→ 演示：`key=index` 错位。

### 合成事件

React 17+ 委托在**根容器**，不再是 `document`。事件池已移除，异步里读 event 不用 `persist()`。

### 虚拟 DOM 与 Fiber（概念题，放本 md）

- 虚拟 DOM：用 JS 对象描述 UI，算出最小 DOM 变更。
- Fiber（16+）：把渲染拆成可中断的工作单元。节点大致有 `child` / `sibling` / `return`、`alternate`（双缓冲）、`lanes`（优先级）。
- Diff：同层比较；类型不同拆掉子树；列表靠 key。

面试答到「可中断 + 双缓冲 + 优先级」即可，不必背源码。

---

## 2. Hooks（非 19 也高频）

### Rules of Hooks

只在组件或自定义 Hook **顶层**调用，不能放进条件/循环/提前 return。React 靠**调用顺序**对齐状态槽。  
`use`（19）是例外，可以条件调用，但它不是 Hook，也不能包在 `try/catch`。  
→ 演示：迷你 useState 顺序。

### useState

- 渲染内 state 是快照；`setCount(count + 1)` 连写三次往往只 +1 → 用 `setCount(c => c + 1)`。
- 18+ 自动批处理（事件、`setTimeout`、Promise 都批）。
- 对象/数组是**替换**不是合并；`Object.is` 相同则跳过渲染。
- 惰性初始化：`useState(() => heavy())`。  
→ 演示：useState 批处理。

### useEffect

同步外部系统（订阅、定时器、非 React 控件）。提交后跑；依赖变了先 cleanup 再重跑。  
**不要**用它从 props 推导数据，也**不要**用它响应点击。  
闭包拿到旧值 → 函数式 setState、ref，或 19.2 `useEffectEvent`。  
→ 演示：useEffect 依赖/清理；闭包陷阱。

### useLayoutEffect

绘制前同步执行，量 DOM、避免闪烁。会挡住 paint。多数副作用仍用 `useEffect`。  
→ 演示：layout vs effect 测量。

### useRef

跨渲染保存可变值且**不触发渲染**：DOM、timer id、最新 props。  
18：函数组件收 ref 要 `forwardRef`。  
19：`ref` 是普通 prop；ref 回调可返回 cleanup。  
→ 演示：ref vs state；forwardRef；ref 作为 prop；ref 回调清理。

### useMemo / useCallback / memo

没有 Compiler 时：挡住传给 `memo` 子组件的引用变化、稳住依赖、跳过贵计算。  
`useMemo` **不做语义保证**，React 可丢掉缓存。  
有 Compiler 后，手写 memo 只留给测过的热点。  
→ 演示：memo + 不稳定 onClick。

### useReducer

多字段互相约束、下一状态取决于 action 类型时用。`dispatch` 引用稳定。  
→ 演示：useReducer。

### 自定义 Hook

`use` 开头；封装有状态逻辑，不封装 JSX；每次调用状态独立。经典：`useFetch` + `AbortController`。

---

## 3. 并发与性能（18 起常用）

### 并发渲染

`createRoot` 后默认开启。渲染可被打断、暂停、丢弃或重来，好让输入等高优先级更新先上屏。

### useTransition / useDeferredValue

- `useTransition`：把**你触发的** setState 标成不紧急，带 `isPending`。
- `startTransition`：不需要 pending 时的函数形式。
- `useDeferredValue`：让**已有值**延后一拍（搜索框 + 大列表）。  
→ 演示：两页搜索示例。

### Suspense

渲染期挂起（lazy / `use(promise)`），最近 `<Suspense>` 显示 fallback。管的是渲染暂停，不是 `useEffect` 里的请求。  
→ 演示：lazy + Suspense。

### 优化顺序

先 Profiler → 状态下放 / children 模式 → memo → 拆 Context → 虚拟列表 → 过渡更新。  
Context 不是高性能全局 store：value 变了所有消费者重渲染。  
→ 演示：Context 拆分；children 模式。

---

## 4. 常用组件模式（非 19）

| 主题 | 要点 | 演示 |
| --- | --- | --- |
| 受控 / 非受控 | value+onChange vs defaultValue+ref | 受控 vs 非受控 |
| Portal | DOM 挂 body，事件仍在 React 树 | Portal 弹层 |
| Error Boundary | 仍需 class；抓渲染期错误 | Error Boundary |
| children 模式 | 隔开中间层 setState 导致的重渲染 | children 模式 |
| 状态放哪 | 能算出来的不放 state；跨页用外部 store；服务端数据用 Query/框架数据层 | 见下文 |

### 状态放哪（概念）

1. 能从 props 算出的 → 不算 state。  
2. 只在子树用 → 放最近组件。  
3. 跨页面 / 持久化 / 高频更新 → Zustand、Redux Toolkit、Jotai 等。  
4. 服务端数据 → TanStack Query / SWR / 框架 loader，别在 effect 里手写一套 loading/error（除非面试手写题要求）。

---

## 5. React 19+ 新 API（摘要）

详细可运行示例见左侧「React 19 API / 19.2 / 19.3」分组。

| API | 一句话 |
| --- | --- |
| Actions + `useActionState` | 异步提交收成 form action，自动 pending / 结果 state |
| `useFormStatus` | 必须在 `<form>` **子组件**里读 pending |
| `useOptimistic` | Action 进行中先画乐观 UI，结束用真实数据覆盖或回滚 |
| `use(promise/context)` | 可读 Promise（配合 Suspense）或 Context；可条件调用 |
| `ref` 作 prop | 告别新代码里的 forwardRef |
| `<Context value>` | 不必再写 `Context.Provider` |
| `useEffectEvent` | effect 里要最新值，但不想因此重订阅 |
| `<Activity>` | hidden 卸 effect、留 state；替代「卸载就丢草稿」 |
| `<ViewTransition>` | 仅 Transition 更新触发视图过渡动画 |
| Fragment ref | 一组兄弟 DOM 共用 ref，少包一层 div |
| `use(browser())` | 明确退出 SSR；服务端停在 Suspense fallback |

### RSC / Server Actions（无法在本 Vite CSR 项目真实跑）

**RSC ≠ SSR**

| | SSR | Server Components |
| --- | --- | --- |
| JS 到浏览器 | 组件 JS 仍要 hydrate | SC 实现不到浏览器 |
| 数据 | 页面级 loader 等 | 组件内直接 `await` |
| 交互 | 整页/大块 hydrate | 只 hydrate `"use client"` 边界 |

组合规则：

- Server → Server / Client：可以  
- Client → Server：不能直接 import  
- Client 通过 `children` 接收已在服务端渲好的 SC：可以  

`"use client"` = 客户端边界。`"use server"` = Server Action（服务器函数），**不是**「这是 Server Component」。

Server Action 等于公开 RPC：必须鉴权、校验入参，写完后 `revalidatePath` / `revalidateTag`。

示例形态（需 Next.js 等框架）：

```tsx
'use server';
export async function createComment(text: string) {
  const session = await getSession();
  if (!session) throw new Error('未登录');
  await db.comment.create({ data: { text, userId: session.userId } });
  revalidatePath('/post');
}
```

---

## 6. 手写 / 场景题对照表

| 题 | 要点 | 本项目演示 |
| --- | --- | --- |
| 搜索框 + 大列表 | 输入紧急，列表 deferred / transition | useDeferredValue / useTransition 搜索 |
| useFetch | AbortController 或 ignore 标志防竞态 | useFetch 竞态 |
| 防抖 | timer 放 effect cleanup | 防抖输入 |
| 无限滚动 | IntersectionObserver + 稳定 key + 条件重置 | 无限滚动 |
| 乐观评论 | `useOptimistic` 必须在 Action 里 | useOptimistic |
| 迷你 useState | 调用顺序对齐槽位 | 迷你 useState |
| 草稿保留 | Activity 或上提 state | Activity |
| 水合一致 | 勿在 render 读 window；`use(browser())` | use(browser()) |
| key 错位 | 勿用 index | key=index |
| 闭包陷阱 | 函数式更新 / ref / useEffectEvent | 闭包陷阱 |

---

## 7. JS：事件循环 / setTimeout / Promise（playground「JS 基础」）

可运行页：事件循环输出题、setTimeout、Promise/.then、手写 Promise.all / **Promise.race**、**debounce**。

### Promise.all 手写（高频）

```js
function promiseAll(inputs) {
  return new Promise((resolve, reject) => {
    const list = Array.from(inputs);
    if (list.length === 0) {
      resolve([]);
      return;
    }
    const results = new Array(list.length);
    let completed = 0;
    let settled = false;

    list.forEach((item, index) => {
      Promise.resolve(item).then(
        (value) => {
          if (settled) return;
          results[index] = value;
          completed += 1;
          if (completed === list.length) {
            settled = true;
            resolve(results);
          }
        },
        (reason) => {
          if (settled) return;
          settled = true;
          reject(reason);
        },
      );
    });
  });
}
```

追问：结果按下标不是按完成顺序；空数组立刻 `[]`；`Promise.resolve` 兼容普通值；与 `allSettled` / `race` 的区别。

### Promise.race

多个 Promise **谁先 settled 听谁的**（成功或失败都算）。常用来做超时：`Promise.race([fetch(url), sleepReject(ms)])`。注意：没赢的那个仍会继续执行，真取消要 AbortController。

### debounce 防抖

连续触发时，只有停顿 `wait` ms 后才执行最后一次。实现：每次触发 `clearTimeout` 再重新 `setTimeout`。搜索框、resize 常用。对比 throttle：每隔一段时间执行一次。

### 同步 / 异步 / 宏任务 / 微任务

- **同步**：顺着调用栈当场跑完（含 `async` 里第一个 `await` 之前）。
- **异步**：先预约，栈空了再从队列取回调（`setTimeout`、`then`、`await` 续跑等）。
- **微任务**：`Promise.then` / `queueMicrotask` / **`await` 之后续跑**；每次要**清空**整队。
- **宏任务**：`setTimeout` 等；一次只跑一个，跑完先清微任务。
- 口诀：同步 → 清微任务 → 一个宏任务 → 清微任务 → …
- `setTimeout(fn, 0)` 也在微任务之后；`async` 本身不是微任务。
- 同为微任务时看**入队顺序**（先 `await` 再 `.then`，续跑往往在前）。

### Promise.then 链：按行模型（防忘）

- **单链 + `return` 普通值**：可按行记——第 1 个 `.then` ≈ 微任务第 1 行，第 2 个 ≈ 第 2 行……
- **多条链**：插着排，不能只数自己链上的「第几行」；看全局微任务队列入队顺序。
- **`return Promise.resolve(x)`**：当前拍的 log 会走，但下一环 `.then` 要**多一拍微任务**解包（仍是微任务，不是宏任务）。它和别的链上的 `.catch().then(...)` 是同一级，谁先入队谁先跑。
- 若改成直接 `return 3`，下一环通常更早入队（往往排在 catch 后 then 前面）。
- **`throw`**：跳过中间成功 then → 进 `.catch`；catch `return` 普通值后继续按行。

可运行页：JS 基础 → Promise / .then。

### async/await 并发（不串行）

`await` 只暂停当前 async 函数，不堵死整个页面；但 `for` 里一个个 `await` 会让请求**串行**，总耗时相加。

```js
// ❌ 串行
for (const id of ids) {
  await fetch('/api/' + id);
}

// ✅ 并发：先一起发出，再等
const list = await Promise.all(ids.map((id) => fetch('/api/' + id).then((r) => r.json())));
```

总时间 ≈ 最慢那个。要容错用 `allSettled`；要超时用 `race`。

---

## 8. 怎么按级别准备

- **初级**：第 1–2 节讲顺；能手写 useFetch、说清 key、受控组件。  
- **中级**：Fiber 说到可中断；transition / Suspense / memo 取舍；Context 拆分。  
- **高级**：RSC 边界、Server Action 鉴权；19.2/19.3 的 Activity、`useEffectEvent`、View Transition 各解决什么问题。

类组件生命周期、Mixin、HOC：除非维护老代码，否则不必当主线。

---

## 9. 本仓库怎么用

```bash
cd learn/react19-playground
npm install
npm run dev
```

- 浏览器左侧点演示。  
- 概念与 RSC 等：本文件 `docs/interview-notes.md`（IDE 预览或左侧「面试笔记」页）。  
- 你本地业务若是 React 18.3：看「forwardRef」演示；19 的 `ref` 作 prop 在 18 会得到 `null`。
