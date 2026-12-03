import { EASE, gsap, settle } from "./gsap";

const shifts = {
  up: (distance) => ({ y: 24 * distance, opacity: 0 }),
  down: (distance) => ({ y: -18 * distance, opacity: 0 }),
  left: (distance) => ({ x: -28 * distance, opacity: 0 }),
  right: (distance) => ({ x: 28 * distance, opacity: 0 }),
  scale: () => ({ y: 16, scale: 0.985, opacity: 0 }),
  wipe: (distance) => ({ y: 22 * distance, opacity: 0 }),
  wipeLeft: (distance) => ({ x: -24 * distance, opacity: 0 }),
  wipeRight: (distance) => ({ x: 24 * distance, opacity: 0 }),
};

export function fromReveal(targets, { variant = "up", trigger, delay = 0, stagger = 0, start = "top 86%" } = {}) {
  const nodes = gsap.utils.toArray(targets).filter(Boolean);
  if (!nodes.length) return null;

  const mobile = window.matchMedia("(max-width: 1023px)").matches;
  const distance = mobile ? 0.65 : 1;
  const build = shifts[variant] || shifts.up;
  const from = build(distance);
  const step = stagger ? (mobile ? Math.min(stagger, 0.05) : stagger) : 0;

  return gsap.fromTo(
    nodes,
    from,
    {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: mobile ? 0.68 : 0.82,
      delay: mobile ? Math.min(delay, 0.04) : delay,
      stagger: step,
      ease: EASE.enter,
      immediateRender: true,
      overwrite: "auto",
      scrollTrigger: trigger
        ? {
            trigger,
            start,
            once: true,
          }
        : undefined,
      onComplete: () => settle(nodes),
    }
  );
}
