"use client";

import { useEffect, useState } from "react";
import type { NavSection } from "./Navbar";

export type ModalKind =
  | null
  | "Download"
  | Exclude<NavSection, "Home">;

interface EditorialModalProps {
  modal: ModalKind;
  onClose: () => void;
  onSwitchModal: (next: ModalKind) => void;
}

type PackageOption = "Full Client" | "CMLauncher";

const PACKAGES: { name: PackageOption; spec: string; build: string }[] = [
  {
    name: "CMLauncher",
    spec: "Windows 10 / 11 (64-bit) · Auto-updates GDMO client + cm_rt.dll Runtime v62 on launch",
    build: "Server 42514 · v62",
  },
  {
    name: "Full Client",
    spec: "Windows 10 / 11 (64-bit) · DirectX 9 · Complete Pack01–03 + cm_rt.dll + Native Voice (Opus)",
    build: "v62-win64-full",
  },
];

const FEATURE_PILLARS = [
  {
    index: "01",
    title: "Rust Server 42514 Core & 9-Stat Combat Audit",
    detail:
      "253 localized English maps, Digimon Breakthrough, Digital & D-Unit Fusion, Overclock Grade 3, DATA Exchange, Exploration, Evolution Extraction, and calibrated 9-stat combat scaling.",
  },
  {
    index: "02",
    title: "6-Tier Tamer Talents (Lv.30–180) & Resonance",
    detail:
      "Permanent Fury, Mastery, Piercer, and Bastion lines with Pure 12/12 and proportional Hybrid Build Resonance, plus an in-game bilingual (ID/EN) Visual Damage & Progression Guide.",
  },
  {
    index: "03",
    title: "Native cm_rt.dll Voice Chat, Auto Farm & QoL",
    detail:
      "Built-in WASAPI + libopus UDP Voice Chat (Party, Guild, Near & 32 Custom Rooms like DATS Lounge), priority-queued Auto Farm & Auto Potion (F9), Guild Finder (F7), and 0.5s FPS/Ping HUD (F6).",
  },
  {
    index: "04",
    title: "Portable VIP Suite & Daily Check Events",
    detail:
      "Master Membership Portable Data Summon, Digital Draw, and Megaphone, official KST Daily Check rewards, real-time Exchange & Trade Center sync, and starter Redeem Code CHRONICLE.",
  },
];

const WORLD_TIERS = [
  {
    tier: "F1–F2 · Lv.50–120",
    name: "Holy Beasts & Odaiba",
    detail:
      "Entry through Mid progression across Silver Lake, Four Holy Beasts (Easy–Hard), SkullMeramon, and Huanglongmon Normal.",
  },
  {
    tier: "F3 · Lv.120–140",
    name: "Verdandi, FDN Hard & Royal Base",
    detail:
      "153-quest Verdandi Terminal chain (X-Program zone), Royal Base 3-difficulty raids, Colosseum, and Void encounters.",
  },
  {
    tier: "F4 · Lv.140–180",
    name: "Arena 180 & Dungeon Masters",
    detail:
      "High-DEF endgame gauntlets tuned for SSS+ & U rosters (Omegamon X, AOX, X7SM) with 50–60% Ignore DEF targets.",
  },
  {
    tier: "F5 · Lv.170–180",
    name: "Apex Sanctuary & Mythic Raids",
    detail:
      "Belphemon, Barbamon, Armageddemon, and ZeedMillenniummon <Time Destroyer> featuring 1.8M–5.0M raw boss skills.",
  },
];

