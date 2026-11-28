export interface ArchetypeTalent {
  passiveName: string;
  passiveDesc: string;
  activeName: string;
  activeDesc: string;
  synergy: string;
  stats: Record<string, number>;
}

export interface ArchetypeCard {
  id: string;
  code: string;
  name: string;
  role: string;
  tagline: string;
  description: string;
  traits: string[];
  talent: ArchetypeTalent;
  accent: string;
  image: string;
}

export const ARCHETYPE_CARDS: ArchetypeCard[] = [
  {
    id: "fury",
    code: "TAL-01",
    name: "FURY",
    role: "BASIC ATTACK DPS",
    tagline: "Basic Main Damage +96% · Pure Fury 12/12",
    description:
      "Built around 1.60x AT baseline scaling and relentless basic-attack tempo. Ideal for fast-AS Digimon (1.9–2.0s) clearing T1–T4 encounters with sustained critical pressure.",
    traits: ["Normal Attack +25%", "Crit Rate +35%", "AS +11% · CD +30%"],
    talent: {
      passiveName: "Savage Fang → Bloodlust Frenzy (Lv.30–150)",
      passiveDesc:
        "Stacks Normal Attack +25%, Critical Rate +35%, Attack Speed +6%, and Critical Damage +30% across Lv.30 [A] to Lv.150 [SSS+] milestones.",
      activeName: "Apex Berserker & Fury Resonance (Lv.180 U)",
      activeDesc:
        "Unlocks Final Damage +6%, Attack Speed +5%, and Pure Fury 12/12 Build Resonance (+96.00% Basic Main Damage).",
      synergy:
        "Best paired with 1.9–2.0s AS Digimon such as Belphemon RM, Beelzemon RM, or DarknessBagramon.",
      stats: { Offense: 98, Defense: 54, Mobility: 88, Control: 58 },
    },
    accent: "#e04832",
    image: "/images/cards/fury.jpg",
  },
  {
    id: "hybrid",
    code: "TAL-02",
    name: "HYBRID",
    role: "ADAPTIVE RESONANCE",
    tagline: "Proportional Weighting · Custom Lv.30–180 Mix",
    description:
      "Blends any combination of Fury, Mastery, Piercer, and Bastion across 6 Tamer Talent tiers. Main Damage Source buffs scale proportionally to your exact build ratio.",
    traits: ["Proportional Resonance", "Raid Flex", "Custom 6-Tier Mix"],
    talent: {
      passiveName: "Proportional Build Resonance (12-Weight Pool)",
      passiveDesc:
        "Distributes Main Damage Source buffs by weight (e.g., Mastery 50% / Piercer 33% / Fury 17%) into simultaneous Basic, Skill, and Precision damage scaling.",
      activeName: "Hybrid DPS + Piercer / Bastion Split",
      activeDesc:
        "Pair Fury or Mastery (Lv.30–90) with Piercer (Lv.120–180) for Ignore DEF +30% and HT +1.2k against high-DEF Arena 180 and Dungeon Masters bosses.",
      synergy:
        "Recommended for T4 Endgame & T5 Apex Sanctuary raids requiring both armor penetration and survivability.",
      stats: { Offense: 86, Defense: 78, Mobility: 84, Control: 88 },
    },
    accent: "#e6b84c",
    image: "/images/cards/hybrid.jpg",
  },
  {
    id: "mastery",
    code: "TAL-03",
    name: "MASTERY",
    role: "SKILL BURST DPS",
    tagline: "Skill Main Damage +24% · Pure Mastery 12/12",
    description:
      "Engineered for high skill-power Digimon (200k–700k+). Compresses skill cooldowns, amplifies Memory multipliers, and boosts Attribute and Element resonance.",
    traits: ["CDR -12%", "Skill Memory +22%", "Attr / Elem +15%"],
    talent: {
      passiveName: "Quick Cast → Overcharged Core (Lv.30–150)",
      passiveDesc:
        "Grants Skill Cooldown -12%, Max DS +15%, Skill DS Cost -15%, Attribute & Element Damage +15%, and Skill Memory Mult +14%.",
      activeName: "Grand Sovereign & Mastery Resonance (Lv.180 U)",
      activeDesc:
        "Unlocks Final Damage +6%, Skill Memory Mult +8%, and Pure Mastery 12/12 Build Resonance (+24.00% Skill Main Damage).",
      synergy:
        "Top choice for Shoutmon X7 Superior Mode, Imperialdramon PM, and Omegamon Merciful Mode.",
      stats: { Offense: 94, Defense: 72, Mobility: 76, Control: 90 },
    },
    accent: "#d4b46a",
    image: "/images/cards/mastery.jpg",
  },
  {
    id: "piercer",
    code: "TAL-04",
    name: "PIERCER",
    role: "IGNORE DEF & HIT",
    tagline: "Precision Main Dmg +18% (+18% vs High DEF)",
    description:
      "Cuts through endgame raid armor in Arena 180, Dungeon Masters, and Sanctuary. Combines up to 40% Ignore DEF with flat Hit Rate (HT) and Normal Hit scaling.",
    traits: ["Ignore DEF +40%", "Hit Rate +2,400", "Normal Hit +18%"],
    talent: {
      passiveName: "Armor Break → Void Penetrator (Lv.30–150)",
      passiveDesc:
        "Stacks Ignore DEF +28%, Hit Rate +2,400, Normal Hit +8%, and Attack (AT) +5% across Lv.30 [A] through Lv.150 [SSS+] milestones.",
      activeName: "Absolute Pierce & Piercer Resonance (Lv.180 U)",
      activeDesc:
        "Unlocks Ignore DEF +12%, Normal Hit +10%, and Pure Piercer 12/12 Precision Main Damage (+18%, +18% vs High DEF).",
      synergy:
        "Essential for reaching 50–60% Ignore DEF thresholds in Arena 180 and T5 Apex Sanctuary.",
      stats: { Offense: 92, Defense: 62, Mobility: 90, Control: 74 },
    },
    accent: "#d64045",
    image: "/images/cards/piercer.jpg",
  },
  {
    id: "bastion",
    code: "TAL-05",
    name: "BASTION",
    role: "TANK & SUSTAIN",
    tagline: "Fortitude +18% HP/DE Scale · Dmg Taken -6%",
    description:
      "Anchors T4–T5 Apex raids against 1.8M–5.0M raw boss skills. Stacks Max HP, Defense, Block, Healing Received, and Boss Skill Damage Taken reduction.",
    traits: ["Max HP +30%", "Boss Skill Dmg -10%", "DE +12% · BL +8%"],
    talent: {
      passiveName: "Vitality Core → Immortal Blessing (Lv.30–150)",
      passiveDesc:
        "Grants Max HP +20%, Defense +12%, Block +8%, Evasion +15%, Damage Taken -5%, and Healing Received +10%.",
      activeName: "Unbreakable Titan & Bastion Resonance (Lv.180 U)",
      activeDesc:
        "Unlocks Boss Skill Dmg Taken -10%, Max HP +10%, and Pure Bastion 12/12 Fortitude (+18% HP/DE Scale, Dmg Taken -6%).",
      synergy:
        "Ideal for ZeedMillenniummon (U), Huanglongmon (Shin), and surviving T5 Sanctuary wipe mechanics.",
      stats: { Offense: 72, Defense: 99, Mobility: 58, Control: 94 },
    },
    accent: "#8b7ce8",
    image: "/images/cards/bastion.jpg",
  },
];
