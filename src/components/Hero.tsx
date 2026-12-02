"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Github, Activity } from "lucide-react";
import { GITHUB_ORG_URL } from "@/lib/site";

const MISSION =
  "NullaryLab advances quantitative trading through research and engineering. We develop proprietary systematic trading engines internally while releasing open-source market data systems, risk primitives, and research tooling to the quantitative community.";

export default function Hero() {
  return (
    <section id="top" className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="badge border-line bg-surface text-cyan-accent">
            <Activity className="h-3 w-3" />
            Quantitative Finance Research &amp; Trading Systems
          </span>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            Systematic trading,
            <br />
            <span className="text-emerald-accent">engineered</span> in the open.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted">
            {MISSION}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#open-source"
              className="inline-flex items-center gap-2 rounded-md bg-emerald-accent px-4 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
            >
              Explore Open Source
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#research"
              className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-hover"
            >
              Read Research
            </a>
            <a
              href={GITHUB_ORG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md px-3 py-2.5 text-sm text-ink-muted transition-colors hover:text-ink"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
          </div>
        </div>

        <TelemetryCanvas />
      </div>
    </section>
  );
}

function TelemetryCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const POINTS = 140;
    const price: number[] = [];
    let p = 100;
    for (let i = 0; i < POINTS; i++) {
      p += (Math.random() - 0.5) * 1.6 + 0.02;
      price.push(p);
    }

    const pointer = { x: -1, y: -1, active: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);

    const min = () => Math.min(...price);
    const max = () => Math.max(...price);

    const draw = () => {
      // advance simulation
      const last = price[price.length - 1] ?? 100;
      const next = last + (Math.random() - 0.5) * 1.6 + 0.02;
      price.push(next);
      price.shift();

      ctx.clearRect(0, 0, width, height);

      const padX = 16;
      const topPad = 40;
      const bottomPad = 96;
      const plotW = width - padX * 2;
      const plotH = height - topPad - bottomPad;
      const lo = min();
      const hi = max();
      const range = hi - lo || 1;

      const xAt = (i: number) => padX + (i / (POINTS - 1)) * plotW;
      const yAt = (v: number) => topPad + (1 - (v - lo) / range) * plotH;

      // grid
      ctx.strokeStyle = "rgba(46,52,75,0.5)";
      ctx.lineWidth = 1;
      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(156,163,175,0.55)";
      for (let g = 0; g <= 4; g++) {
        const y = topPad + (g / 4) * plotH;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(width - padX, y);
        ctx.stroke();
        const val = hi - (g / 4) * range;
        ctx.fillText(val.toFixed(2), padX, y - 4);
      }

      // orderbook depth curve (bottom band)
      const midY = topPad + plotH + 14;
      const depthH = bottomPad - 24;
      const steps = 40;
      ctx.beginPath();
      ctx.moveTo(padX, midY + depthH);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = padX + t * plotW;
        const depth =
          Math.sin(t * Math.PI) * depthH * (0.55 + 0.35 * Math.sin(t * 12));
        ctx.lineTo(x, midY + depthH - Math.abs(depth));
      }
      ctx.lineTo(width - padX, midY + depthH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, midY, 0, midY + depthH);
      grad.addColorStop(0, "rgba(56,189,248,0.28)");
      grad.addColorStop(1, "rgba(56,189,248,0.02)");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(56,189,248,0.55)";
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // price path
      ctx.beginPath();
      for (let i = 0; i < price.length; i++) {
        const x = xAt(i);
        const y = yAt(price[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#00E599";
      ctx.lineWidth = 1.75;
      ctx.shadowColor = "rgba(0,229,153,0.6)";
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // leading dot
      const lx = xAt(price.length - 1);
      const ly = yAt(price[price.length - 1]);
      ctx.beginPath();
      ctx.arc(lx, ly, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#00E599";
      ctx.fill();

      // hover crosshair + readout
      if (pointer.active && pointer.x >= padX && pointer.x <= width - padX) {
        const idx = Math.round(
          ((pointer.x - padX) / plotW) * (POINTS - 1),
        );
        const cx = xAt(idx);
        ctx.strokeStyle = "rgba(243,244,246,0.25)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, topPad);
        ctx.lineTo(cx, height - bottomPad + 4);
        ctx.stroke();
        ctx.setLineDash([]);

        const pv = price[idx];
        const py = yAt(pv);
        ctx.beginPath();
        ctx.arc(cx, py, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = "#38BDF8";
        ctx.fill();

        const boxW = 132;
        const boxH = 34;
        let bx = cx + 10;
        if (bx + boxW > width - padX) bx = cx - boxW - 10;
        const by = Math.max(topPad, py - boxH - 8);
        ctx.fillStyle = "rgba(17,19,26,0.92)";
        ctx.strokeStyle = "#2E344B";
        ctx.lineWidth = 1;
        roundRect(ctx, bx, by, boxW, boxH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#F3F4F6";
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText(`PX ${pv.toFixed(2)}`, bx + 9, by + 14);
        ctx.fillStyle = "#9CA3AF";
        ctx.fillText(`VOL ${(80 + idx).toFixed(0)}`, bx + 9, by + 27);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div className="panel relative overflow-hidden p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="mono text-[10px] uppercase tracking-[0.18em] text-cyan-accent">
          SYNTHETIC TELEMETRY // ILLUSTRATIVE SIMULATION
        </span>
        <span className="mono flex items-center gap-1.5 text-[10px] text-ink-faint">
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-accent" />
          LIVE
        </span>
      </div>
      <canvas
        ref={canvasRef}
        className="h-[360px] w-full rounded-lg bg-bg sm:h-[420px]"
        aria-label="Illustrative synthetic price path and orderbook depth simulation"
      />
    </div>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}