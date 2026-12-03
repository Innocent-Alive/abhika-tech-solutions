import PageHero from "../components/PageHero";
import ContactForm from "../components/ContactForm";
import { company } from "../data/content";
import { DESKTOP, EASE, FINE, gsap, MOBILE, MOTION, Observer } from "../motion/gsap";
import { fromReveal } from "../motion/reveal";
import { useGsap } from "../motion/useGsap";

export default function ContactPage() {
  const scope = useGsap((root, mm) => {
    const play = (variantInfo, variantForm) => {
      const grid = root.querySelector("[data-contact-grid]");
      fromReveal(root.querySelector("[data-contact-info]"), { variant: variantInfo, trigger: grid });
      fromReveal(root.querySelector("[data-contact-form]"), { variant: variantForm, trigger: grid, delay: 0.08 });
    };
    mm.add(DESKTOP, () => play("left", "right"));
    mm.add(MOBILE, () => play("up", "up"));
    mm.add(MOTION, () => {
      const route = root.querySelector("[data-route]");
      if (!route) return undefined;
      const length = route.getTotalLength();
      gsap.set(route, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(route, {
        strokeDashoffset: 0,
        duration: 1.5,
        ease: EASE.enter,
        scrollTrigger: { trigger: root.querySelector("[data-contact-info]"), start: "top 78%", toggleActions: "play none none none" },
      });
      return undefined;
    });
    mm.add(FINE, () => {
      const grid = root.querySelector("[data-map-grid]");
      const host = root.querySelector("[data-contact-info]");
      if (!grid || !host) return undefined;
      const xTo = gsap.quickTo(grid, "x", { duration: 0.7, ease: EASE.soft });
      const yTo = gsap.quickTo(grid, "y", { duration: 0.7, ease: EASE.soft });
      let rect = host.getBoundingClientRect();
      const refresh = () => {
        rect = host.getBoundingClientRect();
      };
      const observer = Observer.create({
        target: host,
        type: "pointer",
        onHover: refresh,
        onMove(self) {
          if (!rect.width || !rect.height) return;
          xTo(((self.x - rect.left) / rect.width - 0.5) * 12);
          yTo(((self.y - rect.top) / rect.height - 0.5) * 8);
        },
        onHoverEnd() {
          xTo(0);
          yTo(0);
        },
      });
      return () => observer.kill();
    });
  }, []);

  return (
    <div ref={scope}>
      <PageHero
        direction="up"
        kicker="Get in touch"
        title="We'd love to hear from you."
        lede="Write, call, or send a note. The studio is in Kandivali West, Mumbai."
      />
      <section data-contact-grid className="mx-auto grid max-w-7xl gap-8 px-5 py-14 lg:grid-cols-2 lg:px-12">
        <div data-contact-info className="relative overflow-hidden bg-tertiary/60 p-5 sm:p-8">
          <svg data-map className="pointer-events-none absolute -inset-6 h-[115%] w-[115%] text-primary/25" viewBox="0 0 400 520" fill="none" aria-hidden="true">
            <g data-map-grid>
              {Array.from({ length: 8 }, (_, index) => (
                <path key={`h-${index}`} d={`M0 ${36 + index * 62} H400`} stroke="currentColor" strokeWidth="0.6" />
              ))}
              {Array.from({ length: 6 }, (_, index) => (
                <path key={`v-${index}`} d={`M${28 + index * 68} 0 V520`} stroke="currentColor" strokeWidth="0.6" />
              ))}
              <path data-route d="M48 70 C 110 90, 90 150, 160 180 S 250 230, 230 310 S 300 390, 348 460" stroke="#007c91" strokeWidth="1.6" />
              <circle cx="160" cy="180" r="4" fill="#007c91" />
              <circle cx="348" cy="460" r="5" fill="#007c91" />
            </g>
          </svg>
          <div className="relative z-[1]">
          <h2 className="font-header text-3xl text-text">Contact Information</h2>
          <dl className="mt-8 space-y-6 text-lg">
            <div data-info-row>
              <dt className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Address</dt>
              <dd className="mt-1">{company.address}</dd>
            </div>
            <div data-info-row>
              <dt className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Email</dt>
              <dd className="mt-1">
                <a data-cursor="Email" className="break-all hover:text-primary" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
              </dd>
            </div>
            <div data-info-row>
              <dt className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Phone</dt>
              <dd className="mt-1">
                <a data-cursor="Call" href={company.phoneHref}>{company.phone}</a>
              </dd>
            </div>
          </dl>
          <p data-info-row className="mt-8 font-mono text-xs tracking-[0.14em] text-primary uppercase">
            Kandivali West · 19.20° N · 72.85° E
          </p>
          </div>
        </div>
        <div data-contact-form className="border-t-4 border-primary bg-white p-5 sm:p-8">
          <h2 className="mb-6 font-header text-3xl text-primary">Send Us a Message</h2>
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
