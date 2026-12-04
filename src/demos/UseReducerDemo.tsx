import { useReducer } from 'react';

type State = { count: number; step: number };
type Action =
  | { type: 'inc' }
  | { type: 'dec' }
  | { type: 'setStep'; step: number }
  | { type: 'reset' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'inc':
      return { ...state, count: state.count + state.step };
    case 'dec':
      return { ...state, count: state.count - state.step };
    case 'setStep':
      return { ...state, step: action.step };
    case 'reset':
      return { count: 0, step: 1 };
    default:
      return state;
  }
}

export function UseReducerDemo() {
  const [state, dispatch] = useReducer(reducer, { count: 0, step: 1 });

  return (
    <section className="panel">
      <h2>useReducer：多字段互相约束</h2>
      <p className="lead">
        下一步状态取决于 action 类型时，用 reducer 比一堆 useState 更清晰。dispatch 引用稳定。
      </p>
      <div className="stack">
        <p className="card">
          count={state.count} / step={state.step}
        </p>
        <div className="row">
          <button type="button" onClick={() => dispatch({ type: 'dec' })}>
            -{state.step}
          </button>
          <button type="button" className="primary" onClick={() => dispatch({ type: 'inc' })}>
            +{state.step}
          </button>
          <button type="button" onClick={() => dispatch({ type: 'setStep', step: 5 })}>
            step=5
          </button>
          <button type="button" onClick={() => dispatch({ type: 'setStep', step: 1 })}>
            step=1
          </button>
          <button type="button" onClick={() => dispatch({ type: 'reset' })}>
            reset
          </button>
        </div>
      </div>
    </section>
  );
}
