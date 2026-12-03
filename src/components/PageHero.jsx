import { Link } from "react-router-dom";
import { EASE, gsap, MOTION, settle } from "../motion/gsap";
import { afterIntro } from "../motion/introState";
import { playHeading } from "../motion/text";
import { useGsap } from "../motion/useGsap";

function PageHeroMotion({ kicker, title, lede, crumbs = [], direction = "up" }) {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      const split = playHeading(root.querySelector("[data-title]"), { direction, hold: true });
      const crumbsEl = root.querySelector("[data-crumbs]");
      const kickerEl = root.querySelector("[data-kicker]");
      const ledeEl = root.querySelector("[data-lede]");
      const rule = root.querySelector("[data-rule]");
      const accent = root.querySelector("[data-accent]");
      const origin = direction === "right" ? "right center" : "left center";

      if (accent) gsap.set(accent, { scaleY: 0, transformOrigin: direction === "right" ? "bottom center" : "top center" });
      if (crumbsEl) gsap.set(crumbsEl, { y: 12, opacity: 0 });
      if (kickerEl) gsap.set(kickerEl, { y: 12, opacity: 0 });
      if (ledeEl) gsap.set(ledeEl, { y: 18, opacity: 0 });
      if (rule) gsap.set(rule, { scaleX: 0, transformOrigin: origin });

      const cancel = afterIntro(() => {
        const tl = gsap.timeline({ defaults: { ease: EASE.enter } });
        split?.play();
        if (accent) tl.to(accent, { scaleY: 1, duration: 0.8, ease: EASE.glide }, 0);
        if (crumbsEl) tl.to(crumbsEl, { y: 0, opacity: 1, duration: 0.5, ease: EASE.soft }, 0);
        if (kickerEl) tl.to(kickerEl, { y: 0, opacity: 1, duration: 0.5, ease: EASE.soft }, 0.05);
        if (ledeEl) tl.to(ledeEl, { y: 0, opacity: 1, duration: 0.7 }, 0.14);
        if (rule) tl.to(rule, { scaleX: 1, duration: 0.8, ease: EASE.glide }, 0.18);
        tl.eventCallback("onComplete", () => {
          settle(crumbsEl);
          settle(kickerEl);
          settle(ledeEl);
        });
      });
      return () => {
        cancel();
        split?.revert();
      };
    });
  }, [direction]);

  return (
    <header ref={scope} className="relative overflow-hidden border-b border-sage/20 bg-white">
      <span
        data-accent
        className={`absolute top-0 bottom-0 w-1 bg-primary ${direction === "right" ? "right-0 origin-bottom" : "left-0 origin-top"}`}
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-12 lg:py-20">
        <nav data-crumbs aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-y-1 text-sm text-text/70">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>
          {crumbs.map((crumb) => (
            <span key={crumb.to}>
              <span className="px-2" aria-hidden="true">
                /
              </span>
              <Link to={crumb.to} className="hover:text-primary">
                {crumb.label}
              </Link>
            </span>
          ))}
          <span className="px-2" aria-hidden="true">
            /
          </span>
          <span className="text-text">{title}</span>
        </nav>
        <p data-kicker className="kicker">
          {kicker}
        </p>
        <div className="mt-4 grid items-end gap-6 lg:grid-cols-12">
          <h1 data-title className="display text-[clamp(2rem,8vw,4.25rem)] lg:col-span-7">
            {title}
          </h1>
          {lede && <p data-lede className="text-lg leading-relaxed text-text/80 lg:col-span-5">{lede}</p>}
        </div>
        <div data-rule className="mt-8 h-px origin-left bg-primary/40" />
      </div>
    </header>
  );
}

export default function PageHero(props) {
  return <PageHeroMotion key={`${props.kicker}-${props.title}-${props.direction || "up"}`} {...props} />;
}
