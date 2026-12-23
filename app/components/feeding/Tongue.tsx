"use client";

import { useEffect, useRef } from "react";

const TOTAL = 900;
/** Punten in de vorm van een tong; vaste volgorde, zodat ze gelijkmatig uitdunnen. */
function points() {
  const out: [number, number][] = [];
  for (let i = 0; out.length < TOTAL; i++) {
    // Halton-reeks: gelijkmatig verdeeld en elke keer hetzelfde
    const h = (n: number, b: number) => { let f = 1, r = 0; while (n > 0) { f /= b; r += f * (n % b); n = Math.floor(n / b); } return r; };
    const x = h(i + 1, 2) * 2 - 1;
    const y = h(i + 1, 3) * 2.7 - 1.35;
    const half = y < 0.35 ? 0.78 + 0.22 * ((y + 1.35) / 1.7) : Math.sqrt(Math.max(0, 1 - (y - 0.35) ** 2));
    if (Math.abs(x) <= half) out.push([x, y]);
  }
  return out;
}

export default function Tongue({ count, label }: { count: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const shown = useRef(TOTAL);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dots = points();
    const from = shown.current;
    const start = performance.now();
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    let frame = 0;
    const draw = (now: number) => {
      const p = time ? Math.min(1, Math.max(0, now - start) / time) : 1;
      const n = Math.round(from + (count - from) * (1 - (1 - p) ** 3));
      shown.current = n;
      ctx.clearRect(0, 0, 460, 620);
      for (let i = 0; i < TOTAL; i++) {
        ctx.fillStyle = i < n ? "#ff8f86" : "#232a3a";
        ctx.beginPath();
        ctx.arc(230 + dots[i][0] * 212, 306 + dots[i][1] * 212, i < n ? 5.4 : 3, 0, 7);
        ctx.fill();
      }
      if (p < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [count]);
  return <canvas ref={ref} width={460} height={620} role="img" aria-label={label} />;
}
