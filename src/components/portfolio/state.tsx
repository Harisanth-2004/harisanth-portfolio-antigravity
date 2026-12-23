import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import type { Mode, SectionId } from "@/lib/portfolio-data";

export type ViewMode = "neutral" | Mode;
export type Theme = "light" | "dark";
export type ActiveId = SectionId | "hero";

type Ctx = {
  mode: ViewMode;
  setMode: (m: ViewMode) => void;
  theme: Theme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  ready: boolean;
  loaderDone: boolean;
  setLoaderDone: (v: boolean) => void;
  compact: boolean;
  setCompact: (v: boolean) => void;
  active: ActiveId;
  setActive: (id: ActiveId) => void;
  navExpanded: boolean;
  setNavExpanded: (v: boolean) => void;
};

const PortfolioContext = createContext<Ctx | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ViewMode>("mgmt");
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [compact, setCompactState] = useState(
    () => typeof window !== "undefined" && window.location.pathname === "/compact",
  );
  const [active, setActive] = useState<ActiveId>("hero");
  const [navExpanded, setNavExpanded] = useState(false);
  const reading = useRef<{ element: HTMLElement; offset: number } | null>(null);
  const currentMode = useRef<ViewMode>("mgmt");
  const transitionView = useCallback((update: () => void) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const transitionDocument = document as Document & {
      startViewTransition?: (callback: () => void) => unknown;
    };
    if (reduce || !transitionDocument.startViewTransition) {
      flushSync(update);
      return;
    }
    transitionDocument.startViewTransition(() => flushSync(update));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.classList.contains("dark") ? "dark" : "light");
    setReady(true);
  }, []);

  const setMode = useCallback((m: ViewMode) => {
    if (currentMode.current === m) return;
    // Preserve the section-relative reading position when content heights change.
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("section[id]"),
    );
    const anchor =
      m === "neutral"
        ? undefined
        : sections
            .map((element) => ({
              element,
              top: element.getBoundingClientRect().top,
            }))
            .filter(({ top }) => top <= 90)
            .at(-1);
    if (!reading.current && anchor && anchor.element.id !== "hero") {
      reading.current = {
        element: anchor.element,
        offset: Math.max(0, 90 - anchor.top),
      };
    }
    currentMode.current = m;
    transitionView(() => setModeState(m));
  }, [transitionView]);

  useLayoutEffect(() => {
    if (!ready) return;
    document.documentElement.dataset["mode"] = mode;
    const snapshot = reading.current;
    reading.current = null;
    if (!snapshot) return;
    const rect = snapshot.element.getBoundingClientRect();
    const offset = Math.min(snapshot.offset, Math.max(0, rect.height - 120));
    window.scrollTo({
      top: window.scrollY + rect.top + offset - 90,
      behavior: "instant",
    });
  }, [mode, ready]);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next = theme === "dark" ? "light" : "dark";
      const root = document.documentElement;
      const x = origin?.x ?? window.innerWidth * 0.92;
      const y = origin?.y ?? 28;
      root.style.setProperty("--theme-x", `${Math.round(x)}px`);
      root.style.setProperty("--theme-y", `${Math.round(y)}px`);
      root.dataset["themeTransition"] = "true";

      const run = () => {
        root.classList.toggle("dark", next === "dark");
        try {
          localStorage.setItem("bhk-theme", next);
        } catch {
          /* Theme still works without storage. */
        }
        setTheme(next);
      };

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { finished?: Promise<void> };
      };
      if (reduce || !doc.startViewTransition) {
        flushSync(run);
        delete root.dataset["themeTransition"];
        return;
      }
      const vt = doc.startViewTransition(() => flushSync(run));
      vt?.finished?.finally(() => {
        delete root.dataset["themeTransition"];
      });
    },
    [theme],
  );

  useEffect(() => {
    const onPopState = () => {
      setCompactState(window.location.pathname === "/compact");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const setCompact = useCallback((next: boolean) => {
    setCompactState(next);
    const targetPath = next ? "/compact" : "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        mode,
        setMode,
        theme,
        toggleTheme,
        ready,
        loaderDone,
        setLoaderDone,
        compact,
        setCompact,
        active,
        setActive,
        navExpanded,
        setNavExpanded,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx)
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  return ctx;
}

let focusTimer: ReturnType<typeof setTimeout> | undefined;

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heading = el.querySelector<HTMLElement>("[data-section-title]");
  clearTimeout(focusTimer);
  heading?.focus({ preventScroll: true });
  // Explicit coordinates avoid transformed reveal elements changing jump targets.
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - 80,
    behavior: reduce ? "instant" : "smooth",
  });
  focusTimer = setTimeout(
    () => heading?.focus({ preventScroll: true }),
    reduce ? 0 : 400,
  );
}

