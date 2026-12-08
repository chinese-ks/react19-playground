import type { ComponentType } from "react";
import { ActionForm } from "./ActionForm";
import { ActivityDraft } from "./ActivityDraft";
import { BrowserTimeZone } from "./BrowserTimeZone";
import { ChildrenPattern } from "./ChildrenPattern";
import { ContextRerender } from "./ContextRerender";
import { CustomHookShare } from "./CustomHookShare";
import { ControlledUncontrolled } from "./ControlledUncontrolled";
import { DebouncedSearch } from "./DebouncedSearch";
import { DocumentMetadata } from "./DocumentMetadata";
import { EffectEventChat } from "./EffectEventChat";
import { ErrorBoundaryDemo } from "./ErrorBoundaryDemo";
import { ForwardRef18Style } from "./ForwardRef18Style";
import { FragmentRefInView } from "./FragmentRefInView";
import { InfiniteList } from "./InfiniteList";
import { InterviewNotes } from "./InterviewNotes";
import { KeyIndexBug } from "./KeyIndexBug";
import { MemoCallbackDemo } from "./MemoCallbackDemo";
import { MiniUseState } from "./MiniUseState";
import { OptimisticComments } from "./OptimisticComments";
import { PortalModal } from "./PortalModal";
import { RefAsProp } from "./RefAsProp";
import { RefCallbackCleanup } from "./RefCallbackCleanup";
import { SearchDeferred } from "./SearchDeferred";
import { SearchTransition } from "./SearchTransition";
import { StaleClosure } from "./StaleClosure";
import { SuspenseLazyDemo } from "./SuspenseLazyDemo";
import { UseEffectDeps } from "./UseEffectDeps";
import { UseFetchDemo } from "./UseFetchDemo";
import { UseHookDemo } from "./UseHookDemo";
import { UseLayoutEffectDemo } from "./UseLayoutEffectDemo";
import { UseReducerDemo } from "./UseReducerDemo";
import { UseRefVsState } from "./UseRefVsState";
import { UseStateBatching } from "./UseStateBatching";
import { ViewTransitionDemo } from "./ViewTransitionDemo";
import { AsyncConcurrentDemo } from "./js/AsyncConcurrentDemo";
import { DebounceDemo } from "./js/DebounceDemo";
import { EventLoopDemo } from "./js/EventLoopDemo";
import { PromiseAllDemo } from "./js/PromiseAllDemo";
import { PromiseRaceDemo } from "./js/PromiseRaceDemo";
import { PromiseThenDemo } from "./js/PromiseThenDemo";
import { RandomColorDemo } from "./js/RandomColorDemo";
import { SetTimeoutDemo } from "./js/SetTimeoutDemo";

export type DemoItem = {
  id: string;
  title: string;
  group: string;
  Component: ComponentType;
};

