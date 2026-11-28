"use client";

import { useEffect, useRef, useState } from "react";
import Navbar, { type NavSection } from "@/components/Navbar";
import SpatialCanvas3D from "@/components/SpatialCanvas3D";
import CursorRevealLayer from "@/components/CursorRevealLayer";
import GlobalLightningOverlay from "@/components/GlobalLightningOverlay";
import HeroStage from "@/components/HeroStage";
import ArchetypeOrbitSection from "@/components/ArchetypeOrbitSection";
import ChroniclesExhibition from "@/components/ChroniclesExhibition";
import ChroniclesDiscovery from "@/components/ChroniclesDiscovery";
import ChroniclesFooter from "@/components/ChroniclesFooter";
import EditorialModal, { type ModalKind } from "@/components/EditorialModal";

export default function HomePage() {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [activeNav, setActiveNav] = useState<NavSection>("Home");
  const [modal, setModal] = useState<ModalKind>(null);
  const [depthEnabled, setDepthEnabled] = useState(true);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  const handleSelectNav = (section: NavSection) => {
    setActiveNav(section);
    if (section === "Home") {
      setModal(null);
    } else {
      setModal(section);
    }
  };

  const handleCloseModal = () => {
    setModal(null);
    setActiveNav("Home");
  };

  const handleSwitchModal = (next: ModalKind) => {
    setModal(next);
    if (next && next !== "Download") {
      setActiveNav(next);
    }
  };

  return (
    <div className="relative w-full bg-[#000000] text-white overflow-x-clip">
      {/* Global Cursor-Following & Element-Zapping Lightning Across All Sections */}
      <GlobalLightningOverlay />

      {/* Section 1: Hero Section */}
      <section
        id="hero-section"
        className="relative flex min-h-screen w-full flex-col bg-[#000000] text-white overflow-hidden"
      >
        <SpatialCanvas3D pointerRef={pointerRef} depthEnabled={depthEnabled} />
        <CursorRevealLayer />

        <Navbar
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          onOpenDownload={() => setModal("Download")}
        />

        <HeroStage
          pointerRef={pointerRef}
          depthEnabled={depthEnabled}
          onToggleDepth={() => setDepthEnabled((prev) => !prev)}
          onOpenDownload={() => setModal("Download")}
          onOpenFeatures={() => {
            setActiveNav("Features");
            setModal("Features");
          }}
        />
      </section>

      {/* Section 2: Floating & Orbiting TCG Archetype Cards with Talent Build Flip */}
      <ArchetypeOrbitSection />

      {/* Section 3: Cinematic Scroll-Driven Storytelling Exhibition */}
      <ChroniclesExhibition />

      {/* Section 4: Chronicles Discovery — Interactive Digital Archive */}
      <ChroniclesDiscovery
        onEnterWorld={() => {
          setActiveNav("Worlds");
          setModal("Worlds");
        }}
      />

      {/* Footer: Art-Book Oversized Typographic Colophon */}
      <ChroniclesFooter
        onSelectNav={handleSelectNav}
        onOpenDownload={() => setModal("Download")}
      />

      <EditorialModal
        modal={modal}
        onClose={handleCloseModal}
        onSwitchModal={handleSwitchModal}
      />
    </div>
  );
}
