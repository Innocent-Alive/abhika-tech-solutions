import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useOutlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Seo from "./Seo";
import CursorFollow from "./CursorFollow";
import Intro from "./Intro";
import { legacyHashes } from "../data/content";
import { FINE, gsap, refreshScroll } from "../motion/gsap";
import { bindButtonOrigin, bindMagnetic, bindMediaOrigin } from "../motion/interact";

const OPEN_CURTAIN = "inset(0% 0% 0% 0%)";
const WIPES = [
  { from: "inset(0 0 100% 0)", to: "inset(100% 0 0 0)" },
  { from: "inset(100% 0 0 0)", to: "inset(0 0 100% 0)" },
  { from: "inset(0 100% 0 0)", to: "inset(0 0 0 100%)" },
  { from: "inset(0 0 0 100%)", to: "inset(0 100% 0 0)" },
];

function routeLabel(path) {
  const titles = {
    "/": "Home",
    "/about": "About",
    "/services": "Services",
    "/projects": "Projects",
    "/team": "Team",
    "/faq": "Questions",
    "/testimonials": "Clients",
    "/contact": "Contact",
    "/terms": "Terms",
    "/policies": "Policies",
  };
  if (titles[path]) return titles[path];
  if (path.startsWith("/services/")) return "Service";
  return "Abhika";
}

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const outletRef = useRef(outlet);
  outletRef.current = outlet;
  const shown = useRef(location.pathname);
  const [display, setDisplay] = useState(outlet);
  const [viewPath, setViewPath] = useState(location.pathname);
  const curtain = useRef(null);
  const curtainLabel = useRef(null);
  const mainRef = useRef(null);
  const wipeState = useRef({ path: location.pathname, index: -1 });
  if (wipeState.current.path !== location.pathname) {
    wipeState.current = { path: location.pathname, index: wipeState.current.index + 1 };
  }

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash || "");
    const next = legacyHashes[hash];
    if (next && next !== location.pathname) navigate(next, { replace: true });
  }, [location.pathname, navigate]);

  useEffect(() => {
    const refresh = () => refreshScroll();
    document.addEventListener("load", refresh, true);
    document.fonts?.ready.then(refresh);
    return () => document.removeEventListener("load", refresh, true);
  }, []);

  useLayoutEffect(() => {
    const nextPath = location.pathname;
    if (shown.current === nextPath) {
      window.scrollTo(0, 0);
      return undefined;
    }

    const curtainEl = curtain.current;
    const label = curtainLabel.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;

    const commit = () => {
      if (cancelled) return;
      shown.current = nextPath;
      setDisplay(outletRef.current);
      setViewPath(nextPath);
      window.scrollTo(0, 0);
      requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }));
    };

    if (reduce || !curtainEl) {
      commit();
      refreshScroll();
      return undefined;
    }

    const wipe = WIPES[((wipeState.current.index % WIPES.length) + WIPES.length) % WIPES.length];
    if (label) label.textContent = routeLabel(nextPath);
    gsap.killTweensOf([curtainEl, label].filter(Boolean));
    gsap.set(curtainEl, { clearProps: "transform", pointerEvents: "auto", clipPath: wipe.from });
    if (label) gsap.set(label, { opacity: 0, y: 18 });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(curtainEl, { pointerEvents: "none", clipPath: wipe.from });
        refreshScroll();
      },
    });
    tl.to(curtainEl, { clipPath: OPEN_CURTAIN, duration: 0.42, ease: "power4.in" });
    if (label) tl.to(label, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.16);
    tl.add(commit);
    if (label) tl.to(label, { opacity: 0, y: -14, duration: 0.2 }, ">");
    tl.to(curtainEl, { clipPath: wipe.to, duration: 0.5, ease: "power4.out" }, "<");

    return () => {
      cancelled = true;
      tl.kill();
      gsap.set(curtainEl, { clearProps: "transform", clipPath: wipe.from, pointerEvents: "none" });
      if (label) gsap.set(label, { opacity: 0 });
    };
  }, [location.pathname]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(FINE, () => {
      const stopMagnetic = bindMagnetic(document);
      const stopOrigin = bindButtonOrigin(document);
      const stopMedia = bindMediaOrigin(document);
      return () => {
        stopMagnetic?.();
        stopOrigin?.();
        stopMedia?.();
      };
    });
    refreshScroll();
    return () => mm.revert();
  }, [viewPath]);

  return (
    <div className="min-h-screen bg-background text-text">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Seo />
      <Navbar />
      <main id="content" ref={mainRef} tabIndex={-1} className="outline-none">
        {display}
      </main>
      <Footer />
      <div className="grain" aria-hidden="true" />
      <div ref={curtain} className="route-curtain" aria-hidden="true">
        <span ref={curtainLabel} className="route-curtain-label" />
      </div>
      <Intro />
      <CursorFollow />
    </div>
  );
}
