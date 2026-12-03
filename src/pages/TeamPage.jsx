import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { team } from "../data/content";
import { FINE, MOTION } from "../motion/gsap";
import { bindTilt } from "../motion/interact";
import { fromReveal } from "../motion/reveal";
import { useGsap } from "../motion/useGsap";

function Social({ href, label, children }) {
  if (!href || !href.startsWith("http")) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="magnetic text-text hover:text-primary">
      {children}
    </a>
  );
}

export default function TeamPage() {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      root.querySelectorAll("[data-member]").forEach((card) => {
        fromReveal(card, { variant: "up", trigger: card, start: "top 90%" });
      });
    });
    mm.add(FINE, () => bindTilt(root.querySelectorAll("[data-member]"), { max: 6 }));
  }, []);

  return (
    <div ref={scope}>
      <PageHero
        direction="left"
        kicker="The studio"
        title="Meet Our Team"
        lede="The minds behind the work, based in Kandivali West, Mumbai."
      />
      <section data-team-grid className="tilt-stage mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-2 lg:grid-cols-12 lg:px-12">
        {team.map((member, index) => (
          <article
            key={member.name}
            data-member
            data-cursor="Profile"
            className={`tilt-card border border-sage/30 bg-white p-8 text-center ${index === 0 ? "md:col-span-2 lg:col-span-6" : "lg:col-span-3"}`}
          >
            <div data-portrait-mask className={`mx-auto overflow-hidden rounded-full border-2 border-primary ${index === 0 ? "h-48 w-48" : "h-36 w-36"}`}>
              <img data-portrait src={member.imageUrl} alt="" width="144" height="144" decoding="async" loading="lazy" className="h-full w-full object-cover object-top" />
            </div>
            <h2 className="mt-6 font-header text-2xl text-primary">{member.name}</h2>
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
        ))}
      </section>
      <div className="px-5 pb-16 text-center">
        <Link to="/contact" className="link-arrow text-sm font-semibold text-primary">
          Start a conversation
        </Link>
      </div>
    </div>
  );
}
