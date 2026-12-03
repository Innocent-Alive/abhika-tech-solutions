import { Link } from "react-router-dom";
import { testimonials } from "../data/content";
import { DESKTOP, EASE, gsap, MOBILE, MOTION, headerStart, pinVars, settle } from "../motion/gsap";
import { playHeading } from "../motion/text";
import { afterIntro } from "../motion/introState";
import { useGsap } from "../motion/useGsap";

export default function TestimonialsPage() {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      const split = playHeading(root.querySelector("[data-title]"), { hold: true });
      const kicker = root.querySelector("[data-kicker]");
      if (kicker) gsap.set(kicker, { y: 12, opacity: 0 });
      const cancel = afterIntro(() => {
        split?.play();
        if (kicker) gsap.to(kicker, { y: 0, opacity: 1, duration: 0.5, ease: EASE.soft, onComplete: () => settle(kicker) });
      });
      return () => {
        cancel();
        split?.revert();
      };
    });

    mm.add(DESKTOP, () => {
      const pin = root.querySelector("[data-quote-pin]");
      const stage = root.querySelector("[data-quote-stage]");
      const panels = gsap.utils.toArray(root.querySelectorAll("[data-quote-panel]"));
      if (!pin || !stage || panels.length < 2) return undefined;

      gsap.set(stage, { display: "grid", gridTemplateColumns: "1fr" });
      gsap.set(panels, { gridArea: "1 / 1" });
      gsap.set(panels.slice(1), { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: EASE.none },
        scrollTrigger: pinVars(pin, {
          start: headerStart,
          end: "+=130%",
        }),
      });

      const mark = root.querySelector("[data-quote-mark]");
      if (mark) tl.fromTo(mark, { scale: 1, yPercent: 0 }, { scale: 1.12, yPercent: -10, duration: panels.length - 1, immediateRender: false }, 0);

      panels.forEach((panel, index) => {
        if (index === 0) return;
        const position = index - 1;
        tl.to(panels[index - 1], { autoAlpha: 0, yPercent: -8, duration: 0.5 }, position);
        tl.fromTo(
          panel,
          { autoAlpha: 0, yPercent: 12 },
          { autoAlpha: 1, yPercent: 0, duration: 0.5, immediateRender: false },
          position
        );
      });

      return () => {
        gsap.set([stage, panels], { clearProps: "display,gridTemplateColumns,gridArea,opacity,visibility,transform" });
      };
    });

    mm.add(MOBILE, () => {
      gsap.from(root.querySelectorAll("[data-quote-panel]"), {
        y: 28,
        opacity: 0,
        stagger: 0.08,
        duration: 0.75,
        ease: EASE.enter,
        scrollTrigger: {
          trigger: root.querySelector("[data-quote-stage]"),
          start: "top 85%",
          toggleActions: "play none none none",
        },
        onComplete: () => settle(root.querySelectorAll("[data-quote-panel]")),
      });
    });
  }, []);

  return (
    <article ref={scope} className="mx-auto max-w-4xl px-5 py-16 lg:px-0 lg:py-24">
      <div data-quote-pin className="relative">
        <span data-quote-mark className="pointer-events-none absolute -top-8 right-0 hidden font-header text-[7rem] leading-none text-primary/15 select-none lg:block" aria-hidden="true">
          “
        </span>
        <p data-kicker className="kicker">
          Clients
        </p>
        <h1 data-title className="display mt-4 text-4xl md:text-5xl">
          What Our Clients Say
        </h1>
        <div data-quote-stage className="mt-12 grid gap-10 md:grid-cols-2">
          {testimonials.map((item, index) => (
            <blockquote
              key={item.name}
              data-quote-panel
              className={index === 0 ? "border-l-2 border-primary pl-6 md:col-span-2" : "border-t border-sage/40 pt-6"}
            >
              <p className={`font-header leading-snug text-text italic ${index === 0 ? "text-2xl sm:text-3xl md:text-4xl" : "text-xl sm:text-2xl md:text-3xl"}`}>
                “{item.quote}”
              </p>
              <footer className="mt-6 text-sm">
                <span className="font-semibold text-primary">{item.name}</span>
                <span className="text-text/70"> — {item.title}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
      <Link to="/contact" className="link-arrow mt-12 text-sm font-semibold text-primary">
        Start a conversation
      </Link>
    </article>
  );
}
