import { useLayoutEffect, useRef } from "react";
import { EASE, FINE, gsap } from "../motion/gsap";

export default function CursorFollow() {
  const root = useRef(null);
  const ring = useRef(null);
  const dot = useRef(null);
  const label = useRef(null);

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
      let queued = null;
      let frame = 0;

      const flush = () => {
        frame = 0;
        const event = queued;
        if (!event) return;
        rootEl.classList.add("is-on");
        document.documentElement.classList.add("has-cursor");
        xRing(event.clientX);
        yRing(event.clientY);
        xDot(event.clientX);
        yDot(event.clientY);
        xLabel(event.clientX + 22);
        yLabel(event.clientY + 22);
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
      };

      const onMove = (event) => {
        queued = event;
        if (!frame) frame = requestAnimationFrame(flush);
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onMove);
        document.documentElement.classList.remove("has-cursor");
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="cursor-fx" aria-hidden="true">
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
      <div ref={label} className="cursor-label" />
    </div>
  );
}
