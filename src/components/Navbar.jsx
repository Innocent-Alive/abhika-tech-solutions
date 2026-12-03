import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import { navLinks } from "../data/content";
import { EASE, gsap, MOTION, settle } from "../motion/gsap";
import { afterIntro } from "../motion/introState";

const itemClass = ({ isActive }) =>
  `text-sm font-medium transition-colors duration-150 ${
    isActive ? "text-primary font-semibold" : "text-text/80 hover:text-primary"
  }`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const header = useRef(null);
  const navRef = useRef(null);
  const indicator = useRef(null);
  const menuRef = useRef(null);
  const menuTl = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useLayoutEffect(() => {
    const el = header.current;
    if (!el) return undefined;
    const mm = gsap.matchMedia();
    let cancel = () => {};
    mm.add(MOTION, () => {
      const brand = el.querySelector("[data-brand]");
      const links = el.querySelectorAll("[data-nav-link]");
      const cta = el.querySelector("[data-nav-cta]");
      if (brand) gsap.set(brand, { y: -12, opacity: 0 });
      if (links.length) gsap.set(links, { y: -10, opacity: 0 });
      if (cta) gsap.set(cta, { y: -10, opacity: 0 });
      cancel = afterIntro(() => {
        if (brand) gsap.to(brand, { y: 0, opacity: 1, duration: 0.6, ease: EASE.soft, onComplete: () => settle(brand) });
        if (links.length) {
          gsap.to(links, {
            y: 0,
            opacity: 1,
            stagger: 0.04,
            duration: 0.5,
            delay: 0.06,
            ease: EASE.soft,
            onComplete: () => settle(links),
          });
        }
        if (cta) gsap.to(cta, { y: 0, opacity: 1, duration: 0.5, delay: 0.12, ease: EASE.soft, onComplete: () => settle(cta) });
      });
    });
    return () => {
      cancel();
      mm.revert();
    };
  }, []);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const bar = indicator.current;
    if (!nav || !bar) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.set(bar, { width: 1, scaleX: 0, transformOrigin: "left center" });

    const moveTo = (link, animate) => {
      if (!link) {
        gsap.to(bar, { scaleX: 0, duration: animate ? 0.3 : 0, ease: EASE.soft, overwrite: "auto" });
        return;
      }
      const navBox = nav.getBoundingClientRect();
      const box = link.getBoundingClientRect();
      const vars = {
        x: box.left - navBox.left,
        scaleX: box.width,
        transformOrigin: "left center",
        overwrite: "auto",
      };
      if (animate && !reduce) gsap.to(bar, { ...vars, duration: 0.4, ease: EASE.soft });
      else gsap.set(bar, vars);
    };

    const active = () => nav.querySelector('[aria-current="page"]');
    moveTo(active(), false);

    const onEnter = (event) => {
      const link = event.target.closest("a");
      if (link && nav.contains(link)) moveTo(link, true);
    };
    const onLeave = () => moveTo(active(), true);
    nav.addEventListener("mouseover", onEnter);
    nav.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", onLeave);
    document.fonts?.ready.then(() => moveTo(active(), false));

    return () => {
      nav.removeEventListener("mouseover", onEnter);
      nav.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", onLeave);
    };
  }, [location.pathname]);

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return undefined;
    const links = el.querySelectorAll("[data-menu-link]");
    const indexes = el.querySelectorAll("[data-menu-index]");
    const rule = el.querySelector("[data-menu-rule]");
    const wash = el.querySelector("[data-menu-wash]");
    gsap.set(el, { clipPath: "inset(0 0 100% 0)" });
    const tl = gsap.timeline({
      paused: true,
      onReverseComplete: () => {
        document.body.style.overflow = "";
      },
    });
    tl.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.62, ease: "cinema" }, 0);
    if (wash) tl.fromTo(wash, { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "power3.inOut", transformOrigin: "top center" }, 0);
    if (rule) tl.fromTo(rule, { scaleY: 0 }, { scaleY: 1, duration: 0.8, ease: "power2.inOut", transformOrigin: "top center" }, 0.08);
    tl.fromTo(
      links,
      { yPercent: 70, opacity: 0 },
      { yPercent: 0, opacity: 1, stagger: { each: 0.07, from: "start" }, duration: 0.62, ease: "enter" },
      0.16
    );
    if (indexes.length) {
      tl.fromTo(indexes, { x: 18, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.07, duration: 0.45, ease: "soft" }, 0.28);
    }
    menuTl.current = tl;
    return () => {
      tl.kill();
      menuTl.current = null;
      document.body.style.overflow = "";
    };
  }, []);

  useLayoutEffect(() => {
    const el = menuRef.current;
    const tl = menuTl.current;
    if (!el || !tl) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      gsap.set(el, { clipPath: open ? "inset(0% 0% 0% 0%)" : "inset(0 0 100% 0)" });
      el.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
      return undefined;
    }
    if (!open && !el.dataset.opened) return undefined;
    if (open) {
      el.dataset.opened = "1";
      el.classList.add("is-open");
      document.body.style.overflow = "hidden";
      tl.play();
    } else {
      tl.eventCallback("onReverseComplete", () => {
        el.classList.remove("is-open");
        document.body.style.overflow = "";
      });
      tl.reverse();
    }
    return undefined;
  }, [open]);

  return (
    <header ref={header} className="site-header sticky top-0 z-50 border-b border-sage/30 bg-paper">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-12">
        <Link to="/" data-brand className="flex items-center gap-3" aria-label="Abhika Tech Solutions, home">
          <img src={logo} alt="" width="44" height="44" className="h-11 w-11 rounded-full object-cover" />
          <span className="flex flex-col leading-none">
            <span className="font-header text-2xl font-semibold tracking-tight text-text">Abhika</span>
            <span className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-primary uppercase">Tech Solutions</span>
          </span>
        </Link>

        <nav ref={navRef} className="relative hidden items-center gap-4 md:flex lg:gap-8" aria-label="Primary">
          <span ref={indicator} className="nav-indicator" aria-hidden="true" />
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} data-nav-link className={({ isActive }) => `${itemClass({ isActive })} whitespace-nowrap text-[13px] lg:text-sm`}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/contact" data-nav-cta className="btn btn-line hidden lg:inline-flex">
            Get a Free Consultation
          </Link>
          <button
            type="button"
            className={`menu-toggle inline-flex text-text md:hidden ${open ? "is-open" : ""}`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span className="menu-bar" data-bar="1" />
            <span className="menu-bar" data-bar="2" />
            <span className="menu-bar" data-bar="3" />
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        ref={menuRef}
        inert={open ? undefined : true}
        aria-hidden={!open}
        aria-label="Mobile"
        className="nav-sheet md:hidden"
      >
        <div data-menu-wash className="pointer-events-none absolute inset-x-0 top-0 h-full origin-top bg-tertiary/40" aria-hidden="true" />
        <span data-menu-rule className="pointer-events-none absolute top-0 bottom-0 left-6 w-px origin-top bg-primary" aria-hidden="true" />
        <div className="relative flex h-full flex-col justify-between overflow-y-auto px-6 pt-8 pb-10 pl-12">
          <div>
            <p className="kicker">Menu</p>
            <div className="mt-4">
              {navLinks.map((link, index) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  data-menu-link
                  className={({ isActive }) =>
                    `flex items-baseline justify-between gap-4 overflow-hidden border-b border-sage/25 py-4 font-header text-[clamp(1.8rem,7vw,3rem)] ${
                      isActive ? "text-primary" : "text-text"
                    }`
                  }
                >
                  <span>{link.label}</span>
                  <span data-menu-index className="font-mono text-xs tracking-[0.16em] text-primary">0{index + 1}</span>
                </NavLink>
              ))}
            </div>
          </div>
          <Link to="/contact" data-menu-link className="btn btn-primary mt-8">
            Get a Free Consultation
          </Link>
        </div>
      </nav>
    </header>
  );
}
