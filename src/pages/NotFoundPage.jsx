import { Link } from "react-router-dom";
import { EASE, gsap, MOTION, settle } from "../motion/gsap";
import { afterIntro } from "../motion/introState";
import { playHeading } from "../motion/text";
import { useGsap } from "../motion/useGsap";

export default function NotFoundPage() {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      const split = playHeading(root.querySelector("[data-title]"), { hold: true });
      const ghost = root.querySelector("[data-ghost]");
      const kicker = root.querySelector("[data-kicker]");
      const button = root.querySelector(".btn");
      if (kicker) gsap.set(kicker, { y: 10, opacity: 0 });
      if (ghost) gsap.set(ghost, { opacity: 0 });
      if (button) gsap.set(button, { y: 14, opacity: 0 });
      const cancel = afterIntro(() => {
        split?.play();
        const tl = gsap.timeline({ defaults: { ease: EASE.enter } });
        if (kicker) tl.to(kicker, { y: 0, opacity: 1, duration: 0.45, ease: EASE.soft }, 0);
        if (ghost) tl.to(ghost, { opacity: 1, duration: 0.9, ease: EASE.glide }, 0);
        if (button) tl.to(button, { y: 0, opacity: 1, duration: 0.5, ease: EASE.soft }, 0.16);
        tl.eventCallback("onComplete", () => {
          settle(kicker);
          settle(button);
        });
        if (ghost) {
          gsap.to(ghost, { yPercent: -6, duration: 5, ease: EASE.drift, yoyo: true, repeat: -1, delay: 0.4 });
        }
      });
      return () => {
        cancel();
        split?.revert();
      };
    });
  }, []);

  return (
    <section ref={scope} className="relative mx-auto max-w-3xl overflow-hidden px-5 py-24">
      <p data-ghost className="pointer-events-none absolute -top-6 left-2 font-header text-[22vw] leading-none text-primary/10 select-none" aria-hidden="true">
        404
      </p>
      <p data-kicker className="kicker relative">
        404
      </p>
      <h1 data-title className="display relative mt-4 text-5xl">
        This page is not on the site.
      </h1>
      <Link to="/" className="btn btn-primary relative mt-8">
        Back home
      </Link>
    </section>
  );
}