export default function EditorialModal({
  modal,
  onClose,
  onSwitchModal,
}: EditorialModalProps) {
  const [selectedPackage, setSelectedPackage] =
    useState<PackageOption>("CMLauncher");
  const [downloadState, setDownloadState] = useState<
    "idle" | "preparing" | "ready"
  >("idle");
  const [contactEmail, setContactEmail] = useState("");
  const [contactNote, setContactNote] = useState("");
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    setDownloadState("idle");
    setContactSent(false);
  }, [modal]);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal, onClose]);

  if (!modal) return null;

  const startDownload = () => {
    setDownloadState("preparing");
    window.setTimeout(() => {
      setDownloadState("ready");
    }, 900);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim()) return;
    setContactSent(true);
    setContactEmail("");
    setContactNote("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={modal}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-editorial-in max-h-[88vh] overflow-y-auto w-full max-w-[660px] rounded-2xl border border-white/15 bg-[#050505] p-6 sm:p-9 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-5 bg-[#a8743e]" />
            <h2 className="text-xs uppercase tracking-[0.18em] text-[#dcdcdc]">
              PROJECT C: Chronicle Masters · {modal}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs uppercase tracking-[0.14em] text-neutral-500 transition-colors hover:text-white"
          >
            Close [Esc]
          </button>
        </div>

        {modal === "Download" && (
          <div className="mt-6 space-y-6">
            <div>
              <p className="text-lg font-medium tracking-[-0.02em] text-[#e5e5e5]">
                Windows Client &amp; Native Runtime
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#7d7d7d]">
                Powered by Server 42514 Rust and native cm_rt.dll (Runtime Patch
                v62). Use starter Redeem Code{" "}
                <span className="font-mono text-[#a8743e]">CHRONICLE</span>{" "}
                in-game to claim starter rewards via Mail.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PACKAGES.map((p) => {
                const active = selectedPackage === p.name;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setSelectedPackage(p.name);
                      setDownloadState("idle");
                    }}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? "border-white bg-white/[0.06]"
                        : "border-white/10 bg-black hover:border-white/30"
                    }`}
                  >
                    <div className="text-sm font-medium text-white">
                      {p.name}
                    </div>
                    <div className="mt-1 text-[11px] font-mono text-neutral-500">
                      {p.build}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-white/10 bg-black p-4 text-xs text-neutral-400">
              {PACKAGES.find((p) => p.name === selectedPackage)?.spec}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <button
                type="button"
                onClick={() => onSwitchModal("Features")}
                className="text-xs text-neutral-400 transition-colors hover:text-white"
              >
                Explore Server Features →
              </button>
              <button
                type="button"
                onClick={startDownload}
                className="rounded-full bg-white px-6 py-3 text-xs font-medium text-black transition-colors hover:bg-neutral-200"
              >
                {downloadState === "idle" && `Download ${selectedPackage} →`}
                {downloadState === "preparing" && "Preparing package…"}
                {downloadState === "ready" &&
                  `Ready · ${selectedPackage} Queued`}
              </button>
            </div>
          </div>
        )}

        {modal === "Features" && (
          <div className="mt-6 space-y-6">
            <p className="text-sm leading-relaxed text-[#8a8a8a]">
              Engineered in Rust (dmo-server) paired with our custom native
              DirectX 9 client runtime (cm_rt.dll v62) for low-latency combat,
              built-in voice, and seamless modern QoL.
            </p>
            <div className="divide-y divide-white/10 border-y border-white/10">
              {FEATURE_PILLARS.map((item) => (
                <div key={item.index} className="py-4 flex gap-4">
                  <span className="text-[11px] font-mono tracking-[0.14em] text-[#a8743e] pt-0.5">
                    {item.index}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-[#e5e5e5]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#7d7d7d]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onSwitchModal("Download")}
                className="rounded-full bg-white px-6 py-3 text-xs font-medium text-black transition-colors hover:bg-neutral-200"
              >
                Download Client →
              </button>
            </div>
          </div>
        )}

        {modal === "Worlds" && (
          <div className="mt-6 space-y-5">
            <p className="text-sm leading-relaxed text-[#8a8a8a]">
              Explore 253 localized maps across 5 calibrated progression tiers—from
              Silver Lake and Four Holy Beasts to Verdandi Terminal, Royal Base,
              Arena 180, and T5 Apex Sanctuary raids.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WORLD_TIERS.map((realm) => (
                <div
                  key={realm.name}
                  className="rounded-xl border border-white/10 bg-black p-4"
                >
                  <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#a8743e]">
                    {realm.tier}
                  </span>
                  <h3 className="mt-2 text-sm font-medium text-white">
                    {realm.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                    {realm.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {modal === "About" && (
          <div className="mt-6 space-y-4">
            <p className="text-base font-medium tracking-[-0.02em] text-[#e5e5e5]">
              PROJECT C: Chronicle Masters
            </p>
            <p className="text-xs leading-relaxed text-[#8a8a8a]">
              Chronicle Masters is a custom-engineered Server 42514 Rust game
              server paired with a native C++ client runtime (cm_rt.dll) and
              Content Studio pipeline. Built for both veteran tamers pushing T5
              Apex Sanctuary raids and fresh players leveling from Silver Lake
              with modern QoL, Auto Farm, Guild Finder, and native Opus Voice
              Chat.
            </p>
            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => onSwitchModal("Download")}
                className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-black hover:bg-neutral-200"
              >
                Download →
              </button>
              <button
                type="button"
                onClick={() => onSwitchModal("Features")}
                className="rounded-full border border-white/25 px-5 py-2.5 text-xs text-neutral-200 hover:border-white"
              >
                Features →
              </button>
            </div>
          </div>
        )}

        {modal === "Contact" && (
          <div className="mt-6 space-y-5">
            {contactSent ? (
              <div className="rounded-xl border border-white/15 bg-black p-5 text-xs text-neutral-300">
                Transmission logged. Our Chronicle Masters staff will respond to
                your dispatch shortly.
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                    Email or Discord Handle
                  </label>
                  <input
                    type="text"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="tamer@chroniclemasters.net"
                    className="mt-2 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-600 focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                    Message
                  </label>
                  <textarea
                    rows={3}
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                    placeholder="Bug report, guild inquiry, or server feedback..."
                    className="mt-2 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-600 focus:border-white focus:outline-none"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-full bg-white px-6 py-2.5 text-xs font-medium text-black hover:bg-neutral-200"
                  >
                    Send Dispatch →
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
