"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

interface LightningBolt {
  points: Point[];
  alpha: number;
  decay: number;
  width: number;
  hue: string;
  glow: number;
}

interface SparkDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  hue: string;
}

const CURSOR_HALO_RADIUS = 175;
const TARGET_SELECTOR =
  'h1, h2, h3, article, button, [aria-label="CHRONICLES"]';
const HIGHLIGHT_SELECTOR =
  '[data-highlight-rgb], article, button, a, h1, h2, [aria-label="CHRONICLES"]';

/**
 * Generates a jagged midpoint-displaced lightning polyline between two points.
 */
function buildJaggedPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitterScale: number
): Point[] {
  const pts: Point[] = [];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    const offset =
      i === 0 || i === segments
        ? 0
        : (Math.random() - 0.5) * 2 * jitterScale * envelope;
    pts.push({
      x: x1 + dx * t + nx * offset,
      y: y1 + dy * t + ny * offset,
    });
  }
  return pts;
}

/**
 * Resolves a restrained, context-matched RGB highlight color for the pointed element.
 */
function resolveElementHighlightRgb(el: Element): string {
  const explicit = el.getAttribute("data-highlight-rgb");
  if (explicit) return explicit;

  const tag = el.tagName.toLowerCase();
  if (tag === "h1" || tag === "h2" || el.getAttribute("aria-label") === "CHRONICLES") {
    return "158, 206, 255"; // Cool electric silver-blue for monumental headlines
  }
  if (tag === "a") {
    return "168, 116, 62"; // Restrained archival bronze for links
  }
  return "120, 198, 255"; // Subtle electric blue for interactive buttons/cards
}

