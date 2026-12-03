import { bindTilt } from "./interact";
import { EASE, gsap, MOBILE, MOTION, DESKTOP, FINE, headerStart, pinVars, settle } from "./gsap";
import { afterIntro } from "./introState";
import { playHeading, scrollHeading, scrubWords } from "./text";
import { fromReveal } from "./reveal";

function heroEntrance(root) {
  const title = root.querySelector("[data-hero-title]");
  const visual = root.querySelector("[data-hero-visual]");
  const kicker = root.querySelector("[data-hero-kicker]");
  const copy = root.querySelector("[data-hero-copy]");
  const ctas = root.querySelectorAll("[data-hero-cta] .btn");
  const visualCopy = root.querySelector("[data-hero-visual-copy]");
  const caption = root.querySelector("[data-hero-caption]");
  const orbit = root.querySelector("[data-hero-orbit]");
  const hint = root.querySelector("[data-hero-scroll]");
  const split = playHeading(title, { hold: true });
  let timeline;

  if (visual) gsap.set(visual, { autoAlpha: 0 });
  if (orbit) gsap.set(orbit, { opacity: 0, scale: 0.94, transformOrigin: "50% 50%" });
  if (kicker) gsap.set(kicker, { opacity: 0, y: 10 });
  if (copy) gsap.set(copy, { opacity: 0, y: 18 });
  if (ctas.length) gsap.set(ctas, { opacity: 0, y: 16 });
  if (visualCopy) gsap.set(visualCopy.children, { opacity: 0, y: 18 });
  if (caption) gsap.set(caption, { opacity: 0, y: 12 });
  if (hint) gsap.set(hint, { opacity: 0, y: 8 });

  const cancel = afterIntro(() => {
    split?.play();
    timeline = gsap.timeline({ defaults: { ease: EASE.enter, overwrite: "auto" } });
    if (visual) timeline.to(visual, { autoAlpha: 1, duration: 1.05, ease: EASE.glide }, 0);
    if (orbit) timeline.to(orbit, { opacity: 1, scale: 1, duration: 1.15, ease: EASE.glide }, 0.08);
    if (kicker) timeline.to(kicker, { opacity: 1, y: 0, duration: 0.6, ease: EASE.soft }, 0.04);
    if (copy) timeline.to(copy, { opacity: 1, y: 0, duration: 0.75 }, 0.22);
    if (visualCopy) timeline.to(visualCopy.children, { opacity: 1, y: 0, stagger: 0.08, duration: 0.7 }, 0.28);
    if (ctas.length) timeline.to(ctas, { opacity: 1, y: 0, stagger: 0.07, duration: 0.6, ease: EASE.soft }, 0.4);
    if (caption) timeline.to(caption, { opacity: 1, y: 0, duration: 0.5, ease: EASE.soft }, 0.5);
    if (hint) timeline.to(hint, { opacity: 1, y: 0, duration: 0.45, ease: EASE.soft }, 0.58);
    timeline.eventCallback("onComplete", () => {
      settle(visual, "opacity,visibility");
      settle(kicker);
      settle(copy, "transform,opacity");
      settle(ctas);
      if (visualCopy) settle(visualCopy.children);
      settle(caption);
      settle(hint);
    });
  });

  return () => {
    cancel();
    timeline?.kill();
    split?.revert();
  };
}

function heroScene(root) {
  const stage = root.querySelector("[data-hero-stage]");
  const visual = root.querySelector("[data-hero-visual]");
  const lead = root.querySelector("[data-hero-lead]");
  const wash = root.querySelector("[data-hero-wash]");
  if (!stage) return undefined;

  const timeline = gsap.timeline({
    defaults: { ease: EASE.none },
    scrollTrigger: pinVars(stage, { start: headerStart, end: "+=72%" }),
  });

  if (visual) {
    timeline.fromTo(
      visual,
      { scale: 1 },
      { scale: 1.9, transformOrigin: "75% 50%", duration: 1, immediateRender: false },
      0
    );
  }
  if (lead) {
    timeline.fromTo(lead, { y: 0 }, { y: -64, duration: 0.5, immediateRender: false }, 0.42);
    timeline.to(lead, { autoAlpha: 0, duration: 0.36, immediateRender: false }, 0.58);
  }
  if (wash) timeline.fromTo(wash, { opacity: 0 }, { opacity: 1, duration: 0.34, immediateRender: false }, 0.66);

  return () => {
    gsap.set([visual, lead, wash].filter(Boolean), { clearProps: "transform,opacity,visibility" });
  };
}

