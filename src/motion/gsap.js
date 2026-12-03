import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { introPlaying } from "./introState";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip, Observer);

function defineEase(name, curve) {
  if (!CustomEase.get(name)) CustomEase.create(name, curve);
}

defineEase("cinema", "0.76, 0, 0.24, 1");
defineEase("enter", "0.16, 1, 0.3, 1");
defineEase("soft", "0.22, 1, 0.36, 1");
defineEase("glide", "0.45, 0, 0.15, 1");
defineEase("exit", "0.55, 0, 0.85, 0");

export const EASE = {
  enter: "enter",
  soft: "soft",
  glide: "glide",
  cinema: "cinema",
  exit: "exit",
  drift: "sine.inOut",
  none: "none",
};

// Direct scroll linkage. A number here is seconds of catch-up, which reads as input lag.
export const SCRUB = {
  glide: true,
  parallax: true,
};

ScrollTrigger.config({
  ignoreMobileResize: true,
  limitCallbacks: true,
});

export const MOTION = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
export const MOBILE = "(max-width: 1023px) and (prefers-reduced-motion: no-preference)";
export const FINE = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function markReady(target) {
  gsap.utils.toArray(target).forEach((node) => {
    if (node?.classList) node.classList.add("is-ready");
  });
}

export function settle(target, props = "transform,opacity") {
  if (!target) return;
  const nodes = gsap.utils.toArray(target).filter(Boolean);
  markReady(nodes);
  nodes.forEach((node) => {
    const tilted = node.dataset?.tilt === "1" || node.classList?.contains("tilt-card");
    gsap.set(node, { clearProps: tilted ? "opacity" : props });
  });
}

let refreshTimer = 0;
let refreshFrame = 0;

export function refreshScroll() {
  if (typeof window === "undefined") return;
  window.clearTimeout(refreshTimer);
  window.cancelAnimationFrame(refreshFrame);
  refreshTimer = window.setTimeout(() => {
    refreshFrame = window.requestAnimationFrame(() => {
      if (introPlaying()) {
        refreshScroll();
        return;
      }
      ScrollTrigger.refresh();
    });
  }, 160);
}

export function headerStart() {
  const header = document.querySelector(".site-header");
  return `top ${(header?.offsetHeight || 80)}px`;
}

export function pinVars(trigger, extra = {}) {
  return {
    trigger,
    pin: true,
    pinSpacing: true,
    anticipatePin: 0,
    invalidateOnRefresh: true,
    scrub: true,
    ...extra,
  };
}

export { gsap, ScrollTrigger, SplitText, Flip, Observer };
