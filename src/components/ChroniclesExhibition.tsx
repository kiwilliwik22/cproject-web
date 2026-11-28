"use client";

import { useEffect, useRef, useState } from "react";

interface EditorialItemConfig {
  id: string;
  start: number;
  end: number;
  tx: number;
  ty: number;
  baseRot: number;
  dRot: number;
  endScale: number;
  parallaxY: number;
}

const EDITORIAL_ITEMS: EditorialItemConfig[] = [
  { id: "ex-tag", start: 0.04, end: 0.36, tx: -70, ty: -55, baseRot: -1.6, dRot: -6, endScale: 0.9, parallaxY: -28 },
  { id: "ex-num", start: 0.06, end: 0.42, tx: -110, ty: -30, baseRot: 0, dRot: -4, endScale: 1.12, parallaxY: -45 },
  { id: "ex-pill", start: 0.1, end: 0.44, tx: -95, ty: 15, baseRot: -6, dRot: -14, endScale: 0.86, parallaxY: 22 },
  { id: "ex-statement", start: 0.12, end: 0.48, tx: -85, ty: 38, baseRot: 1.2, dRot: -5, endScale: 0.92, parallaxY: 34 },
  { id: "ex-telemetry", start: 0.05, end: 0.4, tx: 80, ty: -50, baseRot: 0.8, dRot: 6, endScale: 0.9, parallaxY: -32 },
  { id: "ex-quote", start: 0.14, end: 0.5, tx: 95, ty: 10, baseRot: 2.4, dRot: 8, endScale: 0.92, parallaxY: 26 },
  { id: "ex-spec", start: 0.16, end: 0.52, tx: -75, ty: 75, baseRot: -1.8, dRot: -7, endScale: 0.88, parallaxY: 42 },
  { id: "ex-discovery", start: 0.08, end: 0.43, tx: 85, ty: 65, baseRot: 1.5, dRot: 7, endScale: 0.9, parallaxY: 36 },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export default function ChroniclesExhibition() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const videoPlayingRef = useRef(false);
  const [videoActive, setVideoActive] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    let rafId = 0;
    let smoothProgress = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const section = sectionRef.current;
      const frame = frameRef.current;
      const img = imgRef.current;
      if (!section || !frame || !img) return;

      const rect = section.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxScroll = Math.max(section.offsetHeight - vh, 1);
      const rawProgress = clamp01(-rect.top / maxScroll);

      // Smooth damped cinematic scroll interpolation
      smoothProgress += (rawProgress - smoothProgress) * 0.1;

      // Compute responsive initial 9:16 portrait dimensions with generous negative space
      const maxPortraitH = vh * (vw < 640 ? 0.46 : 0.54);
      const targetInitW = vw < 640 ? vw * 0.48 : Math.min(Math.max(vw * 0.19, 195), 275);
      const initW = Math.min(targetInitW, maxPortraitH * (9 / 16));
      const initH = initW * (16 / 9);

      // Expansion curve: gentle start -> dramatic expansion -> locked full-screen video finale (0.78..1.0)
      const expandT = easeInOutCubic(clamp01(smoothProgress / 0.78));
      const curW = initW + (vw - initW) * expandT;
      const curH = initH + (vh - initH) * expandT;

      frame.style.width = `${curW.toFixed(2)}px`;
      frame.style.height = `${curH.toFixed(2)}px`;

      // Subtle hairline museum border dissolves completely as image goes full-bleed
      const borderAlpha = Math.max(0, 0.18 * (1 - clamp01(expandT * 1.45)));
      frame.style.borderColor = `rgba(255, 255, 255, ${borderAlpha.toFixed(3)})`;
      frame.style.borderRadius = `${(22 * (1 - expandT)).toFixed(2)}px`;

      // Subtle breathing parallax zoom on inner image while preserving central focal point
      const imgScale = 1.12 - 0.12 * expandT;
      const imgShiftY = (1 - expandT) * 10 * (0.5 - rawProgress);
      img.style.transform = `scale(${imgScale.toFixed(4)}) translate3d(0, ${imgShiftY.toFixed(2)}px, 0)`;

      // Trigger fullscreen video playback once the portrait completes its expansion
      const isSectionVisible = rect.bottom > 40 && rect.top < vh;
      const shouldPlayVideo = expandT >= 0.985 && isSectionVisible;
      const video = videoRef.current;

      if (video) {
        if (shouldPlayVideo && !videoPlayingRef.current) {
          videoPlayingRef.current = true;
          setVideoActive(true);
          if (video.ended || video.currentTime > 0.25) {
            video.currentTime = 0;
          }
          const playPromise = video.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => {
              // Autoplay fallback handled silently while muted
            });
          }
        } else if (!shouldPlayVideo && videoPlayingRef.current) {
          // Pause cleanly when scrolling back up below fullscreen or past the section
          if (expandT < 0.92 || !isSectionVisible) {
            videoPlayingRef.current = false;
            setVideoActive(false);
            video.pause();
            if (expandT < 0.85) {
              video.currentTime = 0;
            }
          }
        }
      }

      // Staggered asymmetric editorial text exit animations
      for (const cfg of EDITORIAL_ITEMS) {
        const el = itemRefs.current[cfg.id];
        if (!el) continue;
        const localT = clamp01((smoothProgress - cfg.start) / (cfg.end - cfg.start));
        const eased = easeOutQuart(localT);
        const opacity = Math.max(0, 1 - eased);
        const x = cfg.tx * eased;
        const y = cfg.ty * eased + cfg.parallaxY * (smoothProgress - 0.15);
        const rot = cfg.baseRot + cfg.dRot * eased;
        const scale = 1 + (cfg.endScale - 1) * eased;

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }

      // Subtle parallax drift + clean fade-out for digital theme grid as image goes full-screen
      if (gridRef.current) {
        const gridOp = Math.max(0, 1 - clamp01((smoothProgress - 0.18) / 0.5));
        const gridY = (smoothProgress - 0.2) * -42;
        gridRef.current.style.opacity = gridOp.toFixed(3);
        gridRef.current.style.transform = `translate3d(0, ${gridY.toFixed(1)}px, 0) scale(${(1 + expandT * 0.06).toFixed(4)})`;
      }

      // Fade out subtle scroll cue early so final state has zero distracting UI
      if (cueRef.current) {
        const cueOpacity = Math.max(0, 1 - clamp01(smoothProgress / 0.22));
        cueRef.current.style.opacity = cueOpacity.toFixed(3);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      video.play().catch(() => {});
    }
  };

  return (
    <section
      ref={sectionRef}
      id="chronicles-exhibition"
      aria-label="Chronicles Exhibition"
      className="relative z-[2] w-full h-[400vh] bg-transparent"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-transparent">
        {/* Digital World Architectural Grid Background (fades smoothly before full-screen finale) */}
        <div
          ref={gridRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 z-[2] will-change-transform"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(160, 198, 255, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(160, 198, 255, 0.065) 1px, transparent 1px), linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px), radial-gradient(circle at 50% 50%, rgba(168, 116, 62, 0.09) 0%, rgba(92, 168, 255, 0.04) 38%, rgba(0, 0, 0, 0) 72%)",
            backgroundSize: "72px 72px, 72px 72px, 18px 18px, 18px 18px, 100% 100%",
            maskImage:
              "radial-gradient(ellipse 86% 80% at 50% 50%, rgba(0,0,0,1) 25%, rgba(0,0,0,0.48) 72%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 86% 80% at 50% 50%, rgba(0,0,0,1) 25%, rgba(0,0,0,0.48) 72%, rgba(0,0,0,0) 100%)",
          }}
        >
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#8eb8ff]/20 to-transparent" />
          <div className="absolute inset-y-0 left-1/2 w-[1px] bg-gradient-to-b from-transparent via-[#a8743e]/20 to-transparent" />
        </div>

        {/* Center 9:16 Portrait → Full-Screen Viewport Image & Awakening Video */}
        <div
          ref={frameRef}
          className="relative z-10 overflow-hidden border border-white/20 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.95)] will-change-[width,height]"
          style={{ width: "230px", height: "409px" }}
        >
          <img
            ref={imgRef}
            src="/images/IMAGE_2.jpg"
            alt="PROJECT C: Chronicles — The Awakening Discovery"
            draggable={false}
            className="h-full w-full object-cover object-center select-none will-change-transform"
          />

          {/* Fullscreen Awakening Video — fades in & plays once portrait reaches fullscreen */}
          <video
            ref={videoRef}
            src="/videos/chronicle.webm"
            poster="/images/IMAGE_2.jpg"
            muted={isMuted}
            playsInline
            loop
            preload="auto"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out ${
              videoActive ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Subtle Audio Toggle Pill (only visible while fullscreen video is active) */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute exhibition video" : "Mute exhibition video"}
            className={`absolute bottom-6 right-6 z-30 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/65 px-4 py-2 text-[10px] font-mono uppercase tracking-[0.2em] text-white/80 backdrop-blur-md transition-all duration-500 hover:border-white/50 hover:text-white focus:outline-none ${
              videoActive
                ? "opacity-100 translate-y-0 pointer-events-auto"
                : "opacity-0 translate-y-2 pointer-events-none"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                isMuted ? "bg-white/40" : "bg-[#a8743e]"
              }`}
            />
            <span>{isMuted ? "Sound Off" : "Sound On"}</span>
          </button>
        </div>

        {/* Asymmetric Editorial "Organized Chaos" Typography Layer */}
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {/* 1. Top-Left Chapter Tag */}
          <div
            ref={(el) => { itemRefs.current["ex-tag"] = el; }}
            className="absolute top-[11%] left-[6%] sm:left-[9%] md:left-[12%] flex items-center gap-2.5 will-change-transform"
          >
            <span className="h-[1px] w-7 bg-[#a8743e]" />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#d6b087]">
              Archive 02 · The Awakening
            </span>
          </div>

          {/* 2. Upper-Left Ghost Oversized Numeral */}
          <div
            ref={(el) => { itemRefs.current["ex-num"] = el; }}
            className="hidden sm:block absolute top-[17%] left-[8%] md:left-[14%] select-none will-change-transform"
          >
            <span className="text-[4.5rem] md:text-[6.8rem] font-light leading-none tracking-[-0.06em] text-white/[0.08]">
              01
            </span>
          </div>

          {/* 3. Mid-Left Rotated Capsule Stamp */}
          <div
            ref={(el) => { itemRefs.current["ex-pill"] = el; }}
            className="hidden md:flex absolute top-[44%] left-[7%] lg:left-[11%] items-center gap-2 border border-white/20 bg-black/60 px-3.5 py-1.5 rounded-full backdrop-blur-sm will-change-transform"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#8eb8ff]" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#cfd9e8]">
              Realm Shift // Eclipse
            </span>
          </div>

          {/* 4. Mid-Left Editorial Statement */}
          <div
            ref={(el) => { itemRefs.current["ex-statement"] = el; }}
            className="absolute top-[56%] sm:top-[58%] left-[6%] sm:left-[10%] md:left-[13%] max-w-[165px] sm:max-w-[230px] will-change-transform"
          >
            <p className="text-[13px] sm:text-[17px] md:text-[20px] font-light leading-[1.3] tracking-[-0.02em] text-[#e6e6e6]">
              Beyond the light lies an older signal.
            </p>
          </div>

          {/* 5. Top-Right Coordinate Telemetry */}
          <div
            ref={(el) => { itemRefs.current["ex-telemetry"] = el; }}
            className="absolute top-[12%] right-[6%] sm:right-[9%] md:right-[12%] text-right will-change-transform"
          >
            <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#6d6d6d] tabular-nums">
              Sector 09 · Threshold Unsealed
            </div>
            <div className="mt-1 text-[10px] sm:text-[11px] font-mono tracking-[0.12em] text-[#a8743e] tabular-nums">
              9:16 → FULL FIELD
            </div>
          </div>

          {/* 6. Mid-Right Italic Poetic Fragment */}
          <div
            ref={(el) => { itemRefs.current["ex-quote"] = el; }}
            className="hidden sm:block absolute top-[38%] right-[6%] md:right-[11%] lg:right-[14%] max-w-[200px] md:max-w-[240px] text-right will-change-transform"
          >
            <p className="text-[13px] md:text-[15px] italic font-light leading-[1.5] text-[#9eb9de]">
              “Every veteran remembers the first fracture.”
            </p>
          </div>

          {/* 7. Lower-Left Sharp Editorial Spec Plate */}
          <div
            ref={(el) => { itemRefs.current["ex-spec"] = el; }}
            className="hidden md:block absolute bottom-[14%] left-[9%] lg:left-[14%] rounded-xl border border-white/15 bg-black/70 px-4 py-3 backdrop-blur-sm will-change-transform"
          >
            <div className="text-[9px] uppercase tracking-[0.22em] text-[#7a7a7a]">
              Chronicle Fragment
            </div>
            <div className="mt-1 text-[11px] font-medium tracking-[0.04em] text-[#dcdcdc]">
              Digital Worlds · Shadow Resonance
            </div>
          </div>

          {/* 8. Lower-Right Discovery Callout */}
          <div
            ref={(el) => { itemRefs.current["ex-discovery"] = el; }}
            className="absolute bottom-[13%] sm:bottom-[15%] right-[6%] sm:right-[10%] md:right-[13%] max-w-[180px] sm:max-w-[220px] text-right will-change-transform"
          >
            <div className="inline-flex items-center gap-2 text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#a8743e]">
              <span>Discovery Moment</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#a8743e]" />
            </div>
            <p className="mt-1.5 text-[11px] sm:text-[12px] leading-[1.5] text-[#8c8c8c]">
              Keep scrolling to step inside the full-scale Chronicle.
            </p>
          </div>
        </div>

        {/* Minimal Scroll Cue — fades out completely before finale */}
        <div
          ref={cueRef}
          className="pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[9px] uppercase tracking-[0.26em] text-[#5c5c5c]">
            Scroll to Expand
          </span>
          <span className="block h-5 w-[1px] bg-gradient-to-b from-white/40 to-transparent" />
        </div>
      </div>
    </section>
  );
}
