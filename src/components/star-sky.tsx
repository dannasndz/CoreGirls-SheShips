"use client";

import { useEffect, useRef } from "react";
import { starPath } from "@/components/ds";

interface Star { x: number; y: number; r: number; phase: number; glow: number }

const REACH = 170; // qué tan lejos del cursor se encienden las estrellas
const LINK = 170; // distancia máxima entre dos estrellas unidas

/** Reparte estrellas al azar sin encimarlas y une cada una con sus dos vecinas más cercanas. */
function buildSky(w: number, h: number) {
  const stars: Star[] = [];
  const total = Math.min(Math.round((w * h) / 15000), 85);
  for (let tries = 0; stars.length < total && tries < total * 20; tries++) {
    const x = Math.random() * w, y = Math.random() * h;
    if (stars.some((s) => Math.hypot(s.x - x, s.y - y) < 48)) continue;
    stars.push({ x, y, r: 1.2 + Math.random() ** 2 * 2.6, phase: Math.random() * 6.28, glow: 0 });
  }
  const links = new Set<string>();
  stars.forEach((a, i) => {
    stars
      .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
      .filter(({ j, d }) => j !== i && d < LINK)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2)
      .forEach(({ j }) => links.add(i < j ? `${i}-${j}` : `${j}-${i}`));
  });
  return { stars, links: [...links].map((l) => l.split("-").map(Number)) };
}

/** Cielo que forma constelaciones alrededor del cursor; sin cursor, la luz lo recorre sola. */
export function StarSky({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current, area = canvas?.parentElement, ctx = canvas?.getContext("2d");
    if (!canvas || !area || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => css.getPropertyValue(name).trim();
    const [purple, cream, pink] = [color("--girly-purple"), color("--cream"), color("--light-pink")];
    const shape = new Path2D(starPath(0, 0, 1));

    let w = 0, h = 0, frame = 0, visible = true;
    let sky = buildSky(0, 0);
    let pointer: { x: number; y: number } | null = null;

    const draw = (ms: number) => {
      const t = ms / 1000;
      const light = pointer ?? { x: w * (0.5 + 0.42 * Math.sin(t * 0.23 + 0.9)), y: h * (0.5 + 0.36 * Math.sin(t * 0.37 + 2)) };
      ctx.clearRect(0, 0, w, h);
      for (const s of sky.stars) {
        const target = Math.max(0, 1 - Math.hypot(s.x - light.x, s.y - light.y) / REACH);
        s.glow += (target - s.glow) * (still ? 1 : 0.07);
      }
      ctx.strokeStyle = pink;
      ctx.lineWidth = 1;
      for (const [i, j] of sky.links) {
        const a = sky.stars[i], b = sky.stars[j];
        const alpha = Math.min(0.5, Math.min(a.glow, b.glow));
        if (alpha < 0.03) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (const s of sky.stars) {
        const size = s.r * (1 + s.glow * 0.6);
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.scale(size, size);
        ctx.fillStyle = s.glow > 0.12 ? cream : purple;
        ctx.globalAlpha = Math.min(1, 0.4 + 0.25 * Math.sin(t * 1.3 + s.phase) + s.glow);
        ctx.fill(shape);
        ctx.restore();
      }
      if (visible && !still) frame = requestAnimationFrame(draw);
    };
    const restart = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };

    const size = new ResizeObserver(() => {
      if (area.clientWidth === w && area.clientHeight === h) return;
      [w, h] = [area.clientWidth, area.clientHeight];
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sky = buildSky(w, h);
      restart();
    });
    // Fuera de la pantalla no se dibuja, para no gastar batería.
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) restart(); });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still) return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const leave = () => { pointer = null; };

    size.observe(area);
    seen.observe(area);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
