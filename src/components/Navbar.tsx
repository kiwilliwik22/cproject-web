"use client";

import { useState } from "react";

export type NavSection = "Home" | "Features" | "Worlds" | "About" | "Contact";

interface NavbarProps {
  activeNav: NavSection;
  onSelectNav: (section: NavSection) => void;
  onOpenDownload: () => void;
}

const NAV_ITEMS: NavSection[] = ["Home", "Features", "Worlds", "About", "Contact"];

export default function Navbar({
  activeNav,
  onSelectNav,
  onOpenDownload,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (item: NavSection) => {
    onSelectNav(item);
    setMobileOpen(false);
  };

  return (
    <header className="relative z-30 w-full px-6 sm:px-8 md:px-10 lg:px-12 pt-5 pb-4">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4">
        {/* Left Wordmark — matches reference left logo weight & position */}
        <button
          type="button"
          onClick={() => handleNavClick("Home")}
          className="text-left text-[19px] sm:text-[21px] font-normal tracking-[-0.04em] text-white transition-opacity hover:opacity-80 focus:outline-none"
          aria-label="PROJECT C: Chronicles Home"
        >
          project<span className="font-light text-neutral-400 ml-1">c</span>
        </button>

        {/* Center Navigation — matches reference 5-link centered bar with warm underline */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 lg:gap-11"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`relative pb-1.5 text-[12px] lg:text-[13px] tracking-[0.01em] transition-colors duration-200 ${
                  isActive
                    ? "text-[#e5e5e5]"
                    : "text-[#6e6e6e] hover:text-[#d4d4d4]"
                }`}
              >
                {item}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-[1px] bg-[#a8743e] transition-opacity duration-200 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right Primary CTA + Mobile Trigger — matches reference solid white rectangle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenDownload}
            className="group inline-flex items-center gap-2 rounded-full bg-white px-5 sm:px-7 py-2.5 sm:py-3 text-[11px] sm:text-[12px] font-medium tracking-[0.01em] text-black transition-all duration-200 hover:bg-[#e8e8e8] active:scale-[0.98]"
          >
            <span>Download</span>
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-xl border border-white/15 text-neutral-300 transition-colors hover:border-white/40 hover:text-white"
          >
            <span className="sr-only">Menu</span>
            <div className="flex flex-col gap-1.5 w-4">
              <span
                className={`block h-[1px] bg-current transition-transform duration-200 ${
                  mobileOpen ? "translate-y-[3.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[1px] bg-current transition-transform duration-200 ${
                  mobileOpen ? "-translate-y-[3.5px] -rotate-45" : ""
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden mt-4 border-t border-white/10 bg-black/95 pt-4 pb-3 backdrop-blur-md">
          <nav aria-label="Mobile Primary" className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`flex items-center justify-between py-1.5 text-left text-sm transition-colors ${
                    isActive ? "text-white" : "text-neutral-500 hover:text-neutral-200"
                  }`}
                >
                  <span>{item}</span>
                  {isActive && (
                    <span className="h-[1px] w-6 bg-[#a8743e]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
