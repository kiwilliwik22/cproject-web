"use client";

import { useEffect, useRef } from "react";

const REVEAL_RADIUS = 260;

export default function CursorRevealLayer() {
  const revealRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const revealEl = revealRef.current;
    const canvas = fxCanvasRef.current;
    if (!revealEl || !canvas) return;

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
    let glowOpacity = 0;
    let targetRadius = REVEAL_RADIUS;
    let curRadius = REVEAL_RADIUS;
    let nextRiftShift = 0;
    let flickerDrop = 0;

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasEntered) {
        curX = targetX;
        curY = targetY;
        hasEntered = true;
      }
      isInside = true;
      revealEl.style.opacity = "1";
    };

    const handleLeave = () => {
      isInside = false;
      hasEntered = false;
      revealEl.style.opacity = "0";
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleLeave);
    window.addEventListener("blur", handleLeave);
    window.addEventListener("resize", resize);

    let rafId = 0;
    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);

      const tSec = now * 0.001;
      if (now > nextRiftShift) {
        // Visually randomize portal radius around 260px for an unstable dimensional rift feel
        targetRadius = REVEAL_RADIUS * (0.82 + Math.random() * 0.36);
        if (Math.random() < 0.28) flickerDrop = 0.18 + Math.random() * 0.22;
        nextRiftShift = now + 130 + Math.random() * 240;
      }
      curRadius += (targetRadius - curRadius) * 0.1;
      flickerDrop *= 0.84;

      // Subtle multi-harmonic dimensional breathing & offset secondary lobe
      const liveR1 = curRadius + Math.sin(tSec * 4.3) * 14 + Math.cos(tSec * 7.1) * 8;
      const liveR2 = liveR1 * (0.74 + Math.sin(tSec * 3.1) * 0.12);
      const lobeOx = Math.cos(tSec * 2.4) * 34;
      const lobeOy = Math.sin(tSec * 2.9) * 28;

      if (isInside) {
        curX += (targetX - curX) * 0.14;
        curY += (targetY - curY) * 0.14;
        glowOpacity += (1 - glowOpacity) * 0.14;

        const dimOpacity = Math.max(
          0.56,
          Math.min(1, 0.86 + Math.sin(tSec * 5.2) * 0.1 + Math.cos(tSec * 9.7) * 0.05 - flickerDrop)
        );
        revealEl.style.opacity = dimOpacity.toFixed(3);

        const maskVal = `radial-gradient(ellipse ${(liveR1 * 1.06).toFixed(1)}px ${(liveR1 * 0.94).toFixed(1)}px at ${curX.toFixed(2)}px ${curY.toFixed(2)}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.9) 38%, rgba(0,0,0,0.48) 68%, rgba(0,0,0,0.12) 86%, rgba(0,0,0,0) 100%), radial-gradient(circle ${liveR2.toFixed(1)}px at ${(curX + lobeOx).toFixed(2)}px ${(curY + lobeOy).toFixed(2)}px, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.38) 58%, rgba(0,0,0,0) 100%)`;
        revealEl.style.maskImage = maskVal;
        revealEl.style.webkitMaskImage = maskVal;
      } else {
        glowOpacity += (0 - glowOpacity) * 0.16;
      }

      ctx.clearRect(0, 0, width, height);

      if (glowOpacity > 0.01 && curX > -1000) {
        const edgeGrad = ctx.createRadialGradient(
          curX,
          curY,
          liveR1 * 0.52,
          curX,
          curY,
          liveR1 * 1.08
        );
        edgeGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        edgeGrad.addColorStop(0.55, `rgba(185, 210, 255, ${(0.07 * glowOpacity).toFixed(4)})`);
        edgeGrad.addColorStop(0.82, `rgba(255, 190, 125, ${(0.09 * glowOpacity).toFixed(4)})`);
        edgeGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = edgeGrad;
        ctx.beginPath();
        ctx.arc(curX, curY, liveR1 * 1.08, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      {/* Base Hero Background Image (IMAGE_1.jpg) — pixel-aligned with REVEAL_IMAGE */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-transparent"
      >
        <img
          src="/images/IMAGE_1.jpg"
          alt=""
          draggable={false}
          className="h-full w-full object-cover object-center select-none"
        />
      </div>

      {/* Subtle Black Editorial Mask over Base Image for Hero Typography Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.28) 24%, rgba(0,0,0,0.34) 74%, rgba(0,0,0,0.86) 100%), radial-gradient(ellipse 80% 72% at 50% 48%, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.68) 65%, rgba(0,0,0,0.92) 100%)",
        }}
      />

      {/* Cursor-Following Character Reveal Layer (IMAGE_2.jpg, unaltered, 260px spotlight) */}
      <div
        ref={revealRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center opacity-0 transition-opacity duration-300 ease-out will-change-[mask-image,opacity]"
        style={{
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
        }}
      >
        <img
          src="/images/IMAGE_2.jpg"
          alt=""
          draggable={false}
          className="h-full w-full object-cover object-center select-none"
        />
      </div>

      {/* Soft Glowing Edge Canvas for Hero Spotlight (Global lightning handled by GlobalLightningOverlay) */}
      <canvas
        ref={fxCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[4]"
      />
    </>
  );
}
