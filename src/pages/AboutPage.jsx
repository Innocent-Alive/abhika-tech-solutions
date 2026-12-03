import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import { aboutParagraphs, principles, team } from "../data/content";
import { gsap, MOTION, SCRUB, settle } from "../motion/gsap";
import { fromReveal } from "../motion/reveal";
import { scrubWords } from "../motion/text";
import { useGsap } from "../motion/useGsap";

export default function AboutPage() {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      const quote = root.querySelector("[data-quote]");
      const split = scrubWords(quote, root.querySelector("[data-quote-band]"));
      const ribbon = root.querySelector("[data-about-ribbon]");
      if (ribbon) {
        gsap.fromTo(ribbon, { xPercent: 4 }, {
          xPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: ribbon, start: "top bottom", end: "bottom top", scrub: SCRUB.parallax },
        });
      }
      const rule = root.querySelector("[data-about-rule]");
      if (rule) {
        gsap.fromTo(rule, { scaleY: 0 }, {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: { trigger: root.querySelector("[data-about-body]"), start: "top 70%", end: "bottom 55%", scrub: SCRUB.parallax },
        });
      }
      const stroke = root.querySelector("[data-about-stroke]");
      if (stroke) {
        const length = stroke.getTotalLength();
        gsap.set(stroke, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(stroke, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: stroke, start: "top 80%", end: "top 45%", scrub: SCRUB.parallax },
        });
      }
      fromReveal(root.querySelectorAll("[data-about-copy]"), {
        variant: "up",
        trigger: root.querySelector("[data-about-body]"),
        stagger: 0.14,
      });
      return () => {
        split?.revert();
        if (stroke) settle(stroke, "strokeDasharray,strokeDashoffset");
      };
    });
  }, []);

  return (
    <div ref={scope}>
      <PageHero
        direction="left"
        kicker="About"
        title="About Abhika Tech Solution"
        lede="Our mission, vision, and values. A technology partner in Kandivali West, Mumbai."
      />
      <div className="overflow-hidden border-b border-sage/20 bg-white" aria-hidden="true">
        <p data-about-ribbon className="display py-2 pl-[8vw] text-[16vw] leading-none whitespace-nowrap text-primary/20">
          Technology partner
        </p>
      </div>
      <section data-quote-band className="bg-tertiary/70 px-5 py-16 lg:px-12 lg:py-28">
        <p className="kicker">Mission</p>
        <blockquote data-quote className="mt-6 max-w-5xl font-header text-3xl leading-snug text-text italic md:text-5xl">
          “to empower businesses with transformative technology that fuels innovation and propels growth.”
        </blockquote>
      </section>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-12 lg:px-12 lg:py-24">
        <div className="lg:col-span-4">
          <p className="kicker lg:sticky lg:top-28">The practice</p>
        </div>
        <div data-about-body className="relative space-y-8 text-lg leading-relaxed lg:col-span-8 lg:pl-8">
          <div data-about-rule className="absolute top-0 bottom-0 left-0 hidden w-px origin-top bg-primary lg:block" aria-hidden="true" />
          {aboutParagraphs.map((paragraph, index) => (
            <div key={paragraph.slice(0, 24)}>
              {index > 0 && (
                <svg className="mb-8 h-8 w-full" viewBox="0 0 800 24" fill="none" aria-hidden="true">
                  <path data-about-stroke d="M0 16 C 120 16, 160 4, 280 12 S 460 22, 620 10 S 760 6, 800 14" stroke="#007c91" strokeWidth="1.4" />
                </svg>
              )}
              <p data-about-copy>{paragraph}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="border-t border-sage/20 bg-paper px-5 py-16 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          {principles.map((item, index) => (
            <Reveal key={item.title} variant={index === 1 ? "scale" : index === 2 ? "right" : "left"} delay={index * 0.06}>
              <h2 className="font-header text-2xl text-primary">{item.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-text/80">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="px-5 py-16 lg:px-12">
        <Reveal className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-sage/30 pt-10 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl font-header text-2xl text-text">Meet {team.map((member) => member.name).join(", ")}.</p>
          <div className="flex gap-6 text-sm font-semibold text-primary">
            <Link to="/team" className="link-arrow">
              Meet the team
            </Link>
            <Link to="/contact" className="link-arrow">
              Start a conversation
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
