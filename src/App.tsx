import { useEffect, useRef, useState } from "react";
import { GraduationCap } from "lucide-react";
import { Hero } from "@/components/portfolio/Hero";
import { Navigator } from "@/components/portfolio/Navigator";
import { Sections } from "@/components/portfolio/Sections";
import { CompactView } from "@/components/portfolio/CompactView";
import { PortfolioProvider, usePortfolio } from "@/components/portfolio/state";
import { gsap, prefersReducedMotion } from "@/lib/motion";

function AmbientGlow() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = glowRef.current;
    if (!el || prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const pos = { x: 50, y: 38 };
    const setX = gsap.quickTo(pos, "x", {
      duration: 0.75,
      ease: "power3.out",
      onUpdate: () => el.style.setProperty("--glow-mx", `${pos.x.toFixed(2)}%`),
    });
    const setY = gsap.quickTo(pos, "y", {
      duration: 0.75,
      ease: "power3.out",
      onUpdate: () => el.style.setProperty("--glow-my", `${pos.y.toFixed(2)}%`),
    });

    const onMove = (e: PointerEvent) => {
      setX((e.clientX / window.innerWidth) * 100);
      setY((e.clientY / window.innerHeight) * 100);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <div ref={glowRef} className="ambient-pointer-glow" aria-hidden="true" />;
}

function InitialLoader() {
  const { setLoaderDone } = usePortfolio();
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let closeTimer = 0;
    let exitTimer = 0;
    const minimumDisplay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 700);
    });
    const criticalImages = Array.from(
      document.querySelectorAll<HTMLImageElement>(
        '#main-content img[loading="eager"], #main-content img:not([loading])',
      ),
    );
    const imagesReady = Promise.all(
      criticalImages.map((image) => {
        const loaded = image.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              image.addEventListener("load", () => resolve(), { once: true });
              image.addEventListener("error", () => resolve(), { once: true });
            });
        return loaded.then(() => image.decode?.().catch(() => undefined));
      }),
    );
    const fontsReady = document.fonts?.ready.catch(() => undefined) ?? Promise.resolve();
    const resourcesReady = Promise.all([imagesReady, fontsReady]);
    const failSafe = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 2600);
    });

    void Promise.race([
      Promise.all([minimumDisplay, resourcesReady]).then(() => undefined),
      failSafe,
    ]).then(() => {
      if (cancelled) return;
      setReady(true);
      closeTimer = window.setTimeout(() => {
        setExiting(true);
        setLoaderDone(true);
      }, 280);
      exitTimer = window.setTimeout(() => setVisible(false), 520);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(closeTimer);
      window.clearTimeout(exitTimer);
    };
  }, [setLoaderDone]);

  if (!visible) return null;

  return (
    <div
      className="initial-loader"
      data-ready={ready}
      data-exiting={exiting}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="initial-loader-content">
        <div className="initial-loader-route" aria-hidden="true">
          <GraduationCap className="initial-loader-icon" strokeWidth={1.6} />
          <span className="initial-loader-track">
            <span className="initial-loader-fill" />
          </span>
          <svg
            className="initial-loader-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6.2 3.5 5.8 4.1 5.8-4.1 3.1 2.6-4.6 5.2-4.3-3-4.3 3-4.6-5.2 3.1-2.6Z" />
            <path d="m10.5 7.2 1.5-1.1 1.5 1.1-.5 2.4-1 1-1-1-.5-2.4Z" fill="var(--signal)" />
            <path d="m10.8 10.4h2.4l1.5 9.1-2.7 2-2.7-2 1.5-9.1Z" fill="var(--signal)" />
          </svg>
        </div>
        <p className="initial-loader-label">manager in making</p>
      </div>
    </div>
  );
}

function AppShell() {
  const { compact } = usePortfolio();
  if (compact) {
    return (
      <>
        <AmbientGlow />
        <main id="main-content" tabIndex={-1} className="outline-none">
          <CompactView />
        </main>
      </>
    );
  }
  return (
    <>
      <AmbientGlow />
      <InitialLoader />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navigator />
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 pb-24 outline-none lg:pb-0"
      >
        <Hero />
        <Sections />
      </main>
    </>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <AppShell />
    </PortfolioProvider>
  );
}
