"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import OpeningExperience from "@/components/jeetworks/opening/opening-experience";
import WebGLGuard from "@/components/jeetworks/opening/webgl-guard";
import ProductWorlds from "@/components/jeetworks/products/product-worlds";
import CredentialVault from "@/components/jeetworks/credentials/credential-vault";
import { Menu, X } from "lucide-react";
import EngineeringUniverse from "@/components/jeetworks/engineering/engineering-universe";
import BeyondTheScreen from "@/components/jeetworks/about/beyond-the-screen";
import ProfessionalSignal from "@/components/jeetworks/signal/professional-signal";
import SignalRoom from "@/components/jeetworks/contact/signal-room";
import SiteFooter from "@/components/jeetworks/contact/site-footer";

const AtriumScene = dynamic(() => import("@/components/jeetworks/atrium-scene"), {
  ssr: false,
  loading: () => <div className="scene-fallback" aria-hidden="true" />
});

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // the background atrium is hidden behind the opening at the top of the page, so it rests there
  const [heroCovers, setHeroCovers] = useState(true);
  const [worldsCover, setWorldsCover] = useState(false);
  const [vaultCovers, setVaultCovers] = useState(false);
  const [engineeringCovers, setEngineeringCovers] = useState(false);
  const [aboutCovers, setAboutCovers] = useState(false);
  const [profileCovers, setProfileCovers] = useState(false);
  const [contactCovers, setContactCovers] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <div className="scene-layer" aria-hidden="true"><WebGLGuard><AtriumScene paused={heroCovers || worldsCover || vaultCovers || engineeringCovers || aboutCovers || profileCovers || contactCovers} /></WebGLGuard></div>
      <div className="grain" aria-hidden="true" />
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <a className="brand" href="#home" onClick={closeMenu} aria-label="JEETWORKS home">
          <span className="brand-mark">J<span>.</span></span>
          <span className="brand-name">JEETWORKS</span>
        </a>
        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"} aria-label="Main navigation">
          <a href="#work" onClick={closeMenu}>WORK <span>01</span></a>
          <a href="#credentials" onClick={closeMenu}>CREDENTIALS <span>02</span></a>
         <a href="#engineering" onClick={closeMenu}>ENGINEERING <span>03</span></a>
          <a href="#about" onClick={closeMenu}>ABOUT <span>02</span></a>
          <a href="#contact" onClick={closeMenu}>CONTACT <span>04</span></a>
        </nav>
        <a className="header-availability" href="mailto:founder@curionai.in"><i /> OPEN TO OPPORTUNITIES</a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <OpeningExperience onCoveringChange={setHeroCovers} />

      <section className="intro-strip">
        <div className="section-shell intro-inner">
          <span className="micro-label">THE PRACTICE</span>
          <p>From <strong>AI research</strong> to <strong>production systems</strong> — I work across the layers where technology becomes useful.</p>
          <span className="intro-symbol">✳</span>
        </div>
      </section>

      <ProductWorlds onCoveringChange={setWorldsCover} />

      <CredentialVault onCoveringChange={setVaultCovers} />

      <EngineeringUniverse onCoveringChange={setEngineeringCovers} />



      <BeyondTheScreen onCoveringChange={setAboutCovers} />

      <ProfessionalSignal onCoveringChange={setProfileCovers} />

      <SignalRoom onCoveringChange={setContactCovers} />

      <SiteFooter />
    </main>
  );
}