function heroParallax(root) {
  const hero = root.querySelector("[data-hero]");
  const media = root.querySelector("[data-hero-media]");
  if (!hero || !media) return;
  gsap.fromTo(media, { yPercent: 0 }, {
    yPercent: 8,
    ease: EASE.none,
    immediateRender: false,
    scrollTrigger: { trigger: hero, start: "top bottom", end: "bottom top", scrub: true },
  });
}

function heroPointer(root) {
  const visual = root.querySelector("[data-hero-visual]");
  const glow = root.querySelector("[data-hero-glow]");
  if (!visual || !glow) return undefined;

  gsap.set(glow, { xPercent: -50, yPercent: -50, opacity: 0 });
  const xTo = gsap.quickTo(glow, "x", { duration: 0.6, ease: EASE.soft });
  const yTo = gsap.quickTo(glow, "y", { duration: 0.6, ease: EASE.soft });
  let shown = false;
  let rect = visual.getBoundingClientRect();

  const onMove = (event) => {
    xTo(event.clientX - rect.left);
    yTo(event.clientY - rect.top);
    if (!shown) {
      shown = true;
      gsap.to(glow, { opacity: 1, duration: 0.35, ease: EASE.soft, overwrite: "auto" });
    }
  };
  const onLeave = () => {
    shown = false;
    gsap.to(glow, { opacity: 0, duration: 0.4, ease: EASE.soft, overwrite: "auto" });
  };
  const onEnter = () => {
    rect = visual.getBoundingClientRect();
  };
  visual.addEventListener("pointermove", onMove);
  visual.addEventListener("pointerenter", onEnter);
  visual.addEventListener("pointerleave", onLeave);
  return () => {
    visual.removeEventListener("pointermove", onMove);
    visual.removeEventListener("pointerenter", onEnter);
    visual.removeEventListener("pointerleave", onLeave);
  };
}

