import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { EASE, FINE, gsap } from "../motion/gsap";

const DEFAULT_BG = { r: 246, g: 246, b: 246 };
const L_TEAL = 0.165;
const L_LIGHT = 0.922;
const L_INK = 0.025;
const COLOR_CACHE = new Map();

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function parseUnit(token, max) {
  if (!token) return 0;
  const trimmed = token.trim();
  if (trimmed.endsWith("%")) return (parseFloat(trimmed) / 100) * max;
  return parseFloat(trimmed);
}

function oklabToSrgb(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(0, c), 1 / 2.4) - 0.055);
  return {
    r: clampByte(toSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) * 255),
    g: clampByte(toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) * 255),
    b: clampByte(toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s) * 255),
  };
}

function parseColor(value) {
  if (!value || value === "transparent") return null;
  if (COLOR_CACHE.has(value)) return COLOR_CACHE.get(value);

  let parsed = null;
  const rgbMatch = value.match(/^rgba?\((.+)\)$/i);
  if (rgbMatch) {
    const [channels, alphaPart] = rgbMatch[1].split("/");
    const parts = channels.trim().split(/[\s,]+/);
    if (parts.length >= 3) {
      const r = parseUnit(parts[0], 255);
      const g = parseUnit(parts[1], 255);
      const b = parseUnit(parts[2], 255);
      const a = alphaPart !== undefined ? parseUnit(alphaPart, 1) : parts[3] !== undefined ? parseUnit(parts[3], 1) : 1;
      if (a > 0.01) parsed = { r: clampByte(r), g: clampByte(g), b: clampByte(b), a: Math.min(1, a) };
    }
  } else {
    const srgbMatch = value.match(/^color\(srgb\s+([^/)]+)(?:\/\s*([^)]+))?\)$/i);
    if (srgbMatch) {
      const parts = srgbMatch[1].trim().split(/\s+/);
      if (parts.length >= 3) {
        const a = srgbMatch[2] !== undefined ? parseUnit(srgbMatch[2], 1) : 1;
        if (a > 0.01) {
          parsed = {
            r: clampByte(parseFloat(parts[0]) * 255),
            g: clampByte(parseFloat(parts[1]) * 255),
            b: clampByte(parseFloat(parts[2]) * 255),
            a: Math.min(1, a),
          };
        }
      }
    } else {
      const labMatch = value.match(/^oklab\(([^/)]+)(?:\/\s*([^)]+))?\)$/i);
      if (labMatch) {
        const parts = labMatch[1].trim().split(/\s+/);
        if (parts.length >= 3) {
          const a = labMatch[2] !== undefined ? parseUnit(labMatch[2], 1) : 1;
          if (a > 0.01) {
            const L = parseUnit(parts[0], 1);
            const ca = parseUnit(parts[1], 0.4);
            const cb = parseUnit(parts[2], 0.4);
            parsed = { ...oklabToSrgb(L, ca, cb), a: Math.min(1, a) };
          }
        }
      }
    }
  }

  if (COLOR_CACHE.size > 200) COLOR_CACHE.clear();
  COLOR_CACHE.set(value, parsed);
  return parsed;
}

function matrixScale(transform) {
  if (!transform || transform === "none") return 0;
  const match = transform.match(/^matrix\(([^)]+)\)$/);
  if (!match) return 0;
  const [a, b] = match[1].split(",").map(parseFloat);
  return Math.hypot(a || 0, b || 0);
}

