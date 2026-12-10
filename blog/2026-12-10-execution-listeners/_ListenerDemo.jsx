/**
 * The animated "Ship order" demo of the execution listeners post.
 *
 * One token passes the stations of the service task Ship order: the input
 * mappings, two start listeners, the task's own job, the output mappings and
 * two end listeners. The diagram, the Jobs table and the variable boxes follow
 * it step by step, and a toggle makes the end listener notify-customer fail.
 *
 * Without JavaScript, and in feeds, the figure shows one still: both start
 * listeners and the task's own job are done, and notify-customer waits.
 */
import React, {useCallback, useEffect, useId, useLayoutEffect, useReducer, useRef} from 'react';
import styles from './_ListenerDemo.module.css';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const cx = (...names) => names.filter(Boolean).join(' ');

// The stations of the track, in the order the token passes them.
const STATIONS = [
  {id: 'in', kind: 'map', name: 'Input mappings'},
  {id: 'reserve-stock', kind: 'listener', name: 'reserve-stock', label: 'Start listener'},
  {id: 'check-credit', kind: 'listener', name: 'check-credit', label: 'Start listener'},
  {id: 'ship-order', kind: 'own', name: 'ship-order', label: "The task's own job"},
  {id: 'out', kind: 'map', name: 'Output mappings'},
  {id: 'notify-customer', kind: 'listener', name: 'notify-customer', label: 'End listener'},
  {id: 'archive-order', kind: 'listener', name: 'archive-order', label: 'End listener'},
];
const LEFT = STATIONS.length; // the token has left the element

// The rows of the Jobs table, newest first. A job appears at the station index
// `at`; the job of the start event was completed before the token arrived.
const JOBS = [
  {type: 'prepare-confirmation', element: 'Confirm delivery', chip: 'Start listener', retries: 1, at: LEFT},
  {type: 'archive-order', element: 'Ship order', chip: 'End listener', retries: 1, at: 6},
  {type: 'notify-customer', element: 'Ship order', chip: 'End listener', retries: 2, at: 5},
  {type: 'ship-order', element: 'Ship order', retries: 1, at: 3},
  {type: 'check-credit', element: 'Ship order', chip: 'Start listener', retries: 1, at: 2},
  {type: 'reserve-stock', element: 'Ship order', chip: 'Start listener', retries: 1, at: 1},
  {type: 'order-started', element: 'Order received', chip: 'End listener', retries: 3},
];

const LOCAL_VARS = [
  {name: 'reserved', value: 'reserved = "r-17"', from: 'from reserve-stock', at: 2},
  {name: 'creditOk', value: 'creditOk = true', from: 'from check-credit', at: 3},
];
const INSTANCE_VARS = [
  {name: 'orderId', value: 'orderId = "A-1042"'},
  {name: 'stockReserved', value: 'stockReserved = "r-17"', from: 'by the output mapping', at: 4},
  {name: 'notified', value: 'notified = true', from: 'from notify-customer, no mapping', at: 6},
  {name: 'archived', value: 'archived = true', from: 'from archive-order, no mapping', at: 7},
];