export const demos: DemoItem[] = [
  {
    id: "notes",
    title: "面试笔记（全文）",
    group: "笔记",
    Component: InterviewNotes,
  },

  {
    id: "event-loop",
    title: "事件循环输出题",
    group: "JS 基础",
    Component: EventLoopDemo,
  },
  {
    id: "set-timeout",
    title: "setTimeout",
    group: "JS 基础",
    Component: SetTimeoutDemo,
  },
  {
    id: "promise-then",
    title: "Promise / .then",
    group: "JS 基础",
    Component: PromiseThenDemo,
  },
  {
    id: "promise-all",
    title: "手写 Promise.all",
    group: "JS 基础",
    Component: PromiseAllDemo,
  },
  {
    id: "promise-race",
    title: "手写 Promise.race",
    group: "JS 基础",
    Component: PromiseRaceDemo,
  },
  {
    id: "debounce",
    title: "debounce 防抖",
    group: "JS 基础",
    Component: DebounceDemo,
  },
  {
    id: "async-concurrent",
    title: "async 并发请求",
    group: "JS 基础",
    Component: AsyncConcurrentDemo,
  },
  {
    id: "random-color",
    title: "手写随机颜色 rgba / #",
    group: "JS 基础",
    Component: RandomColorDemo,
  },

  {
    id: "use-state",
    title: "useState 快照/批处理",
    group: "常用 Hooks",
    Component: UseStateBatching,
  },
  {
    id: "use-effect",
    title: "useEffect 依赖与清理",
    group: "常用 Hooks",
    Component: UseEffectDeps,
  },
  {
    id: "stale-closure",
    title: "闭包陷阱",
    group: "常用 Hooks",
    Component: StaleClosure,
  },
  {
    id: "use-layout",
    title: "useLayoutEffect",
    group: "常用 Hooks",
    Component: UseLayoutEffectDemo,
  },
  {
    id: "use-ref",
    title: "useRef vs useState",
    group: "常用 Hooks",
    Component: UseRefVsState,
  },
  {
    id: "memo-callback",
    title: "memo / useCallback / useMemo",
    group: "常用 Hooks",
    Component: MemoCallbackDemo,
  },
  {
    id: "use-reducer",
    title: "useReducer",
    group: "常用 Hooks",
    Component: UseReducerDemo,
  },
  {
    id: "mini-use-state",
    title: "Hooks 调用顺序",
    group: "常用 Hooks",
    Component: MiniUseState,
  },
  {
    id: "custom-hook",
    title: "自定义 Hook vs Context/Redux",
    group: "常用 Hooks",
    Component: CustomHookShare,
  },

  {
    id: "key-index",
    title: "key=index 错位",
    group: "常用模式",
    Component: KeyIndexBug,
  },
  {
    id: "controlled",
    title: "受控 vs 非受控",
    group: "常用模式",
    Component: ControlledUncontrolled,
  },
  {
    id: "context",
    title: "Context 重渲染",
    group: "常用模式",
    Component: ContextRerender,
  },
  {
    id: "children-pattern",
    title: "children 隔渲染",
    group: "常用模式",
    Component: ChildrenPattern,
  },
  {
    id: "portal",
    title: "Portal 弹层",
    group: "常用模式",
    Component: PortalModal,
  },
  {
    id: "error-boundary",
    title: "Error Boundary",
    group: "常用模式",
    Component: ErrorBoundaryDemo,
  },
  {
    id: "suspense-lazy",
    title: "Suspense + lazy",
    group: "常用模式",
    Component: SuspenseLazyDemo,
  },
  {
    id: "forward-ref-18",
    title: "18：forwardRef",
    group: "常用模式",
    Component: ForwardRef18Style,
  },

  {
    id: "deferred",
    title: "useDeferredValue 搜索",
    group: "手写题",
    Component: SearchDeferred,
  },
  {
    id: "transition",
    title: "useTransition 搜索",
    group: "手写题",
    Component: SearchTransition,
  },
  {
    id: "use-fetch",
    title: "useFetch 竞态",
    group: "手写题",
    Component: UseFetchDemo,
  },
  {
    id: "debounce",
    title: "防抖输入",
    group: "手写题",
    Component: DebouncedSearch,
  },
  {
    id: "infinite",
    title: "无限滚动",
    group: "手写题",
    Component: InfiniteList,
  },

  {
    id: "ref-as-prop",
    title: "ref 作为普通 prop",
    group: "React 19 API",
    Component: RefAsProp,
  },
  {
    id: "ref-callback",
    title: "ref 回调清理函数",
    group: "React 19 API",
    Component: RefCallbackCleanup,
  },
  {
    id: "action-form",
    title: "useActionState / useFormStatus",
    group: "React 19 API",
    Component: ActionForm,
  },
  {
    id: "use-hook",
    title: "use() Promise / Context",
    group: "React 19 API",
    Component: UseHookDemo,
  },
  {
    id: "optimistic",
    title: "useOptimistic",
    group: "React 19 API",
    Component: OptimisticComments,
  },
  {
    id: "metadata",
    title: "title / meta 提升",
    group: "React 19 API",
    Component: DocumentMetadata,
  },
  {
    id: "effect-event",
    title: "useEffectEvent",
    group: "React 19.2+",
    Component: EffectEventChat,
  },
  {
    id: "activity",
    title: "Activity 保留草稿",
    group: "React 19.2+",
    Component: ActivityDraft,
  },
  {
    id: "view-transition",
    title: "ViewTransition",
    group: "React 19.3",
    Component: ViewTransitionDemo,
  },
  {
    id: "fragment-ref",
    title: "Fragment ref",
    group: "React 19.3",
    Component: FragmentRefInView,
  },
  {
    id: "browser",
    title: "use(browser())",
    group: "React 19.3",
    Component: BrowserTimeZone,
  },
];

export function groupDemos(items: DemoItem[]) {
  const map = new Map<string, DemoItem[]>();
  for (const item of items) {
    const list = map.get(item.group) ?? [];
    list.push(item);
    map.set(item.group, list);
  }
  return [...map.entries()];
}
