import { useEffect, useRef, useState } from "react";
import { useOnceVisible } from "./motion";
import { FILES, highlight } from "./snippets";

const LINES = FILES.map((f) => highlight(f.code));
const line = (text: string) => FILES[0].code.split("\n").findIndex((l) => l.includes(text));
const AT = { fail: line("node = fail[node]"), step: line("node = goto[node].get"), hit: line("yield end") };

const TEXT = "Appointment for Zara Testperson, 14 March";
const PATTERN = "Zara Testperson";
// One pattern, so the automaton is a chain and a miss always falls back to the start.
const TRACE = (() => {
  let node = 0;
  return [...TEXT].map((ch) => {
    const missed = node > 0 && ch !== PATTERN[node];
    if (missed || node === PATTERN.length) node = 0;
    node = ch === PATTERN[node] ? node + 1 : 0;
    return { node, at: node === PATTERN.length ? AT.hit : missed ? AT.fail : AT.step };
  });
})();
const END = TRACE.findIndex((t) => t.node === PATTERN.length);
const START = END - PATTERN.length + 1;

export function Editor() {
  const [tab, setTab] = useState(0);
  const [pos, setPos] = useState(TEXT.length);
  const timer = useRef(0);
  const run = () => {
    window.clearInterval(timer.current);
    let i = 0;
    setPos(0);
    timer.current = window.setInterval(() => {
      i += 1;
      setPos(i);
      if (i >= TEXT.length) window.clearInterval(timer.current);
    }, 110);
  };
  const box = useOnceVisible<HTMLDivElement>(run, 0.4);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const file = FILES[tab];
  const running = tab === 0 && pos < TEXT.length;
  const active = running ? TRACE[pos].at : -1;
  const found = pos > END;
  return (
    <div className="window editor" ref={box}>
      <div className="window-bar tabs" role="group" aria-label="Open file">
        {FILES.map((f, i) => (
          <button key={f.name} type="button" aria-pressed={i === tab} onClick={() => setTab(i)}>
            {f.name}
          </button>
        ))}
      </div>
      <pre key={file.name} tabIndex={0} aria-label={file.name}>
        <code>
          {LINES[tab].map((tokens, i) => (
            <span key={i} className={i === active ? "ln active" : "ln"} style={{ animationDelay: `${i * 28}ms` }}>
              {tokens.map(([kind, text], j) => (
                <span key={j} className={kind || undefined}>
                  {text}
                </span>
              ))}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
      {tab === 0 && (
        <div className="trace">
          <p className="tape" aria-label={TEXT}>
            {[...TEXT].map((ch, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={found && i >= START && i <= END ? "hit" : i === pos ? "at" : i < pos ? "seen" : ""}
              >
                {ch}
              </span>
            ))}
          </p>
          <p className="trace-state">
            <span>
              state {running ? TRACE[pos].node : found ? PATTERN.length : 0} of {PATTERN.length}
            </span>
            <span className={found ? "leak" : ""}>
              {found ? `LEAK_DETECTED, characters ${START} to ${END + 1}` : "scanning"}
            </span>
          </p>
          <button type="button" onClick={run}>
            Run again
          </button>
        </div>
      )}
      <p className="editor-note">
        {file.note}{" "}
        <a href={file.url} target="_blank" rel="noopener noreferrer">
          Full file on GitHub
        </a>
      </p>
    </div>
  );
}
