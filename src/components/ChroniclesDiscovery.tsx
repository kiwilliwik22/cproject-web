"use client";

import { useEffect, useRef, useState } from "react";
import {
  DISCOVERY_ENTRIES,
  type DiscoveryEntry,
  type DiscoveryEntryId,
} from "@/lib/discoveryEntries";

interface ChroniclesDiscoveryProps {
  onEnterWorld: () => void;
}

/**
 * Static Tailwind layout & aspect classes defined directly inside src/components/
 * so Tailwind's content scanner compiles every responsive class reliably.
 */
const CARD_LAYOUTS: Record<
  DiscoveryEntryId,
  {
    gridClass: string;
    aspectClass: string;
    marginAnnotation?: { label: string; text: string };
  }
> = {
  alphamon: {
    gridClass: "col-span-1 md:col-span-6 lg:col-span-5 lg:col-start-1",
    aspectClass: "aspect-[3/4]",
  },
  "infinity-spire": {
    gridClass: "col-span-1 md:col-span-6 lg:col-span-6 lg:col-start-7 lg:mt-20",
    aspectClass: "aspect-[16/10]",
    marginAnnotation: {
      label: "FIG. 01 — 02",
      text: "Spatial drift detected along Sector 00 boundary.",
    },
  },
  beelzemon: {
    gridClass: "col-span-1 md:col-span-6 lg:col-span-5 lg:col-start-2 lg:mt-4",
    aspectClass: "aspect-square",
  },
  "azure-data-sea": {
    gridClass: "col-span-1 md:col-span-6 lg:col-span-4 lg:col-start-8 lg:-mt-8",
    aspectClass: "aspect-[3/4]",
  },
  machinedramon: {
    gridClass:
      "col-span-1 md:col-span-10 md:col-start-2 lg:col-span-8 lg:col-start-3 lg:mt-6",
    aspectClass: "aspect-[16/10]",
  },
};

