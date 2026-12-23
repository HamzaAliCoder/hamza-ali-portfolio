import { useCallback, useEffect, useRef, useState } from "react";

const AGENTS: [string, string][] = [
  ["Intent", "Plan a wedding"],
  ["Slot extraction", "150 guests, Manchester, £8,000"],
  ["Budget check", "Limit of £8,000 applied"],
  ["Retrieval", "Matching venues and caterers"],
  ["Ranking", "Options ordered by fit"],
  ["Response", "Reply written for the user"],
];

/** Paper 1: six agents take turns writing to one shared state. */
export function AgentsFigure() {
  const [done, setDone] = useState(AGENTS.length);
  const timer = useRef<number | undefined>(undefined);
  const box = useRef<HTMLElement>(null);

  const run = useCallback(() => {
    window.clearInterval(timer.current);
    let n = 0;
    setDone(0);
    timer.current = window.setInterval(() => {
      n += 1;
      setDone(n);
      if (n >= AGENTS.length) window.clearInterval(timer.current);
    }, 650);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer.current);
    };
  }, [run]);

  return (
    <figure className="fig" ref={box}>
      <p className="fig-request">“A wedding for 150 people in Manchester, under £8,000.”</p>
      <div className="fig-cols" aria-hidden="true">
        <span>Agent</span>
        <span>Shared state</span>
      </div>
      <ol className="agents">
        {AGENTS.map(([name, wrote], i) => (
          <li key={name} className={i < done ? "on" : i === done ? "now" : ""}>
            <span className="agent">{name}</span>
            <span className="wrote">{wrote}</span>
          </li>
        ))}
      </ol>
      <figcaption>
        <button type="button" onClick={run}>
          Run it again
        </button>
        <span>The request is an example. The six agents and the shared state are from the paper.</span>
      </figcaption>
    </figure>
  );
}

/** Paper 2: what happens to AUC when leaking features are removed. */
export function LeakageFigure() {
  const [clean, setClean] = useState(false);
  return (
    <figure className="fig">
      <div className="switch" role="group" aria-label="Features used for training">
        <button type="button" aria-pressed={!clean} onClick={() => setClean(false)}>
          All features
        </button>
        <button type="button" aria-pressed={clean} onClick={() => setClean(true)}>
          Leaking features removed
        </button>
      </div>
      <p className="auc" aria-live="polite">
        <strong>{clean ? "0.91–0.94" : "About 1.00"}</strong> AUC across six classifiers
      </p>
      <div className={clean ? "scale clean" : "scale"} aria-hidden="true">
        <div className="track">
          <i />
        </div>
        <div className="ticks">
          <span>0.5, guessing</span>
          <span>1.0, perfect</span>
        </div>
      </div>
      <figcaption>
        {clean
          ? "Without the five features that gave the answer away, the models are good but not perfect. F1 is 0.75–0.86."
          : "Near-perfect, because five of the inputs carried direct information about the label."}
      </figcaption>
    </figure>
  );
}

/** VeriLeak: a name that looks redacted is still in an earlier revision. */
export function RedactionFigure() {
  const [open, setOpen] = useState(false);
  return (
    <figure className="fig">
      <div className="paper">
        <p>
          Name: <span className={open ? "bar open" : "bar"}>{open ? "Zara Testperson" : <span className="sr">redacted</span>}</span>
        </p>
        <p>Appointment: 14 March, 10:30</p>
        <p className="layer">{open ? "Earlier revision, still stored in the PDF" : "The page as a reader sees it"}</p>
      </div>
      <pre className="report" aria-live="polite">
        {open
          ? "redacted.pdf [pdf] LEAK_DETECTED\nrev0/page1 expected:file1:1"
          : "$ verileak verify redacted.pdf \\\n    --expected-file expected.txt"}
      </pre>
      <figcaption>
        <button type="button" onClick={() => setOpen(!open)}>
          {open ? "Show the page again" : "Check the file"}
        </button>
        <span>Made-up name. The report says where the leak is and never prints the value.</span>
      </figcaption>
    </figure>
  );
}
