import { useLayoutEffect, useRef } from "react";
import { gsap } from "./gsap";

export function useGsap(setup, deps = []) {
  const scope = useRef(null);

  useLayoutEffect(() => {
    const el = scope.current;
    if (!el) return undefined;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      setup(el, mm);
    }, el);

    return () => {
      ctx.revert();
      mm.revert();
    };
    // setup is re-read when `deps` change; the identity of the closure is not a trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scope;
}