function servicesMotion(root) {
  const section = root.querySelector("[data-services]");
  const head = root.querySelector("[data-services-head]");
  const bar = root.querySelector("[data-services-bar]");
  const indexes = gsap.utils.toArray(root.querySelectorAll("[data-service-index]"));
  const titles = gsap.utils.toArray(root.querySelectorAll("[data-service-title]"));
  const heading = scrollHeading(root.querySelector("[data-services-title]"), head || section);

  if (section && (indexes.length || titles.length || bar)) {
    const timeline = gsap.timeline({
      defaults: { ease: EASE.none },
      scrollTrigger: {
        trigger: section,
        start: "top 84%",
        end: "top 46%",
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    if (bar) timeline.fromTo(bar, { scaleY: 0 }, { scaleY: 1, transformOrigin: "top center", duration: 0.7 }, 0);
    const summaries = gsap.utils.toArray(root.querySelectorAll("[data-service-summary]"));
    if (indexes.length) {
      timeline.fromTo(indexes, { yPercent: 110 }, { yPercent: 0, stagger: 0.1, duration: 0.28 }, 0);
    }
    if (titles.length) {
      timeline.fromTo(titles, { yPercent: 110 }, { yPercent: 0, stagger: 0.1, duration: 0.28 }, 0.04);
    }
    if (summaries.length) {
      timeline.fromTo(summaries, { yPercent: 110 }, { yPercent: 0, stagger: 0.1, duration: 0.28 }, 0.06);
    }
  }

  return () => heading?.revert();
}

function studioPin(root) {
  const pin = root.querySelector("[data-studio-pin]");
  const stage = root.querySelector("[data-studio-stage]");
  const chapters = gsap.utils.toArray(root.querySelectorAll("[data-chapter]"));
  const frame = root.querySelector("[data-studio-frame]");
  const nums = gsap.utils.toArray(root.querySelectorAll("[data-studio-num]"));
  const layers = gsap.utils.toArray(root.querySelectorAll("[data-studio-layer]"));
  const ticks = gsap.utils.toArray(root.querySelectorAll("[data-studio-tick]"));
  if (!pin || !stage || chapters.length < 2) return undefined;

  gsap.set(stage, { display: "grid" });
  gsap.set(chapters, { gridArea: "1 / 1" });
  gsap.set(chapters.slice(1), { autoAlpha: 0 });
  gsap.set(nums.slice(1), { autoAlpha: 0 });
  gsap.set(layers.slice(1), { autoAlpha: 0 });
  gsap.set(ticks, { scaleX: 0.35, transformOrigin: "left center" });
  if (ticks[0]) gsap.set(ticks[0], { scaleX: 1 });

  const tl = gsap.timeline({
    defaults: { ease: EASE.none },
    scrollTrigger: pinVars(pin, {
      start: headerStart,
      end: () => `+=${Math.round(window.innerHeight * 1.35)}`,
    }),
  });

  const span = chapters.length - 1;
  if (frame) {
    const drawing = frame.querySelector("svg");
    if (drawing) {
      tl.fromTo(
        drawing,
        { rotate: -8, scale: 1.08 },
        { rotate: 7, scale: 1, transformOrigin: "50% 42%", duration: span, immediateRender: false },
        0
      );
    }
  }

  chapters.forEach((chapter, index) => {
    if (!index) return;
    const position = index - 1;
    tl.to(chapters[index - 1], { autoAlpha: 0, yPercent: -14, duration: 0.55 }, position);
    tl.fromTo(
      chapter,
      { autoAlpha: 0, yPercent: 18 },
      { autoAlpha: 1, yPercent: 0, duration: 0.55, immediateRender: false },
      position
    );
    if (nums[index - 1] && nums[index]) {
      tl.to(nums[index - 1], { autoAlpha: 0, yPercent: -28, duration: 0.45 }, position);
      tl.fromTo(
        nums[index],
        { autoAlpha: 0, yPercent: 30 },
        { autoAlpha: 1, yPercent: 0, duration: 0.45, immediateRender: false },
        position
      );
    }
    if (layers[index - 1] && layers[index]) {
      tl.to(layers[index - 1], { autoAlpha: 0, scale: 1.06, duration: 0.55 }, position);
      tl.fromTo(
        layers[index],
        { autoAlpha: 0, scale: 1.12 },
        { autoAlpha: 1, scale: 1, duration: 0.55, immediateRender: false },
        position
      );
    }
    if (ticks[index]) tl.to(ticks[index], { scaleX: 1, duration: 0.28 }, position);
  });

  return () => {
    gsap.set([stage, chapters, pin, frame, ...nums, ...layers, ...ticks], { clearProps: "all" });
  };
}

function studioMotion(root) {
  const section = root.querySelector("[data-studio]");
  const heading = scrollHeading(root.querySelector("[data-studio-title]"), section, "left");
  fromReveal(root.querySelector("[data-studio-link]"), { variant: "up", trigger: section });
  return () => heading?.revert();
}

function workMotion(root, mm) {
  const section = root.querySelector("[data-work]");
  const track = root.querySelector("[data-work-track]");
  const progress = root.querySelector("[data-work-progress]");
  if (!section || !track) return;

  mm.add(MOTION, () => {
    const heading = scrollHeading(root.querySelector("[data-work-title]"), section);
    fromReveal(root.querySelector("[data-work-link]"), { variant: "left", trigger: section });
    return () => heading?.revert();
  });

  mm.add(DESKTOP, () => {
    track.classList.add("is-row");
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 72);
    if (distance() < 80) return () => track.classList.remove("is-row");

    const cards = gsap.utils.toArray(track.children);
    cards.forEach((card) => card.classList.add("is-ready"));
    const setProgress = progress ? gsap.quickSetter(progress, "scaleX") : null;
    if (progress) gsap.set(progress, { transformOrigin: "left center", scaleX: 0 });

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: EASE.none,
      scrollTrigger: pinVars(section, {
        start: headerStart,
        end: () => `+=${Math.max(distance(), window.innerHeight * 0.85)}`,
        onUpdate: (self) => setProgress?.(self.progress),
      }),
    });

    cards.forEach((card) => {
      const shift = card.querySelector("[data-work-shift]");
      if (!shift) return;
      gsap.fromTo(shift, { scale: 1.12 }, {
        scale: 1,
        transformOrigin: "50% 40%",
        ease: EASE.none,
        immediateRender: false,
        scrollTrigger: {
          trigger: card,
          containerAnimation: tween,
          start: "left 100%",
          end: "left 35%",
          scrub: true,
        },
      });
    });

    return () => {
      track.classList.remove("is-row");
      gsap.set(track, { clearProps: "transform" });
      if (progress) gsap.set(progress, { clearProps: "transform" });
    };
  });

  mm.add(MOBILE, () => {
    gsap.fromTo(track.children, { y: 32, autoAlpha: 0 }, {
      y: 0,
      autoAlpha: 1,
      stagger: 0.06,
      ease: EASE.none,
      scrollTrigger: { trigger: section, start: "top 88%", end: "top 42%", scrub: true },
    });
  });
}

