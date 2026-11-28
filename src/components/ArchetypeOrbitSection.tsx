"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ARCHETYPE_CARDS } from "@/lib/archetypeCards";

const HEX_TO_RGB: Record<string, string> = {
  "#e04832": "224, 72, 50",
  "#e6b84c": "230, 184, 76",
  "#d4b46a": "212, 180, 106",
  "#d64045": "214, 64, 69",
  "#8b7ce8": "139, 124, 232",
};

export default function ArchetypeOrbitSection() {
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hoveredRef = useRef<number | null>(null);
  const hoverTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const closeTimerRef = useRef<number | null>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [flightOrigin, setFlightOrigin] = useState<{
    dx: number;
    dy: number;
    scale: number;
    rotY: number;
  }>({ dx: 0, dy: 24, scale: 0.48, rotY: 0 });
  const selectedRef = useRef<number | null>(null);
  const cardTiltYRef = useRef<number[]>(ARCHETYPE_CARDS.map(() => 0));

  useEffect(() => {
    selectedRef.current = selectedIdx;
  }, [selectedIdx]);

  const computeOriginTransform = useCallback((idx: number) => {
    const el = cardRefs.current[idx];
    if (!el || typeof window === "undefined") {
      return { dx: 0, dy: 24, scale: 0.48, rotY: 0 };
    }
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const targetW = Math.min(vw - 32, 462);
    const dx = rect.left + rect.width * 0.5 - vw * 0.5;
    const dy = rect.top + rect.height * 0.5 - vh * 0.5;
    const scale = Math.max(0.28, Math.min(0.85, rect.width / Math.max(targetW, 1)));
    const rotY = cardTiltYRef.current[idx] ?? 0;
    return { dx, dy, scale, rotY };
  }, []);

  const openCardModal = useCallback(
    (idx: number, keepFlip = false) => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setFlightOrigin(computeOriginTransform(idx));
      setModalOpen(false);
      setSelectedIdx(idx);
      setIsFlipped(keepFlip);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setModalOpen(true));
      });
    },
    [computeOriginTransform]
  );

  const closeCardModal = useCallback(() => {
    if (selectedRef.current !== null) {
      setFlightOrigin(computeOriginTransform(selectedRef.current));
    }
    setIsFlipped(false);
    setModalOpen(false);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setSelectedIdx(null);
      closeTimerRef.current = null;
    }, 560);
  }, [computeOriginTransform]);

  const toggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCardModal();
      if (e.key === "ArrowRight")
        setSelectedIdx((i) => (i === null ? 0 : (i + 1) % ARCHETYPE_CARDS.length));
      if (e.key === "ArrowLeft")
        setSelectedIdx((i) =>
          i === null ? 0 : (i - 1 + ARCHETYPE_CARDS.length) % ARCHETYPE_CARDS.length
        );
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggleFlip();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, closeCardModal, toggleFlip]);

  useEffect(() => {
    let rafId = 0;
    let orbitAngle = 0;
    let orbitSpeed = 0.34;
    let prevTime = performance.now();
    const cardHover = ARCHETYPE_CARDS.map(() => 0);

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0, (now - prevTime) * 0.001));
      prevTime = now;

      const targetSpeed =
        hoveredRef.current === null && selectedRef.current === null ? 0.34 : 0;
      orbitSpeed += (targetSpeed - orbitSpeed) * 0.085;
      orbitAngle += dt * orbitSpeed;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const radiusX = vw < 640 ? vw * 0.36 : Math.min(vw * 0.34, 470);
      const radiusY = vw < 640 ? vh * 0.065 : Math.min(vh * 0.095, 86);
      const count = ARCHETYPE_CARDS.length;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const targetH = hoveredRef.current === i ? 1 : 0;
        // Slower, graceful hover rise and gentle animated return when mouse leaves
        const hoverLerp = targetH > cardHover[i] ? 0.06 : 0.042;
        cardHover[i] += (targetH - cardHover[i]) * hoverLerp;
        const hVal = cardHover[i];

        const theta = orbitAngle + (i / count) * Math.PI * 2;
        const x = Math.cos(theta) * radiusX;
        const depth = Math.sin(theta);
        // Slow levitating bob while pointed, smoothly returning to orbit baseline on leave
        const floatBob = Math.sin(now * 0.0026 + i * 1.3) * 7.5 * hVal;
        const floatSway = Math.cos(now * 0.0021 + i) * 1.4 * hVal;
        const y = depth * radiusY - hVal * 20 + floatBob;

        const baseScale = 0.72 + ((depth + 1) * 0.5) * 0.34;
        const hoverTargetScale = Math.max(baseScale, 1.04) * 1.09;
        const scale = baseScale + (hoverTargetScale - baseScale) * hVal;

        const baseOpacity = 0.42 + ((depth + 1) * 0.5) * 0.58;
        const isInFocusedView = selectedRef.current === i;
        const opacity = isInFocusedView ? 0 : baseOpacity + (1 - baseOpacity) * hVal;

        const baseTiltY = -Math.cos(theta) * 18;
        const microY = hoverTiltRef.current.x * 10 * hVal;
        const microX = -hoverTiltRef.current.y * 8 * hVal;
        const tiltY = baseTiltY * (1 - hVal * 0.85) + microY;
        cardTiltYRef.current[i] = tiltY;
        const zIndex = hVal > 0.2 ? 40 : Math.round(10 + (depth + 1) * 10);

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(
          1
        )}px), calc(-50% + ${y.toFixed(
          1
        )}px), 0) perspective(900px) rotateX(${microX.toFixed(
          1
        )}deg) rotateY(${tiltY.toFixed(1)}deg) rotateZ(${floatSway.toFixed(
          2
        )}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      }
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const selectedCard = selectedIdx !== null ? ARCHETYPE_CARDS[selectedIdx] : null;

  return (
    <>
      <section
        id="archetype-orbit-section"
        aria-label="Chronicles Archetype Cards"
        className="relative z-[8] w-full h-[210vh] pointer-events-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[#000000]"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(168,116,62,0.08) 0%, rgba(92,168,255,0.04) 42%, rgba(0,0,0,0) 74%)",
          }}
        />

        <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-6 py-8 sm:px-10">
          <div className="relative z-30 mx-auto flex w-full max-w-[1480px] items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-6 bg-[#a8743e]" />
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#d4b089]">
                Chronicles · Talent Deck Orbit
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#787878]">
              {hoveredIdx !== null
                ? "Orbit Paused · Click for Talent Info"
                : "Hover to Pause · Click for Talent"}
            </span>
          </div>

          <div className="relative flex-1 w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[72vw] max-w-[940px] h-[24vh] max-h-[210px] rounded-[100%] border border-white/[0.06]"
            />

            {ARCHETYPE_CARDS.map((card, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <button
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => {
                    hoveredRef.current = idx;
                    setHoveredIdx(idx);
                  }}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    hoverTiltRef.current.x =
                      ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                    hoverTiltRef.current.y =
                      ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                  }}
                  onMouseLeave={() => {
                    hoveredRef.current = null;
                    hoverTiltRef.current.x = 0;
                    hoverTiltRef.current.y = 0;
                    setHoveredIdx(null);
                  }}
                  onFocus={() => {
                    hoveredRef.current = idx;
                    setHoveredIdx(idx);
                  }}
                  onBlur={() => {
                    hoveredRef.current = null;
                    setHoveredIdx(null);
                  }}
                  onClick={() => openCardModal(idx, false)}
                  aria-label={`Inspect ${card.name} — ${card.role}`}
                  data-highlight-rgb={HEX_TO_RGB[card.accent] ?? "168, 116, 62"}
                  className="pointer-events-auto group absolute left-1/2 top-1/2 w-[156px] sm:w-[189px] md:w-[211px] text-left focus:outline-none will-change-transform cursor-pointer"
                >
                  <div
                    className="relative overflow-hidden rounded-[10px] p-[5px] transition-all duration-300 ease-out"
                    style={{
                      background: `linear-gradient(145deg, ${card.accent}cc 0%, #1b1b1f 32%, #0a0a0d 68%, ${card.accent}aa 100%)`,
                      boxShadow: isHovered
                        ? `0 24px 54px rgba(0,0,0,0.92), 0 0 28px ${card.accent}66`
                        : "0 18px 38px rgba(0,0,0,0.85)",
                    }}
                  >
                    <div className="relative flex flex-col overflow-hidden rounded-[7px] border border-white/15 bg-[#08080a]">
                      <div className="flex items-center justify-between border-b border-white/10 bg-black/90 px-2.5 py-1.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-1.5 w-1.5 rotate-45"
                            style={{ backgroundColor: card.accent }}
                          />
                          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] text-white">
                            {card.name}
                          </span>
                        </div>
                        <span className="text-[8px] font-mono tracking-[0.12em] text-neutral-400">
                          {card.code}
                        </span>
                      </div>

                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-black">
                        <img
                          src={card.image}
                          alt={card.name}
                          draggable={false}
                          className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105 select-none"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                          style={{
                            background:
                              "linear-gradient(125deg, transparent 22%, rgba(255,255,255,0.16) 48%, transparent 64%)",
                          }}
                        />
                      </div>

                      <div className="border-t border-white/10 bg-[#0b0b0e] px-2.5 py-2">
                        <div className="flex items-center justify-between">
                          <span
                            className="text-[8px] font-semibold uppercase tracking-[0.16em]"
                            style={{ color: card.accent }}
                          >
                            {card.role}
                          </span>
                          <span className="text-[8px] uppercase tracking-[0.12em] text-neutral-400 group-hover:text-white transition-colors">
                            Talent →
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[9px] text-neutral-400">
                          {card.tagline}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="relative z-30 mx-auto flex w-full max-w-[1480px] items-center justify-between border-t border-white/[0.07] pt-3 text-[9px] uppercase tracking-[0.2em] text-[#555555]">
            <span>5 Talents · TCG Chronicle Deck</span>
            <span>Scroll to Enter Exhibition ↓</span>
          </div>
        </div>
      </section>

      {/* Smooth Enter & Exit Popped Vertical TCG Card Modal with 3D Talent Build Flip */}
      {selectedCard && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 transition-all duration-500 ease-out ${
            modalOpen
              ? "bg-black/86 backdrop-blur-md pointer-events-auto"
              : "bg-black/0 backdrop-blur-none pointer-events-none"
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedCard.name} Archetype Card`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCardModal();
          }}
        >
          <div
            className="relative flex w-full max-w-[462px] flex-col items-center will-change-transform"
            style={{
              transition:
                "transform 580ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease-out",
              opacity: modalOpen ? 1 : 0.88,
              transform: modalOpen
                ? "translate3d(0px, 0px, 0) perspective(1200px) rotateY(0deg) scale(1)"
                : `translate3d(${flightOrigin.dx.toFixed(1)}px, ${flightOrigin.dy.toFixed(1)}px, 0) perspective(1200px) rotateY(${flightOrigin.rotY.toFixed(1)}deg) scale(${flightOrigin.scale.toFixed(3)})`,
            }}
          >
            <div
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                toggleFlip();
              }}
              className="relative w-full cursor-pointer overflow-hidden rounded-[14px] p-[6px]"
              style={{
                perspective: "1200px",
                background: `linear-gradient(145deg, ${selectedCard.accent}ee 0%, #24242b 35%, #0b0b0e 68%, ${selectedCard.accent}cc 100%)`,
                boxShadow: `0 30px 90px rgba(0,0,0,0.95), 0 0 44px ${selectedCard.accent}44`,
              }}
            >
              <div
                className="relative w-full transition-transform duration-500 ease-out"
                style={{
                  transformStyle: "preserve-3d",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* FRONT FACE: Full Vertical Artwork + Description Inside Image */}
                <div
                  className="relative aspect-[2/3] w-full overflow-hidden rounded-[10px] border border-white/20 bg-black"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  <img
                    src={selectedCard.image}
                    alt={selectedCard.name}
                    draggable={false}
                    className="h-full w-full object-cover object-top select-none"
                  />

                  <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/85 via-black/45 to-transparent px-4 pt-3.5 pb-8">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rotate-45"
                        style={{ backgroundColor: selectedCard.accent }}
                      />
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-200">
                        {selectedCard.code} · {selectedCard.role}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        closeCardModal();
                      }}
                      className="border border-white/20 bg-black/70 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-neutral-200 transition-colors hover:border-white hover:text-white"
                    >
                      Close [Esc]
                    </button>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent px-5 pt-20 pb-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-2xl font-semibold tracking-[0.08em] text-white">
                        {selectedCard.name}
                      </h3>
                      <span
                        className="text-[10px] font-medium uppercase tracking-[0.18em]"
                        style={{ color: selectedCard.accent }}
                      >
                        {selectedCard.role}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                      {selectedCard.tagline}
                    </p>
                    <p className="mt-3 text-[12.5px] leading-[1.6] text-neutral-200">
                      {selectedCard.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {selectedCard.traits.map((trait) => (
                        <span
                          key={trait}
                          className="border border-white/15 bg-black/75 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-neutral-200"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* BACK FACE: 3D Flipped Talent Build Breakdown */}
                <div
                  className="absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-[10px] border border-white/20 bg-[#07070a] p-5 text-left"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rotate-45"
                          style={{ backgroundColor: selectedCard.accent }}
                        />
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-300">
                          {selectedCard.code} · TALENT BUILD
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          closeCardModal();
                        }}
                        className="border border-white/20 bg-black/70 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-neutral-300 hover:border-white hover:text-white"
                      >
                        Close [Esc]
                      </button>
                    </div>

                    <h3 className="mt-3 text-xl font-semibold tracking-[0.08em] text-white">
                      {selectedCard.name}{" "}
                      <span
                        className="ml-1 text-[11px] font-normal uppercase tracking-[0.18em]"
                        style={{ color: selectedCard.accent }}
                      >
                        {selectedCard.role}
                      </span>
                    </h3>

                    <div className="mt-4 space-y-3">
                      <div className="border border-white/10 bg-black/70 p-3.5">
                        <div
                          className="text-[9px] uppercase tracking-[0.18em]"
                          style={{ color: selectedCard.accent }}
                        >
                          Core Passive
                        </div>
                        <div className="mt-1 text-sm font-medium text-white">
                          {selectedCard.talent.passiveName}
                        </div>
                        <p className="mt-1 text-[11.5px] leading-[1.55] text-neutral-300">
                          {selectedCard.talent.passiveDesc}
                        </p>
                      </div>

                      <div className="border border-white/10 bg-black/70 p-3.5">
                        <div
                          className="text-[9px] uppercase tracking-[0.18em]"
                          style={{ color: selectedCard.accent }}
                        >
                          Signature Active Skill
                        </div>
                        <div className="mt-1 text-sm font-medium text-white">
                          {selectedCard.talent.activeName}
                        </div>
                        <p className="mt-1 text-[11.5px] leading-[1.55] text-neutral-300">
                          {selectedCard.talent.activeDesc}
                        </p>
                      </div>

                      <div className="space-y-2.5 pt-1">
                        {Object.entries(selectedCard.talent.stats).map(([label, val]) => (
                          <div key={label} className="space-y-1">
                            <div className="flex justify-between text-[10px] uppercase tracking-[0.14em] text-neutral-400">
                              <span>{label}</span>
                              <span className="font-mono text-neutral-200">{val}</span>
                            </div>
                            <div className="h-1 w-full bg-white/10">
                              <div
                                className="h-full transition-all duration-500"
                                style={{
                                  width: `${val}%`,
                                  backgroundColor: selectedCard.accent,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-3 text-[11px] text-neutral-400">
                    <span className="uppercase tracking-[0.14em] text-neutral-500">
                      Synergy ·{" "}
                    </span>
                    {selectedCard.talent.synergy}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Controls: Prev / Flip / Next */}
            <div className="mt-4 flex w-full items-center justify-between px-1 text-[11px] uppercase tracking-[0.16em] text-neutral-400">
              <button
                type="button"
                onClick={() =>
                  setSelectedIdx((i) =>
                    i === null
                      ? 0
                      : (i - 1 + ARCHETYPE_CARDS.length) % ARCHETYPE_CARDS.length
                  )
                }
                className="transition-colors hover:text-white"
              >
                ← Prev
              </button>

              <button
                type="button"
                onClick={toggleFlip}
                className="border border-white/20 bg-black/75 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] text-neutral-200 transition-colors hover:border-white hover:text-white"
              >
                {isFlipped ? "Card Artwork ↻" : "Talent Build ↻"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedIdx((i) =>
                    i === null ? 0 : (i + 1) % ARCHETYPE_CARDS.length
                  )
                }
                className="transition-colors hover:text-white"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
