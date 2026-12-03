import { Link } from "react-router-dom";
import { projectCta } from "../data/content";
import { EASE, gsap, MOTION, SCRUB, settle } from "../motion/gsap";
import { scrollHeading } from "../motion/text";
import { useGsap } from "../motion/useGsap";

export default function ClosingBand() {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      const split = scrollHeading(root.querySelector("[data-title]"), root);
      const play = (el, delay) => {
        if (!el) return;
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.7,
          delay,
          ease: EASE.soft,
          scrollTrigger: { trigger: root, start: "top 86%", toggleActions: "play none none none" },
          onComplete: () => settle(el),
        });
      };
      play(root.querySelector("[data-kicker]"), 0);
      play(root.querySelector("[data-copy]"), 0.08);
      play(root.querySelector(".btn"), 0.14);
      const ghost = root.querySelector("[data-ghost]");
      if (ghost) {
        gsap.fromTo(ghost, { xPercent: 8 }, {
          xPercent: -12,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: SCRUB.parallax },
        });
      }
      return () => split?.revert();
    });
  }, []);

  return (
    <section ref={scope} className="relative overflow-hidden bg-primary px-5 py-20 text-paper lg:px-12 lg:py-24">
      <p data-ghost className="pointer-events-none absolute -top-8 right-0 font-header text-[18vw] leading-none text-white/10 select-none" aria-hidden="true">
        Start
      </p>
      <div className="relative mx-auto max-w-3xl space-y-6 text-center">
        <p data-kicker className="text-xs font-semibold tracking-[0.2em] text-mist uppercase">
          Consultation
        </p>
        <h2 data-title className="font-header text-4xl font-semibold tracking-tight md:text-5xl">
          {projectCta.title}
        </h2>
        <p data-copy className="mx-auto max-w-xl text-mist">
          {projectCta.text}
        </p>
        <Link to="/contact" className="btn btn-mist">
          Get a Free Consultation
        </Link>
      </div>
    </section>
  );
}