function industriesMotion(root) {
  const section = root.querySelector("[data-industries]");
  const split = scrubWords(root.querySelector("[data-industries-copy]"), section);
  const marquee = root.querySelector("[data-industry-marquee]");
  let tween;
  let observer;
  if (marquee) {
    tween = gsap.to(marquee, { xPercent: -50, duration: 28, ease: EASE.none, repeat: -1, force3D: true, paused: true });
    observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) tween.play();
      else tween.pause();
    });
    observer.observe(section || marquee);
  }
  if (section) {
    gsap.fromTo(section, { backgroundColor: "#f6f6f6" }, {
      backgroundColor: "#c9d8c5",
      ease: EASE.none,
      immediateRender: false,
      scrollTrigger: { trigger: section, start: "bottom 85%", end: "bottom 15%", scrub: true },
    });
  }
  fromReveal(root.querySelectorAll("[data-industry]"), {
    variant: "up",
    trigger: root.querySelector("[data-industry-grid]") || section,
    stagger: 0.04,
  });
  return () => {
    split?.revert();
    observer?.disconnect();
    tween?.kill();
  };
}

function teamMotion(root) {
  const section = root.querySelector("[data-home-team]");
  const split = scrollHeading(root.querySelector("[data-home-team-title]"), section, "right");
  const portraits = root.querySelectorAll("[data-home-portrait]");
  if (section && portraits.length) {
    gsap.fromTo(portraits, { scale: 1.2 }, {
      scale: 1,
      transformOrigin: "50% 30%",
      ease: EASE.none,
      stagger: 0.05,
      immediateRender: false,
      scrollTrigger: { trigger: section, start: "top 80%", end: "top 40%", scrub: true },
    });
  }
  return () => split?.revert();
}

export function animateHome(root, mm) {
  mm.add(MOTION, () => {
    const cleanups = [heroEntrance(root), servicesMotion(root), studioMotion(root), industriesMotion(root), teamMotion(root)];
    const float = root.querySelector("[data-hero-float]");
    let floatIn;
    let floatLoop;
    const cancel = afterIntro(() => {
      if (!float) return;
      floatIn = gsap.fromTo(float, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: EASE.soft });
      floatLoop = gsap.to(float, { y: -10, duration: 4.2, ease: EASE.drift, yoyo: true, repeat: -1, delay: 0.45 });
    });
    return () => {
      cancel();
      floatIn?.kill();
      floatLoop?.kill();
      cleanups.forEach((fn) => fn && fn());
    };
  });

  mm.add(DESKTOP, () => {
    const releaseHero = heroScene(root);
    const releaseStudio = studioPin(root);
    return () => {
      releaseHero?.();
      releaseStudio?.();
    };
  });

  mm.add(MOBILE, () => {
    heroParallax(root);
    const chapters = root.querySelectorAll("[data-chapter]");
    const stage = root.querySelector("[data-studio-stage]");
    if (chapters.length && stage) {
      gsap.fromTo(chapters, { y: 28, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        stagger: 0.05,
        ease: EASE.none,
        scrollTrigger: { trigger: stage, start: "top 86%", end: "bottom 70%", scrub: true },
      });
    }
  });

  mm.add(FINE, () => {
    const stopGlow = heroPointer(root);
    const stopTilt = bindTilt(root.querySelectorAll("[data-industry]"), { max: 4 });
    return () => {
      stopGlow?.();
      stopTilt?.();
    };
  });

  workMotion(root, mm);
}
