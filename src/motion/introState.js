let armed = false;
let active = false;
let released = true;
let curtain = false;
const waiters = new Set();

export function armIntro() {
  if (armed) return active;
  armed = true;
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (sessionStorage.getItem("abhika-intro") === "1") return false;
  } catch {
    return false;
  }
  active = true;
  released = false;
  curtain = true;
  return true;
}

export function introPlaying() {
  return curtain;
}

export function endIntroBlock() {
  curtain = false;
}

export function afterIntro(fn) {
  if (released) {
    fn();
    return () => {};
  }
  waiters.add(fn);
  return () => waiters.delete(fn);
}

export function releaseIntroMotion() {
  if (released) return;
  released = true;
  const queued = [...waiters];
  waiters.clear();
  queued.forEach((fn) => fn());
}

export function finishIntro() {
  active = false;
  releaseIntroMotion();
  try {
    sessionStorage.setItem("abhika-intro", "1");
  } catch {
    /* storage unavailable */
  }
}
