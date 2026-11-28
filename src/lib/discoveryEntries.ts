export type DiscoveryEntryId =
  | "alphamon"
  | "infinity-spire"
  | "beelzemon"
  | "azure-data-sea"
  | "machinedramon";

export interface DiscoveryEntry {
  id: DiscoveryEntryId;
  catalogId: string;
  name: string;
  category: string;
  description: string;
  fieldNote: string;
  coordinates: string;
  signal: string;
  status: string;
  image: string;
  imageAlt: string;
  accent: string;
  /** Subtle hover rotation in degrees (few degrees only) */
  hoverRotateDeg: number;
  /** Parallax speed multiplier (positive = lags slightly, negative = rises faster) */
  parallaxFactor: number;
  /** Stagger reveal delay in ms */
  revealDelayMs: number;
}

export const DISCOVERY_ENTRIES: DiscoveryEntry[] = [
  {
    id: "alphamon",
    catalogId: "ARC-01",
    name: "ALPHAMON OURYUKEN AWK",
    category: "GRADE SSS+ · VACCINE / LIGHT",
    description:
      "Cornerstone T3–T4 Vaccine striker with 5,680 Base AT, 14.5k HP, and 192.6k Skill Power—leading solo and party clears from Royal Base into Arena 180.",
    fieldNote: "Royal Base 3-difficulty flow · 32 dungeon boss skills calibrated.",
    coordinates: "ROYAL BASE · T3–T4",
    signal: "AT 5,680",
    status: "GRADE SSS+",
    image: "/images/discovery/alphamon-ouryuken.jpg",
    imageAlt:
      "Alphamon Ouryuken in black-and-gold Royal Knight armor wielding the golden Ouryuken greatsword inside Royal Base",
    accent: "#a8743e",
    hoverRotateDeg: -1.4,
    parallaxFactor: 18,
    revealDelayMs: 60,
  },
  {
    id: "infinity-spire",
    catalogId: "ARC-02",
    name: "VERDANDI TERMINAL",
    category: "MAP 1700 · 153-QUEST CHAIN",
    description:
      "Full 153-quest progression corridor under active X-Program environmental debuffs, safe-zone checkpoints, and global field capture objectives.",
    fieldNote: "153/153 Verdandi quests verified · Safe-zone X-Program parity.",
    coordinates: "SECTOR 1700 · X-PROGRAM",
    signal: "253 MAPS",
    status: "VERIFIED",
    image: "/images/discovery/verdandi-terminal.jpg",
    imageAlt:
      "Verdandi Terminal cybernetic canyon walkways beneath glowing crimson and cyan X-Program rings",
    accent: "#9eb9de",
    hoverRotateDeg: 1.3,
    parallaxFactor: -14,
    revealDelayMs: 140,
  },
  {
    id: "beelzemon",
    catalogId: "ARC-03",
    name: "BEELZEMON RM",
    category: "GRADE SSS · FURY TEMPO",
    description:
      "Fast 1.9–2.0s Attack Speed Virus/Dark striker engineered to chain Fury Resonance crits across Odaiba, Holy Beasts Hard, and FDN encounters.",
    fieldNote: "AS 1.9–2.0s · 139.6k Skill Power · Pure Fury 12/12 synergy.",
    coordinates: "ODAIBA · BEASTS HARD",
    signal: "AS 1.9–2.0s",
    status: "GRADE SSS",
    image: "/images/discovery/beelzemon-rm.jpg",
    imageAlt:
      "Beelzemon Blast Mode with four black wings, purple triple-eyed mask, and Positron Blaster perched above rainy Odaiba",
    accent: "#a8743e",
    hoverRotateDeg: 1.6,
    parallaxFactor: 20,
    revealDelayMs: 100,
  },
  {
    id: "azure-data-sea",
    catalogId: "ARC-04",
    name: "DATS & SILVER LAKE",
    category: "SERVER 42514 · NATIVE RUNTIME",
    description:
      "From Silver Lake's Village of Beginning to DATS Center and D-Terminal Underground—powered by built-in Opus Voice Rooms, Guild Finder, and Auto Farm.",
    fieldNote: "WASAPI + libopus 1.5.2 Voice · DATS Lounge & 32 custom rooms.",
    coordinates: "DATS LOUNGE · UDP 27033",
    signal: "RUNTIME v62",
    status: "LIVE HUB",
    image: "/images/discovery/dats-silver-lake.jpg",
    imageAlt:
      "Hexagonal DATS Center plaza archway overlooking misty pine-framed Silver Lake and glowing digital portal rings",
    accent: "#9eb9de",
    hoverRotateDeg: -1.5,
    parallaxFactor: -18,
    revealDelayMs: 180,
  },
  {
    id: "machinedramon",
    catalogId: "ARC-05",
    name: "ZEEDMILLENNIUMMON (U)",
    category: "GRADE U · APEX SANCTUARY",
    description:
      "Time Destroyer and T5 Apex Virus tank-bruiser boasting 8,065 Base AT, 20.0k HP, 614 DE, and 380k Skill Power—built for Sanctuary and Mythic Raids.",
    fieldNote: "T5 Apex Bosses · 1.8M–5.0M raw skills · Ignore DEF 60% cap.",
    coordinates: "SANCTUARY · LV.170–180",
    signal: "HP 20,000",
    status: "GRADE U",
    image: "/images/discovery/zeedmillenniummon.jpg",
    imageAlt:
      "Two-headed ZeedMillenniummon wrapped in glowing DigiCode sealing bands rising from a dark space-time vortex",
    accent: "#a8743e",
    hoverRotateDeg: 1.1,
    parallaxFactor: 14,
    revealDelayMs: 120,
  },
];