export default function ChroniclesDiscovery({
  onEnterWorld,
}: ChroniclesDiscoveryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardWrapperRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const parallaxInnerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const ghostWordRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const headerRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);

  const [visibleIds, setVisibleIds] = useState<Record<string, boolean>>({});
  const [headerVisible, setHeaderVisible] = useState(false);
  const [ctaVisible, setCtaVisible] = useState(false);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

  // Staggered scroll-reveal via IntersectionObserver
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const all: Record<string, boolean> = {};
      for (const entry of DISCOVERY_ENTRIES) {
        all[entry.id] = true;
      }
      setVisibleIds(all);
      setHeaderVisible(true);
      setCtaVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const ioEntry of entries) {
          if (!ioEntry.isIntersecting) continue;
          const target = ioEntry.target as HTMLElement;
          const kind = target.dataset.revealKind;
          const id = target.dataset.revealId;

          if (kind === "header") {
            setHeaderVisible(true);
          } else if (kind === "cta") {
            setCtaVisible(true);
          } else if (kind === "card" && id) {
            setVisibleIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
          }
          observer.unobserve(target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -4% 0px" }
    );

    if (headerRef.current) observer.observe(headerRef.current);
    if (ctaRef.current) observer.observe(ctaRef.current);
    for (const entry of DISCOVERY_ENTRIES) {
      const el = cardWrapperRefs.current[entry.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  // Subtle continuous scroll parallax for cards and oversized floating archive words
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let currentProgress = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const vw = window.innerWidth || 1280;

      if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) return;

      const totalTravel = rect.height + vh;
      const rawProgress = Math.max(
        0,
        Math.min(1, (vh - rect.top) / Math.max(totalTravel, 1))
      );
      currentProgress += (rawProgress - currentProgress) * 0.08;

      const centered = currentProgress - 0.5;
      const damp = vw < 768 ? 0.25 : vw < 1024 ? 0.55 : 1;

      for (const entry of DISCOVERY_ENTRIES) {
        const inner = parallaxInnerRefs.current[entry.id];
        if (!inner) continue;
        const offsetY = centered * entry.parallaxFactor * damp;
        inner.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0)`;
      }

      const wordOffsets: Record<string, number> = {
        archive: -60,
        anomaly: 48,
        sector: -42,
      };
      for (const [key, mult] of Object.entries(wordOffsets)) {
        const el = ghostWordRefs.current[key];
        if (!el) continue;
        const wy = centered * mult * damp;
        el.style.transform = `translate3d(0, ${wy.toFixed(2)}px, 0)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleCardClick = (entryId: string) => {
    setActiveCardId((prev) => (prev === entryId ? null : entryId));
  };

  return (
    <section
      id="chronicles-discovery"
      ref={sectionRef}
      aria-labelledby="discover-chronicles-heading"
      className="relative w-full bg-[#000000] text-white overflow-hidden pt-28 sm:pt-36 lg:pt-44 pb-28 sm:pb-36 lg:pb-44"
    >
      {/* Seamless top transition vignette from the preceding full-bleed exhibition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black via-black/80 to-transparent z-10"
      />

      {/* Subtle scientific field-journal background registration grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
        }}
      />

      {/* Restrained ambient obsidian vignette glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] left-1/2 -translate-x-1/2 h-[540px] w-[760px] rounded-full opacity-[0.08] blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, rgba(168,116,62,0.55) 0%, rgba(158,185,222,0.22) 45%, rgba(0,0,0,0) 75%)",
        }}
      />

      {/* Oversized Floating Archive Words (Museum / Scientific Journal Layer) */}
      <div
        aria-hidden="true"
        ref={(el) => {
          ghostWordRefs.current["archive"] = el;
        }}
        className="pointer-events-none select-none absolute top-[14%] -left-[3vw] z-0 text-[clamp(4.5rem,15vw,16rem)] font-medium leading-none tracking-[-0.06em] text-white/[0.025] will-change-transform"
      >
        ARCHIVE
      </div>
      <div
        aria-hidden="true"
        ref={(el) => {
          ghostWordRefs.current["anomaly"] = el;
        }}
        className="pointer-events-none select-none absolute top-[46%] -right-[4vw] z-0 text-[clamp(4rem,13.5vw,14.5rem)] font-medium leading-none tracking-[-0.06em] text-white/[0.025] will-change-transform"
      >
        ANOMALY
      </div>
      <div
        aria-hidden="true"
        ref={(el) => {
          ghostWordRefs.current["sector"] = el;
        }}
        className="pointer-events-none select-none absolute bottom-[12%] left-[4vw] z-0 text-[clamp(3.6rem,11.5vw,12.5rem)] font-medium leading-none tracking-[-0.055em] text-white/[0.022] will-change-transform"
      >
        UNCHARTED
      </div>

      {/* Tiny Peripheral Field-Journal Margin Rails (Desktop XL only, never overlapping content) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden 2xl:flex absolute top-[50%] left-6 -rotate-90 origin-left items-center gap-3 text-[9px] font-mono uppercase tracking-[0.28em] text-white/20"
      >
        <span className="h-[1px] w-8 bg-white/20" />
        <span>SPECIMEN &amp; REALM LOG · VOL. IV</span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none hidden 2xl:flex absolute bottom-[26%] right-6 rotate-90 origin-right items-center gap-3 text-[9px] font-mono uppercase tracking-[0.28em] text-white/20"
      >
        <span>SIGNAL COHERENCE · 98.2%</span>
        <span className="h-[1px] w-8 bg-[#a8743e]/40" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-20 mx-auto max-w-[1380px] px-6 sm:px-10 md:px-12 lg:px-16">
        {/* Section Header */}
        <div
          ref={headerRef}
          data-reveal-kind="header"
          className={`transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            headerVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
          }`}
        >
          {/* Top Index Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-10 sm:mb-14">
            <div className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a8743e]" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.26em] text-[#8c8c8c]">
                Archive Index · Section 04
              </span>
            </div>
            <div className="flex items-center gap-5 text-[10px] font-mono uppercase tracking-[0.22em] text-[#5e5e5e] tabular-nums">
              <span>05 Curated Plates</span>
              <span className="hidden sm:inline text-white/15">|</span>
              <span className="hidden sm:inline">Digital World Field Log</span>
              <span className="hidden lg:inline text-white/15">|</span>
              <span className="hidden lg:inline text-[#a8743e]/70">
                LAT 35.6895° · NODE ∞
              </span>
            </div>
          </div>

          {/* Editorial Headline + Introduction */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-8">
              <h2
                id="discover-chronicles-heading"
                className="text-[clamp(2.65rem,7.2vw,6.8rem)] font-medium leading-[0.9] tracking-[-0.055em] text-[#f4f4f4]"
              >
                DISCOVER
                <span className="block text-[#dcdcdc]/55 font-light tracking-[-0.045em] mt-1 sm:mt-2">
                  CHRONICLES
                </span>
              </h2>
            </div>

            <div className="lg:col-span-4 lg:pb-2">
              <p className="text-[14px] sm:text-[15px] leading-[1.7] text-[#9b9b9b] font-light max-w-[38ch]">
                Fragmented field records from uncharted layers of the Digital
                World—cataloguing elusive creatures, forgotten monoliths, and
                quiet anomalies waiting beyond the known grid.
              </p>
              <div className="mt-5 flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.22em] text-[#666666]">
                <span className="h-[1px] w-7 bg-[#a8743e]/70" />
                <span>Hover or tap a plate to inspect telemetry</span>
              </div>
            </div>
          </div>
        </div>

        {/* Asymmetric Editorial Grid of 5 Digimon World Cards */}
        <div className="relative mt-20 sm:mt-24 lg:mt-28">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-16 sm:gap-y-20 md:gap-x-8 lg:gap-x-10 lg:gap-y-24 items-start">
            {DISCOVERY_ENTRIES.map((entry) => {
              const layout = CARD_LAYOUTS[entry.id];
              return (
                <DiscoveryCard
                  key={entry.id}
                  entry={entry}
                  gridClass={layout.gridClass}
                  aspectClass={layout.aspectClass}
                  marginAnnotation={layout.marginAnnotation}
                  isVisible={Boolean(visibleIds[entry.id])}
                  isExpanded={activeCardId === entry.id}
                  isHovered={hoveredCardId === entry.id}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") {
                      setHoveredCardId(entry.id);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === "mouse") {
                      setHoveredCardId(null);
                    }
                  }}
                  onToggleExpand={() => handleCardClick(entry.id)}
                  setWrapperRef={(el) => {
                    cardWrapperRefs.current[entry.id] = el;
                  }}
                  setParallaxRef={(el) => {
                    parallaxInnerRefs.current[entry.id] = el;
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Strong Centered Section CTA */}
        <div
          ref={ctaRef}
          data-reveal-kind="cta"
          className={`mt-28 sm:mt-36 lg:mt-44 flex flex-col items-center text-center transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            ctaVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="mb-6 flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.28em] text-[#6d6d6d]">
            <span className="h-[1px] w-8 bg-white/15" />
            <span>End of Field Preview</span>
            <span className="h-[1px] w-8 bg-white/15" />
          </div>

          <button
            type="button"
            onClick={onEnterWorld}
            className="group relative inline-flex items-center justify-center gap-4 overflow-hidden rounded-full border border-white/20 bg-white/[0.03] px-9 sm:px-12 py-4 sm:py-5 text-[12px] sm:text-[13px] font-medium uppercase tracking-[0.22em] text-[#f4f4f4] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-white/60 hover:bg-white hover:text-black active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a8743e] focus-visible:ring-offset-4 focus-visible:ring-offset-black"
          >
            <span className="relative z-10">ENTER THE WORLD</span>
            <span
              aria-hidden="true"
              className="relative z-10 inline-block text-[15px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
            >
              →
            </span>
          </button>

          <p className="mt-5 text-[11px] font-mono tracking-[0.18em] text-[#555555] uppercase">
            Access full Digital Worlds dossier &amp; sector telemetry
          </p>
        </div>
      </div>
    </section>
  );
}

interface DiscoveryCardProps {
  entry: DiscoveryEntry;
  gridClass: string;
  aspectClass: string;
  marginAnnotation?: { label: string; text: string };
  isVisible: boolean;
  isExpanded: boolean;
  isHovered: boolean;
  onPointerEnter: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerLeave: (e: React.PointerEvent<HTMLElement>) => void;
  onToggleExpand: () => void;
  setWrapperRef: (el: HTMLDivElement | null) => void;
  setParallaxRef: (el: HTMLDivElement | null) => void;
}

function DiscoveryCard({
  entry,
  gridClass,
  aspectClass,
  marginAnnotation,
  isVisible,
  isExpanded,
  isHovered,
  onPointerEnter,
  onPointerLeave,
  onToggleExpand,
  setWrapperRef,
  setParallaxRef,
}: DiscoveryCardProps) {
  const isActive = isHovered || isExpanded;

  return (
    <div
      ref={setWrapperRef}
      data-reveal-kind="card"
      data-reveal-id={entry.id}
      className={`${gridClass} min-w-0 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-12 scale-[0.95]"
      }`}
      style={{
        transitionDelay: `${entry.revealDelayMs}ms`,
      }}
    >
      {/* Optional in-flow scientific field note above staggered desktop cards (zero overlap) */}
      {marginAnnotation && (
        <div
          aria-hidden="true"
          className="hidden lg:flex items-center justify-between gap-4 mb-10 pb-3 border-b border-white/[0.08] text-[10px] font-mono uppercase tracking-[0.2em] text-white/30"
        >
          <span className="text-[#a8743e]/80 shrink-0">
            {marginAnnotation.label}
          </span>
          <span className="truncate">{marginAnnotation.text}</span>
        </div>
      )}

      {/* Inner parallax target — decoupled from reveal & hover transforms */}
      <div ref={setParallaxRef} className={`will-change-transform ${isHovered ? "discovery-hover-float" : ""}`}>
        <article
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          onClick={onToggleExpand}
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          aria-label={`${entry.name} — ${entry.category}. Inspect archive details.`}
          data-highlight-rgb={entry.accent === "#9eb9de" ? "158, 185, 222" : "168, 116, 62"}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onToggleExpand();
            }
          }}
          className="group relative cursor-pointer select-none focus:outline-none focus-visible:ring-1 focus-visible:ring-[#a8743e]/80 rounded-2xl"
          style={{
            transform: isActive
              ? `translate3d(0, -10px, 0) rotate(${entry.hoverRotateDeg}deg)`
              : "translate3d(0, 0, 0) rotate(0deg)",
            transition:
              "transform 850ms cubic-bezier(0.22, 1, 0.36, 1), border-color 450ms ease",
          }}
        >
          {/* Top Archival Plate Index Line */}
          <div className="mb-3 flex items-center justify-between gap-3 text-[10px] font-mono uppercase tracking-[0.22em]">
            <span className="shrink-0 text-[#666666] transition-colors duration-300 group-hover:text-[#dcdcdc]">
              {entry.catalogId}
            </span>
            <span
              className="truncate transition-all duration-500"
              style={{
                color: isActive ? entry.accent : "rgba(255,255,255,0.28)",
              }}
            >
              {entry.coordinates}
            </span>
          </div>

          {/* Image Frame */}
          <div
            className="relative w-full overflow-hidden rounded-2xl border bg-[#060606] transition-all duration-500"
            style={{
              borderColor: isActive ? `${entry.accent}88` : "rgba(255,255,255,0.1)",
              boxShadow: isActive
                ? `0 22px 54px rgba(0,0,0,0.88), 0 0 32px ${entry.accent}28`
                : "0 14px 36px rgba(0,0,0,0.7)",
            }}
          >
            <div className={`relative w-full ${aspectClass}`}>
            <img
              src={entry.image}
              alt={entry.imageAlt}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isActive ? "scale-[1.06]" : "scale-100"
              }`}
            />

            {/* Subtle dark atmospheric gradient to anchor overlaid telemetry */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/20 transition-opacity duration-500"
            />

            {/* Corner Scientific Reticles — appear smoothly on hover/tap */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l transition-all duration-500 ${
                isActive
                  ? "opacity-90 translate-x-0 translate-y-0 border-white/60"
                  : "opacity-0 -translate-x-1 -translate-y-1 border-white/20"
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r transition-all duration-500 ${
                isActive
                  ? "opacity-90 translate-x-0 translate-y-0 border-white/60"
                  : "opacity-0 translate-x-1 -translate-y-1 border-white/20"
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l transition-all duration-500 ${
                isActive
                  ? "opacity-90 translate-x-0 translate-y-0 border-white/60"
                  : "opacity-0 -translate-x-1 -translate-y-1 border-white/20"
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r transition-all duration-500 ${
                isActive
                  ? "opacity-90 translate-x-0 translate-y-0 border-white/60"
                  : "opacity-0 translate-x-1 -translate-y-1 border-white/20"
              }`}
            />

            {/* Top-Right Status Pill (appears on hover/tap) */}
            <div
              className={`absolute top-4 right-4 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[9px] font-mono uppercase tracking-[0.22em] backdrop-blur-md transition-all duration-500 ${
                isActive
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-2"
              }`}
              style={{ color: entry.accent }}
            >
              {entry.status}
            </div>

            {/* Bottom Signal Bar (appears on hover/tap) */}
            <div
              className={`absolute inset-x-4 bottom-4 flex items-center justify-between border-t border-white/15 pt-2.5 text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.2em] text-white/75 transition-all duration-500 ${
                isActive
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-2"
              }`}
            >
              <span className="truncate pr-3">{entry.fieldNote}</span>
              <span className="shrink-0 tabular-nums text-white/50">
                {entry.signal}
              </span>
            </div>
            </div>
          </div>

          {/* Editorial Caption Block */}
          <div className="mt-5 px-0.5">
            <div className="flex items-center gap-2.5">
              <span
                className="h-[1px] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  width: isActive ? "28px" : "14px",
                  backgroundColor: entry.accent,
                }}
              />
              <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#8a8a8a]">
                {entry.category}
              </span>
            </div>

            <h3
              className={`mt-2.5 text-[22px] sm:text-[26px] lg:text-[28px] font-medium leading-[1.08] tracking-[-0.03em] text-[#f2f2f2] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isActive ? "translate-x-1.5 tracking-[-0.015em] text-white" : ""
              }`}
            >
              {entry.name}
            </h3>

            <p className="mt-2.5 text-[13px] sm:text-[14px] leading-[1.65] text-[#8c8c8c] font-light max-w-[46ch] transition-colors duration-500 group-hover:text-[#b5b5b5]">
              {entry.description}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
