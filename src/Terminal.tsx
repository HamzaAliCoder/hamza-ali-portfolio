import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { EMAIL, LINKS, SKILLS } from "./content";
import { useOnceVisible } from "./motion";

type Entry = { cmd: string; out: string[] };

const go = (id: string) => () => document.getElementById(id)?.scrollIntoView();
const COMMANDS: Record<string, { out: string[]; run?: () => void }> = {
  whoami: {
    out: ["Hamza Ali", "Software engineer and AI researcher, Manchester, UK"],
  },
  work: {
    out: [
      "muslims-help-muslims   live, 1,000+ registered users",
      "verileak               open source, on PyPI",
      "lettings-ai            in development",
    ],
  },
  papers: {
    out: [
      "2026  Springer  A Conversational Multi-agent Architecture for Constraint-Aware Event Planning",
      "2026  Springer  REX-ASD: A Robust and Explainable Evaluation Protocol for Autism Spectrum Disorder Screening",
    ],
  },
  skills: { out: SKILLS.map(([k, v]) => `${k}: ${v}`) },
  experience: { out: ["Opening experience"], run: go("experience") },
  contact: { out: [EMAIL, LINKS.linkedin, LINKS.github] },
  cv: { out: ["Opening Hamza_Ali_CV.pdf"], run: () => window.open("/Hamza_Ali_CV.pdf", "_blank", "noopener") },
};
const HELP = ["Commands: " + Object.keys(COMMANDS).join(", ") + ", help, clear"];
const BOOT: Entry[] = ["whoami", "work"].map((cmd) => ({ cmd, out: COMMANDS[cmd].out }));

export function Terminal() {
  const [log, setLog] = useState<Entry[]>(BOOT);
  const [typing, setTyping] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const timer = useRef(0);
  const screen = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  // Replays the first two commands as if they were being typed.
  const box = useOnceVisible<HTMLDivElement>(() => {
    if (touched.current) return;
    let e = 0;
    let c = 0;
    setLog([]);
    setTyping("");
    const step = () => {
      const { cmd } = BOOT[e];
      c += 1;
      if (c <= cmd.length) {
        setTyping(cmd.slice(0, c));
        timer.current = window.setTimeout(step, 75);
      } else {
        e += 1;
        c = 0;
        setLog(BOOT.slice(0, e));
        setTyping(e < BOOT.length ? "" : null);
        if (e < BOOT.length) timer.current = window.setTimeout(step, 650);
      }
    };
    timer.current = window.setTimeout(step, 400);
  }, 0.3);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [log]);

  const exec = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    touched.current = true;
    window.clearTimeout(timer.current);
    setValue("");
    setTyping(null);
    if (cmd === "clear") return setLog([]);
    const known = Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd] : undefined;
    const out = known?.out ?? (cmd === "help" ? HELP : [`${cmd}: command not found`, ...HELP]);
    setLog((l) => [...(typing === null ? l : BOOT), { cmd, out }].slice(-12));
    known?.run?.();
  };

  return (
    <div className="window terminal" ref={box}>
      <div className="window-bar">hamza@portfolio: ~</div>
      <div className="screen" ref={screen} role="log" aria-label="Terminal output" tabIndex={0}>
        {log.map((e, i) => (
          <div key={i}>
            <p className="cmd">{e.cmd}</p>
            {e.out.map((o) => (
              <p key={o}>{o}</p>
            ))}
          </div>
        ))}
        {typing !== null && <p className="cmd typing">{typing}</p>}
      </div>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          exec(value);
        }}
      >
        <label htmlFor="cmd">Type a command</label>
        <input
          id="cmd"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="help"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </form>
      <div className="chips">
        {["papers", "skills", "experience", "contact", "cv"].map((c) => (
          <button key={c} type="button" onClick={() => exec(c)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
