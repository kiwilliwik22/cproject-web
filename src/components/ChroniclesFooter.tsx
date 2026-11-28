"use client";

import type { NavSection } from "./Navbar";

interface ChroniclesFooterProps {
  onSelectNav: (section: NavSection) => void;
  onOpenDownload: () => void;
}

const FOOTER_NAV: NavSection[] = ["Home", "Features", "Worlds", "About", "Contact"];

const SOCIAL_LINKS = [
  { label: "Discord", href: "https://discord.com" },
  { label: "YouTube", href: "https://youtube.com" },
  { label: "X / Twitter", href: "https://x.com" },
  { label: "Instagram", href: "https://instagram.com" },
];

export default function ChroniclesFooter({
  onSelectNav,
  onOpenDownload,
}: ChroniclesFooterProps) {
  const handleNavClick = (section: NavSection) => {
    onSelectNav(section);
    if (section === "Home" && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer
      aria-label="Chronicle Masters Archive Footer"
      className="relative w-full bg-[#000000] text-white overflow-hidden border-t border-white/10"
    >
      {/* Subtle bottom horizon light wash — restrained, art-book quiet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 opacity-[0.06]"
        style={{
          background:
            "radial-gradient(ellipse 65% 80% at 50% 100%, rgba(168,116,62,0.7) 0%, rgba(0,0,0,0) 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-10 md:px-12 lg:px-16 pt-20 sm:pt-28 lg:pt-36 pb-10 sm:pb-12">
        {/* Top Colophon Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-[10px] font-mono uppercase tracking-[0.26em] text-[#555555] pb-14 sm:pb-20">
          <span>Colophon · Final Plate</span>
          <span className="text-[#a8743e]/75">
            SERVER 42514 RUST · RUNTIME v62
          </span>
        </div>

        {/* Art-Book Editorial Middle Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 lg:gap-12 pb-20 sm:pb-28 lg:pb-36">
          {/* Brand Statement */}
          <div className="md:col-span-5 lg:col-span-5">
            <div className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#6a6a6a] mb-5">
              Statement
            </div>
            <p className="text-[17px] sm:text-[19px] lg:text-[21px] font-light leading-[1.55] tracking-[-0.015em] text-[#dcdcdc] max-w-[34ch]">
              Chronicle Masters—a custom Rust 42514 Digital World engineered
              with native voice, 6-tier Tamer Talents, and calibrated endgame
              raids.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={onOpenDownload}
                className="group inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#a8743e] transition-colors duration-300 hover:text-[#e2b07a] focus:outline-none"
              >
                <span>Download CMLauncher</span>
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="Footer Navigation"
            className="md:col-span-3 md:col-start-7 lg:col-span-3 lg:col-start-7"
          >
            <div className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#6a6a6a] mb-5">
              Index
            </div>
            <ul className="space-y-3">
              {FOOTER_NAV.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className="group inline-flex items-center gap-2 text-[14px] font-light tracking-[0.01em] text-[#9b9b9b] transition-colors duration-200 hover:text-white focus:outline-none"
                  >
                    <span className="h-[1px] w-0 bg-[#a8743e] transition-all duration-300 group-hover:w-4" />
                    <span>{item}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Social Links */}
          <div className="md:col-span-3 lg:col-span-3">
            <div className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#6a6a6a] mb-5">
              Community
            </div>
            <ul className="space-y-3">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-center gap-2 text-[14px] font-light tracking-[0.01em] text-[#9b9b9b] transition-colors duration-200 hover:text-white"
                  >
                    <span>{social.label}</span>
                    <span
                      aria-hidden="true"
                      className="text-[11px] text-[#555555] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#a8743e]"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Monumental Oversized Art-Book Wordmark */}
        <div className="border-t border-white/10 pt-10 sm:pt-14 pb-8 sm:pb-10">
          <div
            aria-label="CHRONICLES"
            className="select-none text-center font-medium uppercase leading-[0.82] tracking-[-0.06em] text-[#f4f4f4]"
            style={{
              fontSize: "clamp(2.85rem, 13.6vw, 15.2rem)",
            }}
          >
            CHRONICLES
          </div>
        </div>

        {/* Minimal Copyright & Edition Line */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/[0.06] text-[10px] font-mono uppercase tracking-[0.22em] text-[#525252]">
          <span>© 2026 PROJECT C: CHRONICLE MASTERS. ALL RIGHTS RESERVED.</span>
          <span>SERVER 42514 RUST · CM_RT v62</span>
        </div>
      </div>
    </footer>
  );
}
