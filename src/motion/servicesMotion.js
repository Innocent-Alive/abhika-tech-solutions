import { EASE, gsap, DESKTOP, MOBILE, MOTION, headerStart, pinVars } from "./gsap";
import { fromReveal } from "./reveal";

export function animateServices(root, mm) {
  const track = root.querySelector("[data-rail-track]");
  const pin = root.querySelector("[data-rail-pin]");
  const progress = root.querySelector("[data-rail-progress]");
  const count = root.querySelector("[data-rail-count]");

  mm.add(DESKTOP, () => {
    if (!track || !pin) return undefined;
    track.classList.add("is-rail");
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    if (distance() < 48) {
      track.classList.remove("is-rail");
      return undefined;
    }

    const cards = gsap.utils.toArray(track.children);
    const setProgress = progress ? gsap.quickSetter(progress, "scaleX") : null;
    if (progress) gsap.set(progress, { transformOrigin: "left center", scaleX: 0 });
    let lastIndex = 0;

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: EASE.none,
      scrollTrigger: pinVars(pin, {
        start: headerStart,
        end: () => `+=${Math.max(distance(), window.innerHeight * 0.8)}`,
        onUpdate: (self) => {
          setProgress?.(self.progress);
          if (!count || cards.length < 2) return;
          const index = Math.min(cards.length - 1, Math.round(self.progress * (cards.length - 1)));
          if (index === lastIndex) return;
          lastIndex = index;
          count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
        },
      }),
    });

    cards.forEach((card) => {
      const indexEl = card.querySelector("[data-rail-index]");
      const title = card.querySelector("[data-rail-title]");
      if (indexEl) {
        gsap.fromTo(indexEl, { yPercent: 18, scale: 0.9 }, {
          yPercent: 0,
          scale: 1,
          transformOrigin: "0% 80%",
          ease: EASE.none,
          immediateRender: false,
          scrollTrigger: {
            trigger: card,
            containerAnimation: tween,
            start: "left 96%",
            end: "left 42%",
            scrub: true,
          },
        });
      }
      if (!title) return;
      gsap.fromTo(title, { yPercent: 24 }, {
        yPercent: 0,
        ease: EASE.none,
        immediateRender: false,
        scrollTrigger: {
          trigger: card,
          containerAnimation: tween,
          start: "left 92%",
          end: "left 48%",
          scrub: true,
        },
      });
    });

    cards.forEach((card, index) => {
      const link = card.querySelector("a");
      if (!link) return;
      const onFocus = () => {
        const st = tween.scrollTrigger;
        if (!st) return;
        const progressValue = cards.length < 2 ? 0 : index / (cards.length - 1);
        window.scrollTo(0, st.start + (st.end - st.start) * progressValue);
      };
      link.addEventListener("focus", onFocus);
      card._focusRail = onFocus;
    });

    return () => {
      track.classList.remove("is-rail");
      gsap.set(track, { clearProps: "transform" });
      if (progress) gsap.set(progress, { clearProps: "transform" });
      cards.forEach((card) => {
        const link = card.querySelector("a");
        if (link && card._focusRail) link.removeEventListener("focus", card._focusRail);
      });
    };
  });

  mm.add(MOBILE, () => {
    if (!track) return undefined;
    fromReveal(track.children, { variant: "up", trigger: track, stagger: 0.08, start: "top 88%" });
    return undefined;
  });

  mm.add(MOTION, () => {
    fromReveal(root.querySelector("[data-service-note]"), {
      variant: "up",
      trigger: root.querySelector("[data-service-note]"),
    });
  });
}