export default function GlobalLightningOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let isInside = false;
    let hasEntered = false;
    let targetX = -9999;
    let targetY = -9999;
    let curX = -9999;
    let curY = -9999;
    let prevX = -9999;
    let prevY = -9999;
    let cursorEnergy = 0;

    // Subtle contextual highlight state for pointed element (no twin perimeter lasers)
    let pointedEl: Element | null = null;
    let lastValidRect: DOMRect | null = null;
    let highlightRgb = "120, 198, 255";
    let highlightLevel = 0;
    let lastHitTestTime = 0;
    let nextContextSparkTime = 0;

    const bolts: LightningBolt[] = [];
    const dots: SparkDot[] = [];

    let nextCursorArcTime = 0;
    let nextElementZapTime = performance.now() + 900;
    let nextAmbientTime = performance.now() + 2100;

    const pickHue = () =>
      Math.random() > 0.3 ? "135, 214, 255" : "255, 198, 130";

    const spawnDots = (x: number, y: number, count: number, hue: string) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 0.8 + Math.random() * 2.2;
        dots.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          alpha: 0.72 + Math.random() * 0.22,
          decay: 0.055 + Math.random() * 0.055,
          size: 0.9 + Math.random() * 1.3,
          hue,
        });
      }
    };

    /**
     * Cursor-following micro-lightning around the pointer halo across all sections.
     */
    const spawnCursorArc = (cx: number, cy: number, speed: number) => {
      const baseAngle = Math.random() * Math.PI * 2;
      const startR =
        (42 + Math.random() * (CURSOR_HALO_RADIUS - 42)) *
        (speed > 12 ? 0.92 : 0.72);
      const sx = cx + Math.cos(baseAngle) * startR;
      const sy = cy + Math.sin(baseAngle) * startR;

      const arcSpan = 36 + Math.min(speed * 2.2, 72) + Math.random() * 34;
      const tangent =
        baseAngle + (Math.random() > 0.5 ? 1 : -1) * (Math.PI * 0.44);
      const ex = sx + Math.cos(tangent) * arcSpan;
      const ey = sy + Math.sin(tangent) * arcSpan;

      const hue = pointedEl ? highlightRgb : pickHue();
      const segs = 5 + Math.floor(Math.random() * 4);
      const pts = buildJaggedPath(
        sx,
        sy,
        ex,
        ey,
        segs,
        11 + Math.min(speed * 0.3, 12)
      );

      bolts.push({
        points: pts,
        alpha: 0.62 + Math.random() * 0.28,
        decay: 0.095 + Math.random() * 0.065,
        width: 0.75 + Math.random() * 0.8,
        hue,
        glow: 10,
      });

      if (pts.length > 3 && Math.random() < 0.4) {
        const mid = pts[Math.floor(pts.length * 0.5)];
        const ba =
          tangent +
          (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.5);
        const blen = 18 + Math.random() * 22;
        bolts.push({
          points: buildJaggedPath(
            mid.x,
            mid.y,
            mid.x + Math.cos(ba) * blen,
            mid.y + Math.sin(ba) * blen,
            4,
            7
          ),
          alpha: 0.48,
          decay: 0.11,
          width: 0.55,
          hue,
          glow: 6,
        });
      }

      spawnDots(sx, sy, 2, hue);
    };

    /**
     * Subtle contextual micro-spark skimming near a highlighted element's edge.
     */
    const spawnContextualHighlightSpark = (rect: DOMRect, rgb: string) => {
      const side = Math.floor(Math.random() * 4);
      let x1 = rect.left;
      let y1 = rect.top;
      let x2 = rect.right;
      let y2 = rect.top;
      const span = Math.min(Math.max(rect.width, rect.height) * 0.35, 95);

      if (side === 0) {
        const off = Math.random() * Math.max(0, rect.width - span);
        x1 = rect.left + off;
        y1 = rect.top;
        x2 = x1 + span;
        y2 = rect.top + (Math.random() - 0.5) * 8;
      } else if (side === 1) {
        const off = Math.random() * Math.max(0, rect.width - span);
        x1 = rect.left + off;
        y1 = rect.bottom;
        x2 = x1 + span;
        y2 = rect.bottom + (Math.random() - 0.5) * 8;
      } else if (side === 2) {
        const off = Math.random() * Math.max(0, rect.height - span);
        x1 = rect.left;
        y1 = rect.top + off;
        x2 = rect.left + (Math.random() - 0.5) * 8;
        y2 = y1 + span;
      } else {
        const off = Math.random() * Math.max(0, rect.height - span);
        x1 = rect.right;
        y1 = rect.top + off;
        x2 = rect.right + (Math.random() - 0.5) * 8;
        y2 = y1 + span;
      }

      bolts.push({
        points: buildJaggedPath(x1, y1, x2, y2, 6, 7),
        alpha: 0.52,
        decay: 0.085,
        width: 0.75,
        hue: rgb,
        glow: 10,
      });
    };

    /**
     * Collects visible headings, cards, buttons, and key elements in the current viewport
     * and fires a crisp localized lightning arc skimming along or across one of them.
     */
    const spawnElementZap = () => {
      const candidates = document.querySelectorAll(TARGET_SELECTOR);
      const visibleEls: { el: Element; rect: DOMRect }[] = [];

      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        const rect = el.getBoundingClientRect();
        if (
          rect.width < 48 ||
          rect.height < 16 ||
          rect.bottom < 24 ||
          rect.top > height - 24 ||
          rect.right < 24 ||
          rect.left > width - 24
        ) {
          continue;
        }
        visibleEls.push({ el, rect });
      }

      if (visibleEls.length === 0) return false;

      const chosen = visibleEls[Math.floor(Math.random() * visibleEls.length)];
      const { rect } = chosen;
      const hue = chosen.el.getAttribute("data-highlight-rgb") || pickHue();

      const edge = Math.floor(Math.random() * 4);
      const pad = 4;
      let x1 = rect.left;
      let y1 = rect.top;
      let x2 = rect.right;
      let y2 = rect.top;

      if (edge === 0) {
        const span = Math.min(rect.width, 110 + Math.random() * 190);
        const startOffset = Math.random() * Math.max(0, rect.width - span);
        x1 = rect.left + startOffset;
        y1 = rect.top - pad;
        x2 = x1 + span;
        y2 = rect.top - pad + (Math.random() - 0.5) * 14;
      } else if (edge === 1) {
        const span = Math.min(rect.width, 110 + Math.random() * 190);
        const startOffset = Math.random() * Math.max(0, rect.width - span);
        x1 = rect.left + startOffset;
        y1 = rect.bottom + pad;
        x2 = x1 + span;
        y2 = rect.bottom + pad + (Math.random() - 0.5) * 14;
      } else if (edge === 2) {
        const span = Math.min(rect.height, 90 + Math.random() * 160);
        const startOffset = Math.random() * Math.max(0, rect.height - span);
        x1 = rect.left - pad;
        y1 = rect.top + startOffset;
        x2 = rect.left - pad + (Math.random() - 0.5) * 14;
        y2 = y1 + span;
      } else {
        const span = Math.min(rect.height, 90 + Math.random() * 160);
        const startOffset = Math.random() * Math.max(0, rect.height - span);
        x1 = rect.right + pad;
        y1 = rect.top + startOffset;
        x2 = rect.right + pad + (Math.random() - 0.5) * 14;
        y2 = y1 + span;
      }

      const mainPts = buildJaggedPath(x1, y1, x2, y2, 9, 13);
      bolts.push({
        points: mainPts,
        alpha: 0.76 + Math.random() * 0.2,
        decay: 0.065 + Math.random() * 0.035,
        width: 1.0 + Math.random() * 0.6,
        hue,
        glow: 12,
      });

      bolts.push({
        points: buildJaggedPath(x1, y1, x2, y2, 7, 18),
        alpha: 0.34,
        decay: 0.08,
        width: 0.55,
        hue,
        glow: 6,
      });

      if (Math.random() < 0.65) {
        const pivot =
          mainPts[2 + Math.floor(Math.random() * (mainPts.length - 4))];
        const ba = Math.random() * Math.PI * 2;
        const blen = 26 + Math.random() * 44;
        bolts.push({
          points: buildJaggedPath(
            pivot.x,
            pivot.y,
            pivot.x + Math.cos(ba) * blen,
            pivot.y + Math.sin(ba) * blen,
            5,
            9
          ),
          alpha: 0.56,
          decay: 0.085,
          width: 0.65,
          hue,
          glow: 8,
        });
      }

      spawnDots(x1, y1, 3, hue);
      spawnDots(x2, y2, 3, hue);
      return true;
    };

    const spawnAmbientCrackle = () => {
      const side = Math.random() > 0.5 ? 1 : -1;
      const sx = width * (0.5 + side * (0.2 + Math.random() * 0.26));
      const sy = height * (0.14 + Math.random() * 0.72);
      const dir =
        Math.atan2(height * 0.5 - sy, width * 0.5 - sx) +
        (Math.random() - 0.5) * 1.4;
      const len = 90 + Math.random() * 140;
      const ex = sx + Math.cos(dir) * len;
      const ey = sy + Math.sin(dir) * len;
      const hue = pickHue();

      bolts.push({
        points: buildJaggedPath(sx, sy, ex, ey, 8, 16),
        alpha: 0.45 + Math.random() * 0.22,
        decay: 0.055 + Math.random() * 0.035,
        width: 0.75 + Math.random() * 0.6,
        hue,
        glow: 8,
      });
    };

    const updatePointedElement = (clientX: number, clientY: number) => {
      const hit = document.elementFromPoint(clientX, clientY);
      const matched = hit ? hit.closest(HIGHLIGHT_SELECTOR) : null;
      if (matched) {
        const r = matched.getBoundingClientRect();
        if (
          r.width < width * 0.94 &&
          r.height < height * 0.92 &&
          r.width >= 32 &&
          r.height >= 16
        ) {
          if (pointedEl !== matched) {
            pointedEl = matched;
            highlightRgb = resolveElementHighlightRgb(matched);
            highlightLevel = Math.min(highlightLevel, 0.2);
          }
          return;
        }
      }
      pointedEl = null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasEntered) {
        curX = targetX;
        curY = targetY;
        prevX = targetX;
        prevY = targetY;
        hasEntered = true;
      }
      isInside = true;

      const now = performance.now();
      if (now - lastHitTestTime > 40) {
        lastHitTestTime = now;
        updatePointedElement(e.clientX, e.clientY);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const hue = pointedEl ? highlightRgb : "120, 206, 255";
      for (let k = 0; k < 2; k++) {
        const a = Math.random() * Math.PI * 2;
        const len = 34 + Math.random() * 44;
        bolts.push({
          points: buildJaggedPath(
            e.clientX,
            e.clientY,
            e.clientX + Math.cos(a) * len,
            e.clientY + Math.sin(a) * len,
            5,
            10
          ),
          alpha: 0.68,
          decay: 0.095,
          width: 0.85,
          hue,
          glow: 10,
        });
      }
      spawnDots(e.clientX, e.clientY, 4, hue);
    };

    const handleLeave = () => {
      isInside = false;
      hasEntered = false;
      pointedEl = null;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleLeave);
    window.addEventListener("blur", handleLeave);
    window.addEventListener("resize", resize);

    let rafId = 0;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) return;

      if (isInside) {
        curX += (targetX - curX) * 0.16;
        curY += (targetY - curY) * 0.16;
        cursorEnergy += (1 - cursorEnergy) * 0.14;
      } else {
        cursorEnergy += (0 - cursorEnergy) * 0.14;
      }

      const dx = curX - prevX;
      const dy = curY - prevY;
      const speed = Math.hypot(dx, dy);
      prevX = curX;
      prevY = curY;

      // Smoothly ramp subtle contextual highlight on pointed element
      let activeRect: DOMRect | null = null;
      if (isInside && pointedEl && pointedEl.isConnected) {
        const r = pointedEl.getBoundingClientRect();
        if (r.width >= 32 && r.height >= 16 && r.bottom > 0 && r.top < height) {
          activeRect = r;
          lastValidRect = r;
        } else {
          pointedEl = null;
        }
      }

      const targetHighlight = activeRect ? 1 : 0;
      highlightLevel +=
        (targetHighlight - highlightLevel) * (activeRect ? 0.09 : 0.1);

      if (activeRect && highlightLevel > 0.35 && now > nextContextSparkTime) {
        spawnContextualHighlightSpark(activeRect, highlightRgb);
        nextContextSparkTime = now + 380 + Math.random() * 480;
      }

      // 1. Cursor-following lightning arcs on all sections
      if (
        isInside &&
        now > nextCursorArcTime &&
        (speed > 2.0 || Math.random() < 0.09)
      ) {
        spawnCursorArc(curX, curY, speed);
        if (speed > 13 && Math.random() < 0.55) {
          spawnCursorArc(curX, curY, speed);
        }
        nextCursorArcTime =
          now +
          (speed > 10 ? 55 + Math.random() * 85 : 170 + Math.random() * 260);
      }

      // 2. Randomized lightning zapping around visible texts & elements across all sections
      if (now > nextElementZapTime) {
        spawnElementZap();
        if (Math.random() < 0.3) {
          spawnElementZap();
        }
        nextElementZapTime = now + 1500 + Math.random() * 2200;
      }

      // 3. Subtle peripheral ambient crackles
      if (now > nextAmbientTime) {
        spawnAmbientCrackle();
        nextAmbientTime = now + 2600 + Math.random() * 2800;
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle context-matched ambient highlight bloom on pointed element
      const drawRect =
        activeRect || (highlightLevel > 0.02 ? lastValidRect : null);
      if (drawRect && highlightLevel > 0.02) {
        const cx = drawRect.left + drawRect.width * 0.5;
        const cy = drawRect.top + drawRect.height * 0.5;
        const rx = Math.max(drawRect.width * 0.62, 54);
        const ry = Math.max(drawRect.height * 0.62, 36);
        const maxR = Math.max(rx, ry);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(rx / maxR, ry / maxR);
        const elemGlow = ctx.createRadialGradient(0, 0, maxR * 0.15, 0, 0, maxR);
        elemGlow.addColorStop(
          0,
          `rgba(${highlightRgb}, ${(0.085 * highlightLevel).toFixed(4)})`
        );
        elemGlow.addColorStop(
          0.6,
          `rgba(${highlightRgb}, ${(0.04 * highlightLevel).toFixed(4)})`
        );
        elemGlow.addColorStop(1, `rgba(${highlightRgb}, 0)`);
        ctx.fillStyle = elemGlow;
        ctx.beginPath();
        ctx.arc(0, 0, maxR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Subtle cursor aura tinted to the pointed element's context (or cool blue)
      if (cursorEnergy > 0.01 && curX > -1000) {
        const auraRgb = highlightLevel > 0.15 ? highlightRgb : "130, 206, 255";
        const auraR = CURSOR_HALO_RADIUS * 0.66;
        const aura = ctx.createRadialGradient(curX, curY, 6, curX, curY, auraR);
        aura.addColorStop(
          0,
          `rgba(${auraRgb}, ${(0.055 * cursorEnergy).toFixed(4)})`
        );
        aura.addColorStop(
          0.5,
          `rgba(${auraRgb}, ${(0.022 * cursorEnergy).toFixed(4)})`
        );
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(curX, curY, auraR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw all active lightning bolts
      for (let i = bolts.length - 1; i >= 0; i--) {
        const bolt = bolts[i];
        bolt.alpha -= bolt.decay;
        if (bolt.alpha <= 0) {
          bolts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.strokeStyle = `rgba(${bolt.hue}, ${Math.min(1, bolt.alpha).toFixed(3)})`;
        ctx.lineWidth = bolt.width;
        ctx.shadowColor = `rgba(${bolt.hue}, 0.9)`;
        ctx.shadowBlur = bolt.glow;

        ctx.beginPath();
        for (let j = 0; j < bolt.points.length; j++) {
          const p = bolt.points[j];
          if (j === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${(bolt.alpha * 0.72).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.4, bolt.width * 0.42);
        ctx.shadowBlur = 0;
        ctx.stroke();

        ctx.restore();
      }

      // Draw scatter spark particles
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 0.96;
        d.vy *= 0.96;
        d.alpha -= d.decay;
        if (d.alpha <= 0) {
          dots.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${d.hue}, ${d.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35]"
    />
  );
}
