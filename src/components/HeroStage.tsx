"use client";

import { useEffect, useRef, useState } from "react";

interface HeroStageProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  depthEnabled: boolean;
  onToggleDepth: () => void;
  onOpenDownload: () => void;
  onOpenFeatures: () => void;
}

export default function HeroStage({
  pointerRef,
  depthEnabled,
  onToggleDepth,
  onOpenDownload,
  onOpenFeatures,
}: HeroStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const depthRef = useRef(depthEnabled);

  useEffect(() => {
    depthRef.current = depthEnabled;
  }, [depthEnabled]);

  useEffect(() => {
    let rafId = 0;
    let curX = 0;
    let curY = 0;
    let lastLabelUpdate = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const targetX = depthRef.current ? pointerRef.current.x : 0;
      const targetY = depthRef.current ? pointerRef.current.y : 0;

      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      if (stageRef.current) {
        const rotateY = curX * 7.5;
        const rotateX = -curY * 5.5;
        stageRef.current.style.transform = `rotateX(${rotateX.toFixed(
          3
        )}deg) rotateY(${rotateY.toFixed(3)}deg)`;
      }

      if (now - lastLabelUpdate > 90) {
        lastLabelUpdate = now;
        setCoords({
          x: Math.round(curX * 100),
          y: Math.round(curY * 100),
        });
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [pointerRef]);

  return (
    <main className="relative z-10 flex flex-1 flex-col justify-between px-6 sm:px-8 md:px-10 lg:px-12 pb-6 pt-4 sm:pt-8">
      {/* Main Oversized 3D Typography Composition */}
      <section className="perspective-stage mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-center py-4 sm:py-8">
        <div
          ref={stageRef}
          className="preserve-3d relative w-full will-change-transform"
        >
          {/* Line 1: Foreground Plane (- PROJECT C: -) */}
          <div
            className="flex items-center justify-center gap-3 sm:gap-5 md:gap-8 select-none"
            style={{ transform: "translateZ(46px)" }}
          >
            <span className="headline-dash" aria-hidden="true" />
            <h1 className="headline-line-primary whitespace-nowrap text-center">
              PROJECT C:
            </h1>
            <span className="headline-dash" aria-hidden="true" />
          </div>

          {/* Mid-Left Supporting Text (exact reference placement with clean clearance) */}
          <div
            className="relative z-20 mx-auto mt-3 sm:mt-4 mb-1 sm:mb-0 w-full max-w-[1260px] pl-1 sm:pl-6 md:pl-14 lg:pl-20"
            style={{ transform: "translateZ(68px)" }}
          >
            <p className="max-w-[260px] text-[11px] sm:text-[12.5px] font-normal tracking-[0.015em] text-[#d4d4d4]">
              Customized for veterans and fresh players
            </p>
          </div>

          {/* Line 2: Recessed Ghost Plane (Chronicles) */}
          <div
            className="flex items-center justify-center select-none -mt-1 sm:-mt-2 md:-mt-3"
            style={{ transform: "translateZ(-34px)" }}
          >
            <span
              className="headline-line-ghost text-center hover:text-[#333333]"
              aria-label="Chronicles"
            >
              Chronicles
            </span>
          </div>
        </div>
      </section>

      {/* Bottom Editorial Text Area & CTA Placement */}
      <section className="mx-auto w-full max-w-[1520px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between pb-6 sm:pb-8 pl-1 sm:pl-6 md:pl-14 lg:pl-20 pr-1 sm:pr-4">
          {/* Bottom-Left Description */}
          <p className="max-w-[240px] text-[11px] sm:text-[12.5px] leading-[1.6] tracking-[0.01em] text-[#7d7d7d]">
            Experience the all-new Digital Worlds that suits you
          </p>

          {/* Bottom-Right Dual CTA Placement */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenDownload}
              className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 text-[12px] font-medium tracking-[0.01em] text-black transition-all duration-200 hover:bg-[#e5e5e5] active:scale-[0.98]"
            >
              <span>Download</span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenFeatures}
              className="group inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-black/75 px-6 py-3 text-[12px] backdrop-blur-sm font-normal tracking-[0.01em] text-[#dcdcdc] transition-all duration-200 hover:border-white hover:text-white active:scale-[0.98]"
            >
              <span>Features</span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </div>
        </div>

        {/* Subtle Bottom Hairline Rule */}
        <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 text-[10px] tracking-[0.12em] uppercase text-[#3f3f3f]">
          <button
            type="button"
            onClick={onToggleDepth}
            className="transition-colors hover:text-[#9a9a9a]"
          >
            3D DEPTH · {depthEnabled ? "ACTIVE" : "PAUSED"}
          </button>
          <span className="tabular-nums">
            X {coords.x >= 0 ? `+${coords.x}` : coords.x} / Y{" "}
            {coords.y >= 0 ? `+${coords.y}` : coords.y}
          </span>
        </div>
      </section>
    </main>
  );
}
