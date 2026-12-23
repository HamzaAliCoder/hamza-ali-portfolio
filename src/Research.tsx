import { useEffect, useRef, useState } from "react";
import { motionOn, useOnceVisible } from "./motion";
import { rocCurve, separation } from "./roc";

/* Paper 1 ---------------------------------------------------------------- */

const AGENTS: [name: string, key: string, value: string][] = [
  ["Intent", "intent", '"plan_wedding"'],
  ["Slots", "slots", '{ guests: 150, city: "Manchester" }'],
  ["Budget", "budget", "{ limit: 8000 }"],
  ["Retrieval", "options", '["venues", "caterers"]'],
  ["Ranking", "order", '"best fit first"'],
  ["Response", "reply", '"ready"'],
];
const spot = (i: number) => {
  const a = (i / AGENTS.length) * Math.PI * 2 - Math.PI / 2;
  return [260 + Math.cos(a) * 185, 205 + Math.sin(a) * 155];
};
const LAST = AGENTS.length * 2;

export function AgentsFigure() {
  // Even steps: the signal is at the orchestrator. Odd steps: it is at an agent.
  const [step, setStep] = useState(LAST);
  const timer = useRef(0);
  const run = () => {
    window.clearInterval(timer.current);
    let n = 0;
    setStep(0);
    timer.current = window.setInterval(() => {
      n += 1;
      setStep(n);
      if (n >= LAST) window.clearInterval(timer.current);
    }, 520);
  };
  const box = useOnceVisible<HTMLElement>(run);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const active = step % 2 ? (step - 1) / 2 : -1;
  const written = Math.floor((step + 1) / 2);
  const [px, py] = active >= 0 ? spot(active) : [260, 205];
  return (
    <figure className="fig" ref={box}>
      <p className="fig-request">“A wedding for 150 people in Manchester, under £8,000.”</p>
      <svg
        viewBox="0 0 520 410"
        className="graph"
        role="img"
        aria-label="A central orchestrator connected to six agents: intent, slots, budget, retrieval, ranking and response"
      >
        {AGENTS.map(([name], i) => {
          const [x, y] = spot(i);
          return <line key={name} x1="260" y1="205" x2={x} y2={y} className={i === active ? "edge on" : i < written ? "edge done" : "edge"} />;
        })}
        <circle className="signal" r="9" style={{ transform: `translate(${px}px, ${py}px)` }} />
        {AGENTS.map(([name], i) => {
          const [x, y] = spot(i);
          return (
            <g key={name} className={i === active ? "node on" : i < written ? "node done" : "node"}>
              <rect x={x - 58} y={y - 23} width="116" height="46" rx="4" />
              <text x={x} y={y + 5}>
                {name}
              </text>
            </g>
          );
        })}
        <g className="node hub">
          <rect x="190" y="176" width="140" height="58" rx="4" />
          <text x="260" y="210">
            Orchestrator
          </text>
        </g>
      </svg>
      <pre className="state" aria-label="Shared state">
        {"state = {\n"}
        {AGENTS.map(([name, key, value], i) => (
          <span key={name} className={i < written ? "row on" : "row"}>
            {"  "}
            <span className="typ">{key}</span>: <span className="str">{value}</span>
            {",\n"}
          </span>
        ))}
        {"}"}
      </pre>
      <figcaption>
        <button type="button" onClick={run}>
          Run again
        </button>
        <span>The request and values are an example. The agents, orchestrator and shared state are from the paper.</span>
      </figcaption>
    </figure>
  );
}

/* Paper 2 ---------------------------------------------------------------- */

const S = 220;
const at = ([x, y]: [number, number]) => `${(x * S).toFixed(1)} ${((1 - y) * S).toFixed(1)}`;
const RAW = { low: 0.998, high: 0.9995 };
const CLEAN = { low: 0.91, high: 0.94 };

// Fixed pseudo-random scores, so the server and browser draw the same dots.
let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const DOTS = Array.from({ length: 180 }, (_, i) => ({
  positive: i % 2 === 1,
  z: Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand()),
  y: 12 + rand() * 86,
}));

export function LeakageFigure() {
  const [clean, setClean] = useState(false);
  const [k, setK] = useState(0);
  const raf = useRef(0);
  const wait = useRef(0);
  const kNow = useRef(0);

  const show = (next: boolean) => {
    window.clearTimeout(wait.current);
    cancelAnimationFrame(raf.current);
    setClean(next);
    const from = kNow.current;
    const to = next ? 1 : 0;
    const begin = performance.now();
    const set = (v: number) => {
      kNow.current = v;
      setK(v);
    };
    if (!motionOn()) return set(to);
    const tick = (ms: number) => {
      const t = Math.min(1, Math.max(0, (ms - begin) / 1300));
      set(from + (to - from) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const box = useOnceVisible<HTMLElement>(() => {
    wait.current = window.setTimeout(() => show(true), 1400);
  });
  useEffect(
    () => () => {
      window.clearTimeout(wait.current);
      cancelAnimationFrame(raf.current);
    },
    [],
  );

  const mix = (a: number, b: number) => a + (b - a) * k;
  const low = rocCurve(mix(RAW.low, CLEAN.low));
  const high = rocCurve(mix(RAW.high, CLEAN.high));
  const d = mix(separation(0.999), separation(0.925));
  const X = (score: number) => 30 + ((score + 3) / 10.5) * 460;
  return (
    <figure className="fig" ref={box}>
      <div className="switch" role="group" aria-label="Features used for training">
        <button type="button" aria-pressed={!clean} onClick={() => show(false)}>
          All features
        </button>
        <button type="button" aria-pressed={clean} onClick={() => show(true)}>
          Leaking features removed
        </button>
      </div>
      <div className="roc-row">
        <svg viewBox="-26 -8 262 262" className="roc" role="img" aria-label="ROC curve for the selected features">
          <path className="grid" d={[0, 1, 2, 3, 4].map((i) => `M0 ${(i * S) / 4}H${S}M${(i * S) / 4} 0V${S}`).join("")} />
          <path className="chance" d={`M0 ${S}L${S} 0`} />
          <path className="band" d={`M${[...low, ...high.slice().reverse()].map(at).join("L")}Z`} />
          <path className="curve" d={`M${low.map(at).join("L")}`} />
          <path className="curve" d={`M${high.map(at).join("L")}`} />
          <text x={S / 2} y={S + 22}>
            False positive rate
          </text>
          <text transform={`translate(-12 ${S / 2}) rotate(-90)`}>True positive rate</text>
        </svg>
        <p className="auc" aria-live="polite">
          <strong>{clean ? "0.91–0.94" : "About 1.00"}</strong> AUC across six classifiers
        </p>
      </div>
      <svg viewBox="0 0 520 112" className="dots" aria-hidden="true">
        {DOTS.map((p, i) => (
          <circle key={i} r="3.4" cy={p.y} cx={X(p.z + (p.positive ? d : 0)).toFixed(1)} className={p.positive ? "pos" : "neg"} />
        ))}
      </svg>
      <p className="legend">
        <span className="neg">No ASD label</span>
        <span className="pos">ASD label</span>
      </p>
      <figcaption>
        {clean
          ? "Without the five features that gave the answer away, the two groups overlap. F1 is 0.75–0.86."
          : "Five of the inputs carried direct information about the label, so the two groups separate almost perfectly."}{" "}
        Curves and dots are simulated from the paper’s AUC values.
      </figcaption>
    </figure>
  );
}
