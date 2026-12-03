import { EASE, gsap } from "./gsap";

function bindScrollDirty() {
  let generation = 0;
  const mark = () => {
    generation += 1;
  };
  window.addEventListener("scroll", mark, { passive: true });
  window.addEventListener("resize", mark);
  return {
    read(el) {
      if (el._boundsGen !== generation || !el._bounds) {
        el._bounds = el.getBoundingClientRect();
        el._boundsGen = generation;
      }
      return el._bounds;
    },
    destroy() {
      window.removeEventListener("scroll", mark);
      window.removeEventListener("resize", mark);
    },
  };
}

export function bindMagnetic(root = document) {
  const cleanups = [];
  const bounds = bindScrollDirty();
  root.querySelectorAll(".btn, .magnetic").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.55, ease: EASE.soft });
    const yTo = gsap.quickTo(el, "y", { duration: 0.55, ease: EASE.soft });

    const onMove = (event) => {
      const rect = bounds.read(el);
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);
      const strength = rect.width > 300 ? 0.08 : rect.width < 56 ? 0.28 : 0.18;
      xTo(relX * strength);
      yTo(relY * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
      el._boundsGen = -1;
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.set(el, { clearProps: "x,y" });
    });
  });

  return () => {
    bounds.destroy();
    cleanups.forEach((fn) => fn());
  };
}

export function bindButtonOrigin(root = document) {
  const cleanups = [];
  root.querySelectorAll(".btn").forEach((el) => {
    const onEnter = (event) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--px", `${event.clientX - rect.left}px`);
      el.style.setProperty("--py", `${event.clientY - rect.top}px`);
    };
    el.addEventListener("pointerenter", onEnter);
    cleanups.push(() => el.removeEventListener("pointerenter", onEnter));
  });
  return () => cleanups.forEach((fn) => fn());
}

export function bindMediaOrigin(root = document) {
  const cleanups = [];
  const bounds = bindScrollDirty();
  root.querySelectorAll("[data-frame]").forEach((el) => {
    const onMove = (event) => {
      const rect = bounds.read(el);
      if (!rect.width || !rect.height) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      el.style.setProperty("--ox", `${x}%`);
      el.style.setProperty("--oy", `${y}%`);
    };
    el.addEventListener("pointermove", onMove);
    cleanups.push(() => el.removeEventListener("pointermove", onMove));
  });
  return () => {
    bounds.destroy();
    cleanups.forEach((fn) => fn());
  };
}

export function bindTilt(elements, { max = 5 } = {}) {
  const cleanups = [];
  const bounds = bindScrollDirty();
  gsap.utils.toArray(elements).forEach((el) => {
    el.dataset.tilt = "1";
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, "rotateX", { duration: 0.55, ease: EASE.soft });
    const ry = gsap.quickTo(el, "rotateY", { duration: 0.55, ease: EASE.soft });

    const onMove = (event) => {
      const rect = bounds.read(el);
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      ry(px * max);
      rx(-py * max);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
      el._boundsGen = -1;
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      delete el.dataset.tilt;
      gsap.set(el, { clearProps: "rotateX,rotateY,transformPerspective" });
    });
  });

  return () => {
    bounds.destroy();
    cleanups.forEach((fn) => fn());
  };
}
