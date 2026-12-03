import { useLayoutEffect, useRef, useState } from "react";
import { gsap, refreshScroll } from "../motion/gsap";
import { armIntro, endIntroBlock, finishIntro, releaseIntroMotion } from "../motion/introState";

const WORD = "ABHIKA";

export default function Intro() {
  const shouldPlay = armIntro();
  const [alive, setAlive] = useState(shouldPlay);
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    if (!alive) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      finishIntro();
      setAlive(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let timeline;
    const safety = window.setTimeout(done, 2200);
    const skip = () => {
      timeline?.kill();
      done();
    };
    const onKey = (event) => {
      if (event.key === "Escape") skip();
    };

    try {
      const marks = root.querySelectorAll("[data-intro-mark]");
      const chars = root.querySelectorAll(".intro-char");
      const sub = root.querySelector("[data-intro-sub]");
      const bar = root.querySelector("[data-intro-bar]");

      timeline = gsap.timeline({ onComplete: done });
      marks.forEach((shape, index) => {
        const length = shape.getTotalLength();
        gsap.set(shape, { strokeDasharray: length, strokeDashoffset: length });
        timeline.to(shape, { strokeDashoffset: 0, duration: 0.7, ease: "sine.inOut" }, index * 0.07);
      });
      if (chars.length) {
        timeline.from(chars, { yPercent: 110, stagger: 0.04, duration: 0.72, ease: "enter" }, 0.14);
      }
      if (sub) {
        timeline.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "soft" }, 0.42);
      }
      if (bar) {
        timeline.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "none" }, 0);
      }
      timeline.add(() => releaseIntroMotion(), 0.92);
      timeline.to(root, { clipPath: "inset(0 0 100% 0)", duration: 0.48, ease: "power4.inOut" }, 0.92);
    } catch {
      done();
    }

    root.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(safety);
      timeline?.kill();
      root.removeEventListener("click", skip);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      endIntroBlock();
      refreshScroll();
    };
  }, [alive]);

  if (!alive) return null;

  return (
    <div ref={rootRef} className="intro">
      <button type="button" className="intro-skip">
        Skip
      </button>
      <div className="intro-center" aria-hidden="true">
        <svg className="intro-mark" viewBox="0 0 80 80" fill="none">
          <circle data-intro-mark cx="40" cy="40" r="28" stroke="#c9d8c5" strokeWidth="1.4" />
          <path data-intro-mark d="M28 54 L40 22 L52 54" stroke="#f6f6f6" strokeWidth="1.4" />
          <path data-intro-mark d="M32 42 H48" stroke="#97ae8e" strokeWidth="1.4" />
        </svg>
        <p className="intro-word">
          {WORD.split("").map((char, index) => (
            <span key={`${char}-${index}`} className="intro-char">
              {char}
            </span>
          ))}
        </p>
        <p data-intro-sub className="intro-sub">
          Tech Solutions
        </p>
      </div>
      <span data-intro-bar className="intro-bar" aria-hidden="true" />
    </div>
  );
}