function sampleBgAt(x, y) {
  const stack = document.elementsFromPoint(x, y);
  const layers = [];

  for (const el of stack) {
    if (el.closest?.(".cursor-fx")) continue;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") continue;
    const op = parseFloat(style.opacity);
    if (Number.isNaN(op) || op <= 0.02) continue;

    if (el.matches?.(".btn")) {
      const before = getComputedStyle(el, "::before");
      if (el.matches(":hover, :focus-visible") || matrixScale(before.transform) > 0.15) {
        const bc = parseColor(before.backgroundColor);
        if (bc && bc.a * op > 0.02) {
          layers.push({ r: bc.r, g: bc.g, b: bc.b, a: Math.min(1, bc.a * op) });
        }
      }
    }

    const bg = parseColor(style.backgroundColor);
    if (bg && bg.a * op > 0.02) {
      layers.push({ r: bg.r, g: bg.g, b: bg.b, a: Math.min(1, bg.a * op) });
    }
  }

  let r = 0;
  let g = 0;
  let b = 0;
  let alpha = 0;
  for (const layer of layers) {
    const factor = (1 - alpha) * layer.a;
    r += layer.r * factor;
    g += layer.g * factor;
    b += layer.b * factor;
    alpha += factor;
    if (alpha >= 0.99) break;
  }

  if (alpha < 1) {
    const rem = 1 - alpha;
    r += DEFAULT_BG.r * rem;
    g += DEFAULT_BG.g * rem;
    b += DEFAULT_BG.b * rem;
  }

  return { r, g, b };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = (channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(l1, l2) {
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function chooseTone(rgb) {
  const bgL = relativeLuminance(rgb);
  if (contrastRatio(bgL, L_TEAL) >= 3.0) return "teal";
  return contrastRatio(bgL, L_LIGHT) >= contrastRatio(bgL, L_INK) ? "light" : "ink";
}

export default function CursorFollow() {
  const root = useRef(null);
  const ring = useRef(null);
  const dot = useRef(null);
  const label = useRef(null);
  const resyncRef = useRef(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(FINE, () => {
      const ringEl = ring.current;
      const dotEl = dot.current;
      const rootEl = root.current;
      const labelEl = label.current;
      if (!ringEl || !dotEl || !rootEl || !labelEl) return undefined;

      gsap.set([ringEl, dotEl, labelEl], { xPercent: -50, yPercent: -50 });
      const xRing = gsap.quickTo(ringEl, "x", { duration: 0.5, ease: EASE.soft });
      const yRing = gsap.quickTo(ringEl, "y", { duration: 0.5, ease: EASE.soft });
      const xDot = gsap.quickTo(dotEl, "x", { duration: 0.14, ease: EASE.soft });
      const yDot = gsap.quickTo(dotEl, "y", { duration: 0.14, ease: EASE.soft });
      const xLabel = gsap.quickTo(labelEl, "x", { duration: 0.5, ease: EASE.soft });
      const yLabel = gsap.quickTo(labelEl, "y", { duration: 0.5, ease: EASE.soft });
      const scale = gsap.quickTo(ringEl, "scale", { duration: 0.4, ease: EASE.soft });
      let current = "";
      let hot = false;
      let tone = "teal";
      let lastX = null;
      let lastY = null;
      let queued = null;
      let frame = 0;

      const syncTone = (x, y) => {
        const nextTone = chooseTone(sampleBgAt(x, y));
        if (nextTone !== tone) {
          tone = nextTone;
          rootEl.dataset.tone = tone;
        }
      };

      const flush = () => {
        frame = 0;
        const event = queued;
        queued = null;
        if (event) {
          lastX = event.clientX;
          lastY = event.clientY;
          rootEl.classList.add("is-on");
          document.documentElement.classList.add("has-cursor");
          xRing(lastX);
          yRing(lastY);
          xDot(lastX);
          yDot(lastY);
          xLabel(lastX + 22);
          yLabel(lastY + 22);
          const marked = event.target?.closest?.("[data-cursor]");
          const text = marked?.getAttribute("data-cursor") || "";
          const nextHot = Boolean(event.target?.closest?.("a, button, .service-row, .lift-card, .tilt-card, input, textarea"));
          if (nextHot !== hot) {
            hot = nextHot;
            ringEl.classList.toggle("is-hot", hot);
          }
          scale(text ? 1.7 : hot ? 1.4 : 1);
          if (text !== current) {
            current = text;
            labelEl.textContent = text;
            gsap.to(labelEl, { opacity: text ? 1 : 0, duration: 0.2, ease: EASE.soft, overwrite: "auto" });
          }
        }
        if (lastX !== null && lastY !== null) {
          syncTone(lastX, lastY);
        }
      };

      const scheduleToneCheck = () => {
        if (lastX === null || lastY === null || frame) return;
        frame = requestAnimationFrame(flush);
      };

      const onMove = (event) => {
        queued = event;
        if (!frame) frame = requestAnimationFrame(flush);
      };

      resyncRef.current = scheduleToneCheck;
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("scroll", scheduleToneCheck, { passive: true });
      window.addEventListener("transitionend", scheduleToneCheck, { passive: true });

      return () => {
        resyncRef.current = null;
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", scheduleToneCheck);
        window.removeEventListener("transitionend", scheduleToneCheck);
        document.documentElement.classList.remove("has-cursor");
      };
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => resyncRef.current?.(), 480);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return (
    <div ref={root} className="cursor-fx" data-tone="teal" aria-hidden="true">
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
      <div ref={label} className="cursor-label" />
    </div>
  );
}
