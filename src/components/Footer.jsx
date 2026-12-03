import { Link } from "react-router-dom";
import { company } from "../data/content";
import { EASE, gsap, MOTION, settle } from "../motion/gsap";
import { fromReveal } from "../motion/reveal";
import { useGsap } from "../motion/useGsap";

const explore = [
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Projects" },
  { to: "/team", label: "Team" },
  { to: "/contact", label: "Contact" },
];

const more = [
  { to: "/faq", label: "FAQ" },
  { to: "/testimonials", label: "What Our Clients Say" },
  { to: "/terms", label: "Terms & Conditions" },
  { to: "/policies", label: "Policies" },
];

export default function Footer() {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      fromReveal(root.querySelectorAll("[data-footer-col]"), {
        variant: "up",
        trigger: root,
        stagger: 0.12,
        start: "top 92%",
      });
      const word = root.querySelector("[data-wordmark]");
      if (word) {
        gsap.from(word, {
          yPercent: 24,
          duration: 1.05,
          ease: EASE.enter,
          scrollTrigger: { trigger: word, start: "top 96%", toggleActions: "play none none none" },
          onComplete: () => settle(word, "transform"),
        });
      }
    });
  }, []);

  return (
    <footer ref={scope} className="bg-primary text-paper">
      <div className="mx-auto max-w-7xl px-5 pt-10 pb-10 lg:px-12">
        <div className="overflow-hidden">
          <p data-wordmark className="font-header text-[15vw] leading-[0.85] tracking-tight text-mist/25" aria-hidden="true">
            Abhika
          </p>
        </div>
        <div className="mt-6 grid gap-12 border-b border-sage/40 pb-12 md:grid-cols-2 lg:grid-cols-12">
          <div data-footer-col className="space-y-4 lg:col-span-5">
            <div>
              <p className="font-header text-2xl font-semibold tracking-tight sm:text-3xl">Abhika Tech Solutions</p>
              <p className="mt-1 text-xs tracking-[0.18em] text-mist uppercase">{company.tagline}</p>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-mist/90">{company.homeDescription}</p>
            <div className="space-y-2 pt-2 text-sm text-mist">
              <p>{company.address}</p>
              <p>
                <a className="footer-link hover:text-white" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
              </p>
              <p>
                <a className="footer-link hover:text-white" href={company.phoneHref}>
                  {company.phone}
                </a>
              </p>
            </div>
          </div>
          <div data-footer-col className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-[0.16em] text-mist uppercase">Navigation</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {explore.map((link) => (
                <li key={link.to}>
                  <Link className="footer-link text-mist/90 hover:text-white" to={link.to}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div data-footer-col className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-mist uppercase">More</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {more.map((link) => (
                <li key={link.to}>
                  <Link className="footer-link text-mist/90 hover:text-white" to={link.to}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="pt-8 text-xs text-mist/80">© {new Date().getFullYear()} Abhika Tech Solutions. All rights reserved.</p>
      </div>
    </footer>
  );
}
