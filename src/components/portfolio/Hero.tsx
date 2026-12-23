import { useEffect, useRef, useState } from "react";
import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTENT, PERSON } from "@/lib/portfolio-data";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { Schematic } from "./Schematic";
import { scrollToSection, usePortfolio } from "./state";
import portrait from "@/assets/harisanth-portrait-transparent.webp";

export function Hero() {
  const { mode, setMode, setCompact, ready, loaderDone } = usePortfolio();
  const [resumeNotice, setResumeNotice] = useState(false);
  const root = useRef<HTMLElement>(null);
  const first = useRef(true);
  const lastMode = useRef<typeof mode>("neutral");
  const animation = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!ready || !root.current) return;
    const media = gsap.matchMedia();
    media.add(
      {
        reduce: "(prefers-reduced-motion: reduce)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      () => {
        const reduce = prefersReducedMotion();
        const q = gsap.utils.selector(root);
        const layers = q("[data-layer]");
        const show = q(`[data-layer=${mode}]`)[0] as HTMLElement | undefined;
        if (!show) return;
        const intro = first.current && mode === "neutral" && !reduce;
        const title = q("[data-intro-title]");
        animation.current?.kill();
        gsap.killTweensOf([
          ...layers,
          ...q(
            ".line-inner, [data-stagger], [data-path], [data-rule], [data-curtain]",
          ),
        ]);
        // Clear interrupted child reveals before selecting the newest scene.
        gsap.set(q(".line-inner, [data-stagger], [data-rule]"), {
          clearProps: "transform,opacity,visibility",
        });
        gsap.set(title, { clearProps: "transform,opacity,visibility" });
        if (intro) {
          gsap.set(title, {
            autoAlpha: 0,
            scale: 0.94,
            y: 12,
            transformOrigin: "50% 60%",
          });
        }
        gsap.set(q("[data-path]"), { strokeDashoffset: 0 });
        const outgoing = q(`[data-layer=${lastMode.current}]`)[0] as
          HTMLElement | undefined;
        if (first.current || reduce) {
          gsap.set(layers, { autoAlpha: 0, x: 0, y: 0 });
          gsap.set(show, { autoAlpha: 1, opacity: 1 });
        } else {
          // Keep the outgoing scene visible while the selected scene arrives.
          layers.forEach((layer) => {
            if (layer !== outgoing && layer !== show)
              gsap.set(layer, { autoAlpha: 0, x: 0, y: 0 });
          });
          gsap.set(show, {
            autoAlpha: 1,
            opacity: 0,
            x: mode === "eng" ? 8 : mode === "mgmt" ? -8 : 0,
          });
        }
        const tl = gsap.timeline({
          defaults: { ease: "power2.out", overwrite: "auto" },
        });
        animation.current = tl;
        if (first.current && !reduce) {
          tl.to(q("[data-curtain]"), { scaleY: 0, duration: 0.3 }, 0);
        } else gsap.set(q("[data-curtain]"), { scaleY: 0 });
        if (!reduce) {
          if (!first.current && outgoing) {
            tl.to(
              outgoing,
              { autoAlpha: 0, duration: 0.22, ease: "power2.out" },
              0,
            );
          }
          tl.to(
            show,
            {
              opacity: 1,
              x: 0,
              duration: first.current ? 0.28 : 0.26,
              ease: "power2.out",
            },
            first.current ? 0.08 : 0,
          );
          const staggerEls = show.querySelectorAll("[data-stagger]");
          if (staggerEls.length) {
            tl.fromTo(
              staggerEls,
              { y: 12, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.48,
                stagger: 0.055,
                ease: "expo.out",
                clearProps: "transform,opacity",
              },
              first.current ? 0.14 : 0.06,
            );
          }
          if (intro) {
            tl.to(
              title,
              {
                autoAlpha: 1,
                scale: 1,
                y: 0,
                duration: 0.62,
                ease: "expo.out",
              },
              0.18,
            );
          }
        }
        const scrollContext = gsap.context(() => {
          if (mode === "neutral" && !reduce) {
            gsap.fromTo(
              q("[data-cover-scroll]"),
              { yPercent: 0, autoAlpha: 1 },
              {
                yPercent: -7,
                autoAlpha: 0.28,
                ease: "none",
                scrollTrigger: {
                  trigger: root.current,
                  start: "top top",
                  end: "bottom top",
                  scrub: 0.4,
                },
              },
            );
          } else if (!reduce) {
            gsap.to(show.querySelectorAll(".hero-name-layer"), {
              y: -92,
              scale: 1.035,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: "bottom top",
                scrub: 0.65,
              },
            });
            gsap.to(show.querySelectorAll(".hero-portrait-eng, .hero-portrait-mgmt"), {
              y: -26,
              scale: 1.018,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: "bottom top",
                scrub: 0.65,
              },
            });
            gsap.to(show.querySelectorAll(".hero-hud"), {
              y: -18,
              autoAlpha: 0,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: "55% top",
                scrub: 0.5,
              },
            });
          }
        }, root);
        first.current = false;
        lastMode.current = mode;
        return () => {
          tl.kill();
          scrollContext.revert();
        };
      },
    );
    return () => media.revert();
  }, [mode, ready]);

  useEffect(() => {
    const el = root.current;
    if (!ready || !el || mode === "neutral") return;
    const show = el.querySelector(`[data-layer=${mode}]`) as HTMLElement | null;
    if (!show) return;

    const backChars = show.querySelectorAll(".hero-name-back .hero-char");
    const frontChars = show.querySelectorAll(".hero-name-front .hero-char");
    const allChars = [...backChars, ...frontChars];

    if (prefersReducedMotion()) {
      gsap.set(allChars, { autoAlpha: 1, y: 0 });
      return;
    }

    if (!loaderDone) {
      gsap.set(allChars, { autoAlpha: 0, y: 10 });
      return;
    }

    const typeTl = gsap.timeline({ delay: 0.08 });
    typeTl.fromTo(
      backChars,
      { autoAlpha: 0, y: 10 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.12,
        stagger: 0.072,
        ease: "power2.out",
        clearProps: "transform",
      },
      0,
    );
    typeTl.fromTo(
      frontChars,
      { autoAlpha: 0, y: 10 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.12,
        stagger: 0.072,
        ease: "power2.out",
        clearProps: "transform",
      },
      0,
    );
    return () => {
      typeTl.kill();
    };
  }, [mode, ready, loaderDone]);

  useEffect(() => {
    const el = root.current;
    if (!ready || !el || mode === "neutral" || prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const show = el.querySelector(`[data-layer=${mode}]`) as HTMLElement | null;
    if (!show) return;

    const backEls = show.querySelectorAll(".hero-mega-word, .hero-tagline");
    const portraitImgs = show.querySelectorAll(".hero-portrait img");
    const light = { x: 50, y: 42 };

    const backX = gsap.quickTo(backEls, "x", { duration: 0.7, ease: "power3.out" });
    const backY = gsap.quickTo(backEls, "y", { duration: 0.7, ease: "power3.out" });
    const imgX = gsap.quickTo(portraitImgs, "x", { duration: 0.6, ease: "power3.out" });
    const imgY = gsap.quickTo(portraitImgs, "y", { duration: 0.6, ease: "power3.out" });
    const lightX = gsap.quickTo(light, "x", {
      duration: 0.75,
      ease: "power3.out",
      onUpdate: () => el.style.setProperty("--hero-mx", `${light.x.toFixed(2)}%`),
    });
    const lightY = gsap.quickTo(light, "y", {
      duration: 0.75,
      ease: "power3.out",
      onUpdate: () => el.style.setProperty("--hero-my", `${light.y.toFixed(2)}%`),
    });

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const nx = (px - 0.5) * 2;
      const ny = (py - 0.5) * 2;

      backX(nx * -14);
      backY(ny * -8);
      imgX(nx * 18);
      imgY(ny * 10);
      lightX(px * 100);
      lightY(py * 100);
    };

    const onLeave = () => {
      backX(0);
      backY(0);
      imgX(0);
      imgY(0);
      lightX(50);
      lightY(42);
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.set([...backEls, ...portraitImgs], { clearProps: "x,y" });
      el.style.removeProperty("--hero-mx");
      el.style.removeProperty("--hero-my");
    };
  }, [mode, ready]);

  const eng = CONTENT.eng;
  const mgmt = CONTENT.mgmt;

  return (
    <section
      id="hero"
      ref={root}
      aria-label="Introduction"
      className={`portfolio-hero relative overflow-hidden ${mode === "neutral" ? "portfolio-cover" : ""}`}
    >
      {/* B.Tech circuit traces add a quiet electrical reference without a wallpaper grid. */}
      <div
        aria-hidden
        className={`absolute right-0 top-0 h-full w-px bg-signal transition-opacity duration-300 ${mode === "mgmt" ? "opacity-100" : "opacity-0"}`}
      />
      {/* axis marks (eng) */}
      <div
        aria-hidden
        className={`t-meta absolute inset-x-0 top-20 hidden justify-between px-[5vw] text-muted-foreground transition-opacity duration-300 lg:flex ${mode === "eng" ? "opacity-100" : "opacity-0"}`}
      >
        {["X 000", "X 240", "X 480", "X 720", "X 960"].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>

      {/* NEUTRAL */}
      <div
        data-layer="neutral"
        aria-hidden={mode !== "neutral"}
        inert={mode !== "neutral"}
        className="absolute inset-0 z-10"
      >
        <div className="cover-meta absolute inset-x-5 top-[38%] flex flex-wrap items-center justify-between gap-3 sm:inset-x-8 sm:gap-6 lg:inset-x-[5vw]">
          <p data-stagger className="max-w-[42ch] text-sm sm:text-base">
            Manager in the making — connecting customer insight, projects and
            people.
          </p>
          <p data-stagger className="text-right text-xs sm:text-sm">
            <a
              href={`https://${PERSON.linkedin}`}
              target="_blank"
              rel="noreferrer"
              className="link-u"
            >
              LinkedIn ↗
            </a>
            <span className="mx-3">/</span>
            {PERSON.location}
          </p>
        </div>

        <div data-cover-scroll className="absolute inset-x-0 bottom-0">
          <h1
            data-intro-title
            className="cover-title font-grotesk font-semibold text-foreground"
          >
            <span className="sr-only">Portfolio — {PERSON.name}</span>
            <span aria-hidden="true">PORTFOLIO</span>
          </h1>
        </div>
      </div>

      {/* ENGINEERING — enters from the right */}
      <div
        data-layer="eng"
        aria-hidden={mode !== "eng"}
        inert={mode !== "eng"}
        className="invisible absolute inset-0 z-10"
      >
        <div className="hero-name-layer hero-name-back" aria-hidden="true">
          <TypedWord />
        </div>
        <figure aria-hidden="true" className="hero-portrait hero-portrait-eng">
          <img
            src={portrait}
            alt=""
            width={600}
            height={754}
            loading="eager"
            decoding="async"
          />
        </figure>
        <div className="hero-name-layer hero-name-front" aria-hidden="true">
          <TypedWord outline />
        </div>
        <div className="hero-scrim hero-hud absolute inset-x-0 bottom-0 px-5 pb-6 pt-24 sm:px-8 lg:inset-y-0 lg:left-auto lg:right-[5vw] lg:flex lg:w-[min(40vw,560px)] lg:flex-col lg:justify-center lg:bg-none lg:px-0 lg:pb-0">
          <p
            data-stagger
            className="hero-hud-kicker t-meta flex items-center gap-3 text-signal"
          >
            <span className="inline-block h-px w-8 bg-signal" />
            {eng.hero.meta}
          </p>
          <h1 className="sr-only">{PERSON.name} · Engineering</h1>
          <p
            data-stagger
            className="hero-hud-lead t-body mt-6 max-w-[42ch] text-muted-foreground"
          >
            {eng.hero.summary}
          </p>
          <div
            data-stagger
            className="hero-cta-group hero-hud-actions mt-8 flex flex-wrap gap-3"
          >
            <HeroCta onClick={() => scrollToSection("about")} primary>
              Explore academics
            </HeroCta>
            <HeroCta onClick={() => setMode("mgmt")}>
              <span className="hero-cta-full">Switch to PGDM →</span>
              <span className="hero-cta-short">PGDM →</span>
            </HeroCta>
          </div>
          <HeroRightActions
            onCompact={() => setCompact(true)}
            resumeNotice={resumeNotice}
            onResume={() => {
              setResumeNotice(true);
              window.setTimeout(() => setResumeNotice(false), 3500);
            }}
          />
          <a href="#about" onClick={(event) => { event.preventDefault(); scrollToSection("about"); }} className="hero-scroll-cue" aria-label="Scroll to introduction">
            <span>Scroll to explore</span><span className="hero-scroll-arrow" aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      {/* MANAGEMENT — enters from the left */}
      <div
        data-layer="mgmt"
        aria-hidden={mode !== "mgmt"}
        inert={mode !== "mgmt"}
        className="invisible absolute inset-0 z-10"
      >
        <div className="hero-name-layer hero-name-back" aria-hidden="true">
          <TypedWord />
          <p className="hero-tagline">
            Manager shaped by engineering background: I began noticing the people,
            projects and resources behind every technical outcome.
          </p>
        </div>
        <Schematic variant="graph" className="management-graph" />
        <figure aria-hidden="true" className="hero-portrait hero-portrait-mgmt">
          <img
            src={portrait}
            alt=""
            width={600}
            height={754}
            loading="eager"
            decoding="async"
          />
        </figure>
        <div className="hero-name-layer hero-name-front" aria-hidden="true">
          <TypedWord outline />
        </div>
        <div className="hero-scrim hero-scrim-management hero-hud absolute inset-x-0 bottom-0 px-5 pb-6 pt-24 sm:px-8 lg:inset-y-0 lg:left-[20vw] lg:right-auto lg:flex lg:w-[min(42vw,520px)] lg:flex-col lg:justify-center lg:bg-none lg:px-0 lg:pb-0">
          <p data-stagger className="hero-hud-kicker font-sans text-sm text-signal">
            {mgmt.hero.meta}
          </p>
          <h1 className="sr-only">{PERSON.name} · PGDM at Muthoot Business School</h1>
          <p
            data-stagger
            className="hero-hud-lead t-body mt-4 max-w-[40ch] text-muted-foreground"
          >
            {mgmt.hero.summary}
          </p>
          <div
            data-stagger
            className="hero-cta-group hero-hud-actions mt-5 flex flex-wrap gap-3"
          >
            <a
              href={`https://${PERSON.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              data-stagger
              className="relative inline-flex min-h-11 items-center overflow-hidden border border-foreground bg-foreground px-5 text-sm font-medium text-background transition-[color,background-color,transform] duration-500 hover:border-signal hover:bg-signal active:scale-[0.98]"
            >
              LinkedIn profile ↗
            </a>
            <HeroCta onClick={() => setMode("eng")}>
              <span className="hero-cta-full">← Switch to B.Tech</span>
              <span className="hero-cta-short">← B.Tech</span>
            </HeroCta>
          </div>
          <HeroRightActions
            onCompact={() => setCompact(true)}
            resumeNotice={resumeNotice}
            onResume={() => {
              setResumeNotice(true);
              window.setTimeout(() => setResumeNotice(false), 3500);
            }}
          />
          <a href="#about" onClick={(event) => { event.preventDefault(); scrollToSection("about"); }} className="hero-scroll-cue" aria-label="Scroll to introduction">
            <span>Scroll to explore</span><span className="hero-scroll-arrow" aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      <div
        data-curtain
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 origin-top pointer-events-none bg-foreground"
      />
    </section>
  );
}

function HeroRightActions({
  onCompact,
  resumeNotice,
  onResume,
}: {
  onCompact: () => void;
  resumeNotice: boolean;
  onResume: () => void;
}) {
  return (
    <div data-stagger className="hero-hud-right">
      <HeroCta onClick={onCompact}>Compact view →</HeroCta>
      <Button
        type="button"
        variant="outline"
        onClick={onResume}
        className="relative inline-flex h-auto min-h-11 items-center gap-2 rounded-none border-border bg-background/70 px-5 text-sm font-medium text-foreground backdrop-blur-xs transition-[color,border-color,transform] duration-300 hover:border-foreground active:scale-[0.98]"
      >
        <FileDown size={14} aria-hidden="true" />
        Download resume
      </Button>
      {resumeNotice && (
        <span className="t-meta text-signal" role="status">
          Resume PDF coming soon
        </span>
      )}
    </div>
  );
}

function HeroCta({
  children,
  onClick,
  primary,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`relative inline-flex h-auto min-h-11 items-center rounded-none overflow-hidden border px-5 text-sm font-medium transition-[color,background-color,transform] duration-500 active:scale-[0.98] ${
        primary
          ? "border-foreground bg-foreground text-background hover:bg-signal hover:border-signal"
          : "border-border text-foreground hover:border-foreground"
      }`}
    >
      {children}
    </Button>
  );
}

function TypedWord({ outline = false }: { outline?: boolean }) {
  return (
    <span className={`hero-mega-word ${outline ? "hero-mega-word-outline" : ""}`}>
      {"HARISANTH".split("").map((ch, i) => (
        <span key={i} className="hero-char">
          {ch}
        </span>
      ))}
      <span className="hero-char text-signal">.</span>
    </span>
  );
}

