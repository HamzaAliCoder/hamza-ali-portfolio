import { useEffect, useRef } from "react";
import { loopWhileVisible, motionOn } from "./motion";
import { FILES } from "./snippets";

const SOURCE = FILES[0].code.replace(/\s+/g, "");
const FONT = '"Martian Mono Variable", Consolas, monospace';

/** Real source characters behind the headline. A slow wave and the pointer light them up. */
export function CodeField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const host = canvas.parentElement!;
    const mouse = { x: -999, y: -999 };
    const cell = 18;
    let w = 0;
    let h = 0;
    const draw = (ms: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = `11px ${FONT}`;
      const t = ms / 1000;
      const cols = Math.ceil(w / cell);
      const edge = (w - Math.min(1184, w - 40)) / 2 - 12;
      for (let y = 0; y * cell < h; y++) {
        for (let x = 0; x < cols; x++) {
          const beside = x * cell < edge || x * cell > w - edge - cell;
          const wave = Math.sin(x * 0.16 + t * 0.7) + Math.sin(y * 0.31 - t * 0.5 + x * 0.05);
          const near = Math.max(0, 1 - Math.hypot(x * cell - mouse.x, y * cell - mouse.y) / 150);
          const a = Math.max(0, wave - (beside ? 0.1 : 0.7)) * (beside ? 0.24 : 0.09) + near * 0.3;
          if (a < 0.02) continue;
          ctx.fillStyle = near > 0.05 ? `rgba(255,182,72,${a})` : `rgba(111,220,192,${a})`;
          ctx.fillText(SOURCE[(y * cols + x + (Math.floor(t * 2 + y * 7) % 40)) % SOURCE.length], x * cell, y * cell + 12);
        }
      }
    };
    const size = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(4000);
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(host);
    host.addEventListener("pointermove", move);
    const stop = loopWhileVisible(canvas, 24, draw);
    return () => {
      stop();
      ro.disconnect();
      host.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}

/** The photo is first drawn in source code, then scanned into the real picture. */
export function Portrait() {
  const img = useRef<HTMLImageElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const photo = img.current!;
    const ctx = canvas.getContext("2d")!;
    const W = 880;
    const H = 1100;
    const cols = 88;
    const rows = 100;
    let stop = () => {};
    let cancelled = false;
    let lens: [number, number] | null = null;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      lens = [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    };
    const leave = () => (lens = null);

    const start = async () => {
      await Promise.all([photo.decode(), document.fonts.load(`800 13px ${FONT}`)]).catch(() => {});
      if (cancelled || !photo.naturalWidth) return;
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const s = small.getContext("2d", { willReadFrequently: true })!;
      s.drawImage(photo, 0, 0, cols, rows);
      const px = s.getImageData(0, 0, cols, rows).data;
      const glyphs = document.createElement("canvas");
      glyphs.width = W;
      glyphs.height = H;
      const g = glyphs.getContext("2d")!;
      g.fillStyle = "#0c0f12";
      g.fillRect(0, 0, W, H);
      g.font = `800 13px ${FONT}`;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const lum = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
          const v = Math.min(1, 0.06 + Math.pow(lum, 1.7) * 2.6);
          g.fillStyle = `rgb(${255 * v},${190 * v},${96 * v})`;
          g.fillText(SOURCE[(y * cols + x) % SOURCE.length], x * 10, y * 11 + 10);
        }

      let begin = 0;
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerleave", leave);
      const paint = (ms: number) => {
        begin ||= ms;
        const t = (ms - begin) / 1000;
        ctx.clearRect(0, 0, W, H);
        const edge = Math.max(0, t - 1.1) * 620;
        const line = (y: number) => {
          ctx.fillStyle = "rgba(255,182,72,.9)";
          ctx.fillRect(0, y - 2, W, 3);
        };
        if (edge < H) {
          ctx.drawImage(glyphs, 0, edge, W, H - edge, 0, edge, W, H - edge);
          if (edge) line(edge);
        } else {
          // Afterwards one band of code passes over the photo every nine seconds.
          const y = ((t - 3) % 9) * 420 - 200;
          if (y > -200 && y < H) {
            const top = Math.max(0, y);
            const height = Math.min(H, y + 170) - top;
            if (height > 0) ctx.drawImage(glyphs, 0, top, W, height, 0, top, W, height);
            line(y + 170);
          }
        }
        if (lens) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(lens[0], lens[1], 150, 0, 7);
          ctx.clip();
          ctx.drawImage(glyphs, 0, 0);
          ctx.restore();
          ctx.strokeStyle = "#ffb648";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      };
      if (motionOn()) paint(performance.now());
      stop = loopWhileVisible(canvas, 40, paint);
    };
    start();
    return () => {
      cancelled = true;
      stop();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <div className="portrait">
      <img ref={img} src="/hamza-ali.webp" width="880" height="1100" alt="Hamza Ali" fetchPriority="high" />
      <canvas ref={ref} width="880" height="1100" aria-hidden="true" />
    </div>
  );
}
