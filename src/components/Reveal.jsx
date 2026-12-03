import { MOTION } from "../motion/gsap";
import { fromReveal } from "../motion/reveal";
import { useGsap } from "../motion/useGsap";

export default function Reveal({ className = "", delay = 0, variant = "up", children }) {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      fromReveal(root, { variant, delay, trigger: root });
    });
  }, [delay, variant]);

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