const BASE = [
  {i: 0, cap: <>A token enters <b>Ship order</b>. The input mappings are evaluated first.</>},
  {i: 1, cap: <>First start listener: the engine creates the job <code>reserve-stock</code>, and the token waits for a worker.</>},
  {i: 2, cap: <>A worker completed <code>reserve-stock</code> with <code>reserved</code>. The variable stays local to the element. Next start listener: <code>check-credit</code>.</>},
  {i: 3, cap: <>Both start listeners are done. Only now is the task’s own job, <code>ship-order</code>, created.</>},
  {i: 4, cap: <>The task’s job is completed and the output mappings are applied: <code>=reserved</code> becomes <code>stockReserved</code> in the instance.</>},
  {i: 5, cap: <>The end listeners run after the mappings. <code>notify-customer</code> waits for its worker.</>},
  {i: 6, cap: <><code>notify-customer</code> wrote <code>notified</code> straight to the instance, without a mapping. Last listener: <code>archive-order</code>.</>},
  {i: 7, cap: <>Every listener is done. The token leaves Ship order for <b>Confirm delivery</b>, which has a start listener of its own.</>},
];
const FAIL = [
  {i: 5, fail: 'incident', cap: <>The worker fails <code>notify-customer</code> twice. Its retries are spent, so an incident stands on Ship order.</>},
  {i: 5, fail: 'resolved', cap: <>The incident is resolved and the same job is handed out again. <code>reserve-stock</code>, <code>check-credit</code> and <code>ship-order</code> do not run a second time.</>},
];
// The still shown before the demo starts.
const STILL = {i: 5, cap: <>Both start listeners and the task's own job are done. The end listener <code>notify-customer</code> waits for its worker.</>};

const stepsFor = (fail) => (fail ? [...BASE.slice(0, 6), ...FAIL, ...BASE.slice(6)] : BASE);

// From this width the stage shows two columns; see the container query in the CSS.
const TWO_COLUMNS_MIN = 797;

function reducer(state, action) {
  const last = stepsFor(state.fail).length - 1;
  switch (action.type) {
    case 'ready':
      return {...state, ready: true, idx: 0, playing: false, animate: false};
    case 'play':
      return {...state, idx: state.idx >= last ? 0 : state.idx, playing: true, animate: true};
    case 'pause':
      return {...state, playing: false, animate: true};
    case 'tick': {
      if (state.idx >= last) return {...state, playing: false, animate: true};
      const idx = state.idx + 1;
      return {...state, idx, playing: idx < last, animate: true};
    }
    case 'go':
      return {...state, idx: Math.max(0, Math.min(last, state.idx + action.by)), playing: false, animate: true};
    case 'restart':
      return {...state, idx: 0, playing: true, animate: true};
    case 'fail':
      // Both versions of the steps reach notify-customer at index 5.
      return {...state, fail: action.fail, idx: 5, playing: !action.reduced, animate: !action.reduced};
    default:
      return state;
  }
}

function stationState(k, i, failed) {
  if (k < i) return 'done';
  if (k === i) return failed ? 'failed' : 'active';
  return 'pending';
}

function stationText(station, state) {
  if (station.kind === 'map') {
    const first = station.id === 'in';
    if (state === 'done') return first ? 'evaluated' : 'applied';
    if (state === 'active') return first ? 'evaluating' : 'applying';
    return '';
  }
  if (state === 'done') return 'completed';
  if (state === 'active') return 'waiting for a worker';
  if (state === 'failed') return 'failed, incident raised';
  return '';
}

function jobView(job, i, failed) {
  if (job.at === undefined) return {shown: true, state: 'completed'};
  const k = job.at;
  const state = k < i ? 'completed' : failed && k === i ? 'failed' : 'active';
  return {shown: k <= i, state};
}

export default function ListenerDemo() {
  const [state, dispatch] = useReducer(reducer, {ready: false, fail: false, idx: 0, playing: false, animate: false});
  const steps = stepsFor(state.fail);
  const last = steps.length - 1;
  const step = state.ready ? steps[state.idx] : STILL;
  const {i} = step;
  const failed = step.fail === 'incident';
  const inside = i < LEFT;

  const rootRef = useRef(null);
  const figureRef = useRef(null);
  const tokenRef = useRef(null);
  const jobsCardRef = useRef(null);
  const stationRefs = useRef([]);
  const reducedRef = useRef(false);
  const iRef = useRef(i);
  const failId = useId();

  const placeToken = useCallback((at, animate) => {
    const token = tokenRef.current;
    const stations = stationRefs.current;
    if (!token || stations.length < LEFT) return;
    const lastStation = stations[LEFT - 1];
    const station = stations[Math.min(at, LEFT - 1)];
    let y = station.offsetTop + station.offsetHeight / 2 - 9;
    if (at >= LEFT) y = lastStation.offsetTop + lastStation.offsetHeight - 4;
    token.classList.toggle(styles.noAnim, !animate);
    token.style.transform = `translateY(${y}px)`;
    token.classList.toggle(styles.isGone, at >= LEFT);
  }, []);

  // Reserve the height of the full Jobs table, so that rows which appear do not move the page.
  const reserve = useCallback(() => {
    const card = jobsCardRef.current;
    const root = rootRef.current;
    if (!card || !root) return;
    card.style.minHeight = '';
    if (root.clientWidth < TWO_COLUMNS_MIN) return;
    const hiddenRows = [];
    card.querySelectorAll('tbody tr').forEach((row) => {
      if (row.hidden) {
        hiddenRows.push(row);
        row.hidden = false;
      }
    });
    const height = card.offsetHeight;
    hiddenRows.forEach((row) => {
      row.hidden = true;
    });
    card.style.minHeight = `${height}px`;
  }, []);

  useIsomorphicLayoutEffect(() => {
    iRef.current = i;
  });

  // Start: show the controls and go to the first step.
  useIsomorphicLayoutEffect(() => {
    reducedRef.current = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    dispatch({type: 'ready'});
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!state.ready) return undefined;
    reserve();
    const onResize = () => {
      reserve();
      placeToken(iRef.current, false);
    };
    window.addEventListener('resize', onResize);
    let alive = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (alive) onResize();
      });
    }
    return () => {
      alive = false;
      window.removeEventListener('resize', onResize);
    };
  }, [state.ready, reserve, placeToken]);

  // Move the token whenever the step changes.
  useIsomorphicLayoutEffect(() => {
    if (!state.ready) return;
    const token = tokenRef.current;
    token.hidden = false;
    token.classList.toggle(styles.isFailed, failed);
    placeToken(i, state.animate);
  }, [state.ready, state.idx, state.fail, state.animate, i, failed, placeToken]);

  // Play on its own once the figure is in view.
  useEffect(() => {
    if (!state.ready || reducedRef.current) return undefined;
    let started = false;
    let timer;
    let observer;
    const start = () => {
      if (started) return;
      started = true;
      timer = setTimeout(() => dispatch({type: 'play'}), 700);
    };
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          start();
          observer.disconnect();
        }
      }, {threshold: 0.3});
      observer.observe(figureRef.current);
    } else {
      start();
    }
    return () => {
      clearTimeout(timer);
      if (observer) observer.disconnect();
    };
  }, [state.ready]);

  useEffect(() => {
    if (!state.playing) return undefined;
    const timer = setTimeout(() => dispatch({type: 'tick'}), stepsFor(state.fail)[state.idx].fail ? 4200 : 3000);
    return () => clearTimeout(timer);
  }, [state.playing, state.idx, state.fail]);

  return (
    <div className={styles.root} ref={rootRef}>
      <figure className={styles.stage} ref={figureRef}>
        <div className={styles.stageGrid}>
          <div className={styles.stageLeft}>
            <p className={styles.plabel}>Process diagram <span>as the instance page shows it</span></p>
            <svg className={styles.strip} viewBox="0 0 480 100" role="img" aria-label="Demo process: Order received, then the service task Ship order, then the user task Confirm delivery, then Order delivered. Ship order is the active element.">
              <line className={cx(styles.dFlow, styles.isDone)} x1="67" y1="42" x2="105" y2="42" />
              <polygon className={cx(styles.dHead, styles.isDone)} points="112,42 103,37.5 103,46.5" />
              <line className={cx(styles.dFlow, !inside && styles.isDone)} x1="216" y1="42" x2="257" y2="42" />
              <polygon className={cx(styles.dHead, !inside && styles.isDone)} points="264,42 255,37.5 255,46.5" />
              <line className={styles.dFlow} x1="368" y1="42" x2="405" y2="42" />
              <polygon className={styles.dHead} points="412,42 403,37.5 403,46.5" />
              <circle className={cx(styles.dShape, styles.isDone)} cx="50" cy="42" r="17" />
              <text className={styles.dLabel} x="50" y="80">Order received</text>
              <rect className={cx(styles.dShape, inside ? styles.isActive : styles.isDone)} x="112" y="10" width="104" height="64" rx="10" />
              <text className={styles.dLabel} x="164" y="46">Ship order</text>
              <rect className={cx(styles.dShape, !inside && styles.isActive)} x="264" y="10" width="104" height="64" rx="10" />
              <text className={styles.dLabel} x="316" y="39">Confirm</text>
              <text className={styles.dLabel} x="316" y="54">delivery</text>
              <circle className={cx(styles.dShape, styles.dEnd)} cx="430" cy="42" r="16" />
              <text className={styles.dLabel} x="430" y="80">Order delivered</text>
              <g className={styles.dBadge} hidden={!inside}><circle cx="212" cy="72" r="10" /><text x="212" y="76">1</text></g>
              <g className={cx(styles.dBadge, styles.isIncident)} hidden={!failed}><circle cx="212" cy="12" r="10" /><text x="212" y="16">1</text></g>
              <g className={styles.dBadge} hidden={inside}><circle cx="364" cy="72" r="10" /><text x="364" y="76">1</text></g>
            </svg>

            <div className={styles.inside}>
              <p className={styles.plabel}>Inside Ship order <span>one token, one job at a time</span></p>
              <div className={styles.trackWrap}>
                <ol className={styles.track}>
                  {STATIONS.map((station, k) => {
                    const stState = stationState(k, i, failed);
                    return (
                      <li
                        key={station.id}
                        ref={(el) => {
                          stationRefs.current[k] = el;
                        }}
                        className={styles.st}
                        data-kind={station.kind}
                        data-state={stState}>
                        <span className={styles.node} />
                        <span className={styles.stMain}>
                          <span className={styles.stName}>{station.name}</span>
                          {station.label && <span className={styles.stKind}>{station.label}</span>}
                        </span>
                        <span className={styles.stState}>{stationText(station, stState)}</span>
                      </li>
                    );
                  })}
                </ol>
                <span className={styles.token} ref={tokenRef} aria-hidden="true" hidden />
              </div>
            </div>
          </div>

          <div className={styles.stageRight}>
            <div>
              <p className={styles.plabel}>Jobs tab <span>the wording of the UI, fewer columns</span></p>
              <div className={styles.jobsCard} ref={jobsCardRef}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Element ID</th>
                      <th scope="col">Job type</th>
                      <th scope="col">State</th>
                      <th scope="col">Retries</th>
                    </tr>
                  </thead>
                  <tbody>
                    {JOBS.map((job) => {
                      const view = jobView(job, i, failed);
                      return (
                        <tr
                          key={job.type}
                          className={state.ready && job.at !== undefined ? styles.enter : undefined}
                          data-s={view.state}
                          hidden={!view.shown}>
                          <td>
                            <span className={styles.el}>
                              <span className={styles.elName}>{job.element}</span>
                              {job.chip && <span className={styles.lchip}>{job.chip}</span>}
                            </span>
                          </td>
                          <td><span className={styles.jtype}>{job.type}</span></td>
                          <td><span className={styles.jstate}>{view.state.charAt(0).toUpperCase() + view.state.slice(1)}</span></td>
                          <td className={styles.jret}>{view.state === 'failed' ? <>0<small>2 failed</small></> : job.retries}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.vars}>
              <div className={styles.scope}>
                <p className={styles.plabel}>Local to Ship order</p>
                <ul>
                  <li className={styles.empty} hidden={i >= 2}>Nothing yet.</li>
                  {LOCAL_VARS.map((v) => (
                    <li key={v.name} className={cx(styles.var, state.ready && styles.enter)} hidden={i < v.at}>
                      {v.value}
                      <small>{v.from}</small>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={styles.scope}>
                <p className={styles.plabel}>Process instance</p>
                <ul>
                  {INSTANCE_VARS.map((v) => (
                    <li
                      key={v.name}
                      className={cx(styles.var, state.ready && v.at !== undefined && styles.enter)}
                      hidden={v.at !== undefined && i < v.at}>
                      {v.value}
                      {v.from && <small>{v.from}</small>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.stageBar}>
          <p className={styles.cap} aria-live="polite">{step.cap}</p>
          <div className={styles.progress} aria-hidden="true" hidden={!state.ready}>
            {steps.map((s, k) => (
              <i key={k} className={cx(s.fail === 'incident' && styles.bad, state.ready && k <= state.idx && styles.on)} />
            ))}
          </div>
          <div className={styles.controls} hidden={!state.ready}>
            <button
              className={cx(styles.btn, styles.primary)}
              type="button"
              onClick={() => dispatch({type: state.playing ? 'pause' : 'play'})}>
              {state.playing ? 'Pause' : state.idx === last ? 'Replay' : 'Play'}
            </button>
            <button className={styles.btn} type="button" disabled={state.idx === 0} onClick={() => dispatch({type: 'go', by: -1})}>
              Back
            </button>
            <button className={styles.btn} type="button" disabled={state.idx === last} onClick={() => dispatch({type: 'go', by: 1})}>
              Next
            </button>
            <button className={styles.btn} type="button" onClick={() => dispatch({type: 'restart'})}>
              Restart
            </button>
            <label className={styles.failsw} htmlFor={failId}>
              <input
                type="checkbox"
                id={failId}
                checked={state.fail}
                onChange={(e) => dispatch({type: 'fail', fail: e.target.checked, reduced: reducedRef.current})}
              />{' '}
              Make <code>notify-customer</code> fail
            </label>
            <span className={styles.count}>{state.ready ? `${state.idx + 1} / ${steps.length}` : ''}</span>
          </div>
        </div>
      </figure>
      <p className={styles.fignote}>
        The service task Ship order of the demo process, with two start listeners and two end listeners. The track and the variable boxes illustrate what the engine does. The Jobs table uses the wording of the real UI, with fewer columns.
      </p>
    </div>
  );
}
