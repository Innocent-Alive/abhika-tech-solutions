import { useEffect, useState } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { team } from "../data/content";
import { FINE, MOTION } from "../motion/gsap";
import { bindTilt } from "../motion/interact";
import { fromReveal } from "../motion/reveal";
import { useGsap } from "../motion/useGsap";

const CAROUSEL_MS = 2000;

function Social({ href, label, children }) {
  if (!href || !href.startsWith("http")) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="magnetic text-text hover:text-primary">
      {children}
    </a>
  );
}

export default function TeamPage() {
  const [active, setActive] = useState(0);

  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      root.querySelectorAll("[data-member]").forEach((card) => {
        fromReveal(card, { variant: "up", trigger: card, start: "top 90%" });
      });
    });
    mm.add(FINE, () => bindTilt(root.querySelectorAll("[data-member]"), { max: 6 }));
  }, []);

  useEffect(() => {
    if (team.length <= 1) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setActive((prev) => (prev + 1) % team.length);
      }
    }, CAROUSEL_MS);

    return () => window.clearInterval(timer);
  }, [active]);

  return (
    <div ref={scope}>
      <PageHero
        direction="left"
        kicker="The studio"
        title="Meet Our Team"
        lede="The minds behind the work, based in Kandivali West, Mumbai."
      />
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-12">
        <div data-team-grid data-active={active} className="tilt-stage team-carousel-grid">
          {team.map((member, index) => {
            const featured = index === active;
            return (
              <article
                key={member.name}
                data-member
                data-cursor="Profile"
                onClick={(event) => {
                  if (!event.target.closest("a, button")) setActive(index);
                }}
                className={`tilt-card team-card border bg-white p-5 text-center lg:p-8 ${
                  featured ? "is-featured border-primary/55 shadow-sm" : "border-sage/30"
                }`}
              >
                <div
                  data-portrait-mask
                  className="team-portrait mx-auto overflow-hidden rounded-full border-2 border-primary"
                >
                  <img
                    data-portrait
                    src={member.imageUrl}
                    alt=""
                    width="192"
                    height="192"
                    decoding="async"
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <h2 className="team-name mt-6 font-header text-2xl text-primary">{member.name}</h2>
                <p className="mt-1 text-sm font-semibold">{member.role}</p>
                <div className="mt-4 flex justify-center gap-4">
                  <Social href={member.social.github} label={`${member.name} on GitHub`}>
                    <FaGithub size={20} />
                  </Social>
                  <Social href={member.social.linkedin} label={`${member.name} on LinkedIn`}>
                    <FaLinkedin size={20} />
                  </Social>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-8 flex justify-center gap-2.5" role="tablist" aria-label="Featured team member">
          {team.map((member, index) => {
            const selected = index === active;
            return (
              <button
                key={member.name}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Show ${member.name}`}
                onClick={() => setActive(index)}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  selected ? "w-8 bg-primary" : "w-3 bg-sage/50 hover:bg-primary/50"
                }`}
              />
            );
          })}
        </div>
      </section>
      <div className="px-5 pb-16 text-center">
        <Link to="/contact" className="link-arrow text-sm font-semibold text-primary">
          Start a conversation
        </Link>
      </div>
    </div>
  );
}
