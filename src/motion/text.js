import { EASE, gsap, SCRUB, ScrollTrigger, settle, SplitText } from "./gsap";

function piecesFor(self, mode) {
  if (mode === "words") return self.words;
  return self.lines;
}

function modeFor(el) {
  if (!el) return "lines";
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  if (mobile) return "lines";
  return (el.textContent || "").trim().length > 42 ? "lines" : "words";
}

function shiftFor(direction) {
  if (direction === "right") return { yPercent: 108, staggerFrom: "end" };
  if (direction === "left") return { yPercent: 108, staggerFrom: "start" };
  return { yPercent: 108, staggerFrom: "center" };
}

function mountSplit(el, { delay = 0, direction = "up", hold = false, scroll = null, mode = modeFor(el), ease = EASE.enter } = {}) {
  if (!el) return null;
  const shift = shiftFor(direction);
  let settled = false;
  let tween = null;
  let playNow = !hold;

  const split = SplitText.create(el, {
    type: mode === "words" ? "lines,words" : "lines",
    mask: "lines",
    tag: "span",
    linesClass: "split-line",
    wordsClass: "split-word",
    aria: "auto",
    autoSplit: true,
    onSplit(self) {
      const parts = piecesFor(self, mode);
      if (!parts?.length) return undefined;
      if (settled) {
        gsap.set(parts, { yPercent: 0 });
        return undefined;
      }
      const each = mode === "words" ? Math.min(0.04, 0.48 / parts.length) : 0.07;
      tween = gsap.fromTo(
        parts,
        { yPercent: shift.yPercent },
        {
          yPercent: 0,
          duration: mode === "words" ? 0.82 : 0.9,
          delay,
          paused: hold && !playNow,
          stagger: { each, from: shift.staggerFrom },
          ease,
          overwrite: "auto",
          scrollTrigger: scroll || undefined,
          onComplete: () => {
            settled = true;
          },
        }
      );
      if (playNow && hold) tween.play();
      return tween;
    },
  });

  return {
    revert() {
      split.revert();
    },
    play() {
      playNow = true;
      tween?.play();
    },
  };
}

export function playHeading(el, options) {
  return mountSplit(el, options);
}

export function scrollHeading(el, trigger, direction = "up") {
  if (!el) return null;
  const target = trigger || el;
  let created = null;
  const watcher = ScrollTrigger.create({
    trigger: target,
    start: "top bottom",
    once: true,
    onEnter: () => {
      created = mountSplit(el, {
        direction,
        scroll: {
          trigger: target,
          start: "top 86%",
          once: true,
        },
      });
    },
  });
  return {
    revert() {
      watcher.kill();
      created?.revert();
    },
  };
}

export function scrubWords(el, trigger) {
  if (!el) return null;
  const mobile = window.matchMedia("(max-width: 1023px)").matches;
  if (mobile) {
    const tween = gsap.from(el, {
      y: 16,
      opacity: 0,
      duration: 0.7,
      ease: EASE.enter,
      scrollTrigger: { trigger: trigger || el, start: "top 90%", once: true },
      onComplete: () => settle(el),
    });
    return {
      revert() {
        tween.scrollTrigger?.kill();
        tween.kill();
      },
    };
  }

  const target = trigger || el;
  let created = null;
  const watcher = ScrollTrigger.create({
    trigger: target,
    start: "top bottom",
    once: true,
    onEnter: () => {
      created = mountSplit(el, {
        mode: "lines",
        ease: EASE.none,
        scroll: {
          trigger: target,
          start: "top 82%",
          end: "top 50%",
          scrub: SCRUB.parallax,
        },
      });
    },
  });
  return {
    revert() {
      watcher.kill();
      created?.revert();
    },
  };
}
