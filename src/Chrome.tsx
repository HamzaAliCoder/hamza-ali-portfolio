import { useEffect, useRef, useState } from "react";
import { motionOn, toggleMotion, useMotion } from "./motion";

/** Heading that decodes from code characters the first time it is seen. */
export function Heading({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!motionOn()) return;
      let n = 0;
      timer = window.setInterval(() => {
        n += 0.5;
        el.textContent = [...children].map((c, i) => (i < n ? c : "{}[]()<>=;/*"[Math.floor(Math.random() * 12)])).join("");
        if (n >= children.length) window.clearInterval(timer);
      }, 40);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [children]);
  return (
    <h2 aria-label={children}>
      <span ref={ref} aria-hidden="true">
        {children}
      </span>
    </h2>
  );
}

export function StatusBar() {
  const motion = useMotion();
  const [where, setWhere] = useState("home");
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setPct(max > 0 ? Math.round((scrollY / max) * 100) : 0);
      const seen = sections.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.4);
      setWhere(seen.at(-1)?.id ?? "home");
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);
  return (
    <div className="status">
      <span className="status-where">~/{where}</span>
      <button type="button" aria-pressed={motion} onClick={toggleMotion}>
        Animation {motion ? "on" : "off"}
      </button>
      <span className="status-pct" aria-hidden="true">
        {pct}%
      </span>
    </div>
  );
}
