import { useEffect, useRef, useSyncExternalStore } from "react";

// One switch for every animation on the page. Starts from the system setting.
let on = true;
const listeners = new Set<() => void>();
const apply = (next: boolean) => {
  on = next;
  document.documentElement.dataset.motion = on ? "on" : "off";
  listeners.forEach((l) => l());
};
export const motionOn = () => on;
export const toggleMotion = () => apply(!on);
export function startMotion() {
  apply(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}
export const useMotion = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => on,
    () => true,
  );

/** Calls back once, the first time the element is properly on screen. */
export function useOnceVisible<T extends Element>(callback: () => void, threshold = 0.45) {
  const ref = useRef<T>(null);
  const cb = useRef(callback);
  useEffect(() => {
    cb.current = callback;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (motionOn()) cb.current();
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

/** requestAnimationFrame loop that only runs while the element is visible and motion is on. */
export function loopWhileVisible(el: Element, fps: number, frame: (ms: number) => void) {
  let raf = 0;
  let last = 0;
  let visible = false;
  const tick = (ms: number) => {
    raf = requestAnimationFrame(tick);
    if (ms - last < 1000 / fps) return;
    last = ms;
    frame(ms);
  };
  const update = () => {
    cancelAnimationFrame(raf);
    if (visible && on) raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    update();
  });
  io.observe(el);
  listeners.add(update);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    listeners.delete(update);
  };
}
