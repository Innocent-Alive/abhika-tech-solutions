import { Link, Navigate, useParams } from "react-router-dom";
import PageHero from "../components/PageHero";
import { engagementNote, services } from "../data/content";
import { EASE, gsap, MOTION, SCRUB, settle } from "../motion/gsap";
import { afterIntro } from "../motion/introState";
import { fromReveal } from "../motion/reveal";
import { useGsap } from "../motion/useGsap";

export default function ServicePage() {
  const { slug } = useParams();
  const service = services.find((item) => item.slug === slug);
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      const visual = root.querySelector("[data-service-visual]");
      const zoom = root.querySelector("[data-service-zoom]");
      const index = root.querySelector("[data-service-index]");
      const rule = root.querySelector("[data-points-rule]");
      if (visual) gsap.set(visual, { opacity: 0, y: 20 });
      let entrance;
      const cancel = afterIntro(() => {
        if (!visual) return;
        entrance = gsap.to(visual, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: EASE.enter,
          onComplete: () => settle(visual),
        });
      });
      if (visual && (zoom || index)) {
        const scene = gsap.timeline({
          defaults: { ease: EASE.none },
          scrollTrigger: { trigger: visual, start: "top bottom", end: "bottom top", scrub: true },
        });
        if (zoom) scene.fromTo(zoom, { scale: 1.08 }, { scale: 1, duration: 1, immediateRender: false }, 0);
        if (index) scene.fromTo(index, { yPercent: 8 }, { yPercent: -12, duration: 1, immediateRender: false }, 0);
      }
      if (rule) {
        gsap.fromTo(rule, { scaleY: 0 }, {
          scaleY: 1,
          ease: EASE.none,
          transformOrigin: "top center",
          scrollTrigger: { trigger: rule, start: "top 75%", end: "bottom 65%", scrub: SCRUB.parallax },
        });
      }
      if (!root.querySelector("[data-point]")) return () => cancel();
      fromReveal(root.querySelector("[data-service-aside]"), { variant: "left", trigger: root.querySelector("[data-service-aside]") });
      fromReveal(root.querySelectorAll("[data-point]"), {
        variant: "up",
        trigger: root.querySelector("[data-points]"),
        stagger: 0.08,
      });
      fromReveal(root.querySelector("[data-engagement]"), {
        variant: "up",
        trigger: root.querySelector("[data-engagement]"),
      });
      return () => {
        cancel();
        entrance?.kill();
      };
    });
  }, [slug]);

  if (!service) return <Navigate to="/services" replace />;
  const others = services.filter((item) => item.slug !== slug);

  return (
    <div ref={scope}>
      <PageHero
        direction="left"
        kicker={service.title}
        title={service.title}
        lede={service.description}
        crumbs={[{ to: "/services", label: "Services" }]}
      />
      <div data-service-visual className="relative overflow-hidden bg-primary text-paper">
        <div data-service-zoom className="absolute inset-0 opacity-50">
          <svg className="h-full w-full" viewBox="0 0 800 320" fill="none" aria-hidden="true">
            <circle cx="620" cy="120" r="140" stroke="#c9d8c5" />
            <path d="M40 40 H760 V280 H40 Z" stroke="#97AE8E" />
            <path d="M40 160 H760 M400 40 V280" stroke="#c9d8c5" strokeDasharray="4 6" />
          </svg>
        </div>
        <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-4 px-5 py-12 sm:flex-row sm:items-end sm:justify-between sm:gap-8 lg:px-12 lg:py-20">
          <p data-service-index className="font-header text-[clamp(4.5rem,12vw,8.5rem)] leading-none">{service.index}</p>
          <p className="max-w-sm text-sm leading-relaxed text-mist sm:text-base">{service.summary}</p>
        </div>
      </div>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-12 lg:px-12">
        <aside data-service-aside className="lg:sticky lg:top-28 lg:col-span-4">
          <p className="kicker">Also in the studio</p>
          <ul className="mt-4 space-y-3">
            {others.map((item) => (
              <li key={item.slug}>
                <Link to={`/services/${item.slug}`} className="link-arrow font-header text-2xl text-text hover:text-primary">
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <div className="lg:col-span-8">
          <div className="relative">
            <span data-points-rule className="absolute top-0 bottom-0 left-0 w-px origin-top bg-primary" aria-hidden="true" />
          <ul data-points className="space-y-4 border-t border-sage/30 pt-6 pl-5">
            {service.points.map((point) => (
              <li key={point} data-point className="border-b border-sage/20 pb-4 font-header text-xl text-text sm:text-2xl">
                {point}
              </li>
            ))}
          </ul>
          </div>
          <blockquote data-engagement className="mt-10 border-l-2 border-primary pl-5 font-header text-2xl text-primary italic">
            {engagementNote}
          </blockquote>
          <Link to="/contact" className="btn btn-primary mt-10">
            Get a Free Consultation
          </Link>
        </div>
      </section>
    </div>
  );
}
