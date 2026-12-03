import { Link } from "react-router-dom";
import ClosingBand from "../components/ClosingBand";
import HeroField from "../components/HeroField";
import { company, services, principles, projects, industries, team, faq } from "../data/content";
import { animateHome } from "../motion/homeMotion";
import { useGsap } from "../motion/useGsap";

function Panel({ tone = "teal" }) {
  const bg = tone === "ink" ? "bg-text" : tone === "sage" ? "bg-sage/25" : "bg-primary";
  return (
    <div data-frame className={`media-frame can-zoom relative aspect-[4/3] overflow-hidden rounded-[4px] border border-sage/30 ${bg}`} aria-hidden="true">
      <div data-work-shift className="absolute inset-0">
      <div data-zoom className="absolute inset-0">
        <svg className="h-full w-full text-mist/40" viewBox="0 0 400 300" fill="none">
          <circle cx="210" cy="140" r="90" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="210" cy="140" r="54" stroke="#97AE8E" strokeWidth="1" />
          <path d="M40 40 H360 V260 H40 Z" stroke="currentColor" strokeWidth="1" />
          <path d="M40 150 H360 M200 40 V260" stroke="#c9d8c5" strokeDasharray="4 4" />
        </svg>
      </div>
      </div>
      <span className="media-shade" />
    </div>
  );
}

export default function HomePage() {
  const featured = projects.slice(0, 3);
  const scope = useGsap((root, mm) => animateHome(root, mm), []);
  const tones = ["teal", "ink", "sage"];

  return (
    <div ref={scope}>
      <section data-hero className="bg-paper">
        <div data-hero-stage className="relative overflow-hidden px-5 pt-12 pb-16 lg:px-12 lg:pt-16 lg:pb-20">
        <div data-hero-wash className="hero-wash" aria-hidden="true" />
        <div className="relative z-[1] mx-auto grid max-w-7xl items-end gap-10 lg:grid-cols-12 lg:gap-8">
          <div data-hero-lead className="relative z-10 flex flex-col justify-end lg:col-span-7">
            <p data-hero-kicker className="kicker">
              Kandivali West, Mumbai
            </p>
            <h1 data-hero-title className="display mt-4 text-[clamp(2.6rem,12vw,6.6rem)] leading-[0.92]">
              Innovate.
              <br />
              Build.
              <br />
              Succeed.
            </h1>
            <div className="mt-6 max-w-xl overflow-hidden">
              <p data-hero-copy className="text-lg leading-relaxed text-text/80">
                {company.intro}
              </p>
            </div>
            <div data-hero-cta className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact" className="btn btn-primary" data-cursor="Start">
                Get a Free Consultation
              </Link>
              <Link to="/projects" className="btn btn-line" data-cursor="Work">
                View our work
              </Link>
            </div>
            <p data-hero-scroll className="mt-10 hidden text-[10px] font-semibold tracking-[0.24em] text-text/45 uppercase lg:block">
              Scroll
            </p>
          </div>
          <div
            data-hero-visual
            className="relative z-0 flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[4px] bg-primary p-6 text-paper sm:min-h-[460px] sm:p-12 lg:col-span-5 lg:min-h-[580px]"
          >
            <div data-hero-media className="absolute inset-0">
              <HeroField />
            </div>
            <div data-hero-glow className="hero-glow z-[2]" aria-hidden="true" />
            <span data-hero-float className="absolute bottom-16 left-10 z-10 h-3 w-3 rounded-full bg-mist" aria-hidden="true" />
            <svg
              data-hero-orbit
              className="pointer-events-none absolute -top-16 -right-16 z-[1] h-72 w-72 text-sage/40"
              viewBox="0 0 200 200"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="100" cy="100" r="90" stroke="currentColor" strokeDasharray="3 3" />
              <circle cx="100" cy="100" r="58" stroke="currentColor" />
              <path d="M10 100 H190 M100 10 V190" stroke="currentColor" />
            </svg>
            <div data-hero-visual-copy className="relative z-10 space-y-4">
              <h2 className="font-header text-3xl leading-tight sm:text-4xl">Future-Proofing Your Business.</h2>
              <p className="font-header text-2xl text-mist italic sm:text-3xl">Crafting Digital Excellence.</p>
            </div>
            <p data-hero-caption className="relative z-10 border-t border-sage/30 pt-6 text-sm text-mist">
              Web platforms, mobile applications, and interface design.
            </p>
          </div>
        </div>
        </div>
      </section>

      <section data-services className="relative border-t border-sage/20 bg-white px-5 py-20 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div data-services-head>
            <p className="kicker">Services</p>
            <h2 data-services-title className="display mt-3 text-4xl md:text-5xl">
              Our Services
            </h2>
          </div>
          <div className="relative mt-12">
            <div className="pointer-events-none absolute top-0 bottom-0 left-0 hidden w-px bg-sage/40 lg:block" aria-hidden="true" />
            <div data-services-bar className="motion-line pointer-events-none absolute top-0 left-0 hidden h-full w-px origin-top bg-primary lg:block" aria-hidden="true" />
            <div className="divide-y divide-sage/30 border-y border-sage/30">
              {services.map((service) => (
                <Link
                  key={service.slug}
                  to={`/services/${service.slug}`}
                  data-service-row
                  data-cursor="Explore"
                  className="service-row group grid items-baseline gap-4 py-10 lg:grid-cols-12 lg:py-12 lg:pl-8"
                >
                  <div className="overflow-hidden lg:col-span-2">
                    <span data-service-index className="block font-header text-2xl font-light text-primary">{service.index}</span>
                  </div>
                  <div className="overflow-hidden lg:col-span-4">
                    <h3 data-service-title className="font-header text-2xl text-text transition-colors duration-300 group-hover:text-primary sm:text-3xl">
                      {service.title}
                    </h3>
                  </div>
                  <div className="overflow-hidden lg:col-span-5">
                    <p data-service-summary className="text-sm leading-relaxed text-text/80">{service.summary}</p>
                  </div>
                  <span className="link-arrow text-xs font-semibold tracking-[0.14em] text-primary uppercase lg:col-span-1 lg:justify-end">
                    Explore
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section data-studio className="border-t border-sage/20">
        <div data-studio-pin className="bg-paper px-5 py-20 lg:px-12 lg:py-24">
          <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-6">
              <p className="kicker">The studio</p>
              <h2 data-studio-title className="display mt-3 text-4xl md:text-5xl">
                A technology partner.
              </h2>
              <div data-studio-stage className="studio-stage mt-8">
                {principles.map((item, index) => (
                  <article key={item.title} data-chapter className="border-t border-sage/40 pt-6">
                    <p className="font-mono text-xs tracking-[0.16em] text-primary">{String(index + 1).padStart(2, "0")}</p>
                    <h3 className="mt-3 font-header text-3xl text-text">{item.title}</h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-text/80">{item.text}</p>
                  </article>
                ))}
              </div>
              <div className="mt-8 hidden gap-2 lg:flex" aria-hidden="true">
                {principles.map((item) => (
                  <span key={item.title} data-studio-tick className="studio-tick h-px w-12 origin-left bg-primary" />
                ))}
              </div>
              <Link data-studio-link data-cursor="Story" to="/about" className="link-arrow mt-6 inline-flex text-sm font-semibold text-primary hover:text-text">
                Read our story
              </Link>
            </div>
            <div className="relative hidden lg:col-span-6 lg:block">
              <p className="pointer-events-none absolute -top-12 right-0 h-[8.5rem] overflow-hidden" aria-hidden="true">
                {principles.map((item, index) => (
                  <span key={item.title} data-studio-num className="absolute right-0 font-header text-[8.5rem] leading-none text-primary/15 select-none">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                ))}
              </p>
              <div data-studio-frame className="relative mt-16 aspect-[4/5] overflow-hidden bg-primary">
                <span data-studio-layer className="bg-primary" />
                <span data-studio-layer className="bg-text" />
                <span data-studio-layer className="bg-secondary" />
                <svg className="relative z-[1] h-full w-full text-mist/70" viewBox="0 0 400 500" fill="none" aria-hidden="true">
                  <circle cx="248" cy="190" r="112" stroke="currentColor" />
                  <circle cx="248" cy="190" r="64" stroke="#97AE8E" />
                  <path d="M36 36 H364 V464 H36 Z" stroke="currentColor" />
                  <path d="M36 250 H364" stroke="#c9d8c5" strokeDasharray="4 6" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section data-work className="border-t border-sage/20 bg-white px-5 py-20 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex items-end justify-between gap-6 border-b border-sage/30 pb-6">
            <div>
              <p className="kicker">Portfolio</p>
              <h2 data-work-title className="display mt-2 text-4xl">
                Selected Work
              </h2>
            </div>
            <Link data-work-link to="/projects" className="link-arrow text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              All projects
            </Link>
          </div>
          <div className="work-progress mb-8 h-px bg-sage/30">
            <div data-work-progress className="h-full origin-left scale-x-0 bg-primary" />
          </div>
        </div>
        <div data-work-window className="overflow-hidden">
          <div data-work-track className="grid items-start gap-8 lg:grid-cols-12">
            {featured.map((project, index) => (
              <article
                key={project.id}
                className={`lift-card ${index === 0 ? "lg:col-span-7 lg:row-span-2" : "lg:col-span-5"}`}
              >
                <Link to="/projects" data-cursor="View" className="block">
                <Panel tone={tones[index]} />
                <div className="mt-5 flex justify-between font-mono text-xs text-text/60">
                  <span className={index === 0 ? undefined : "capitalize"}>{index === 0 ? "Web" : project.category}</span>
                  <span>{project.completionDate}</span>
                </div>
                <h3 className={`mt-2 font-header text-text ${index === 0 ? "text-2xl" : "text-xl"}`}>{project.title}</h3>
                {index === 0 && <p className="mt-2 text-sm text-text/75">{project.description}</p>}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section data-industries className="border-t border-sage/20 bg-paper px-5 py-20 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="kicker">Industries</p>
          <p data-industries-copy className="mt-3 max-w-2xl font-header text-2xl leading-snug text-text md:text-3xl">
            {faq[3].answer}
          </p>
          <div className="mt-8 overflow-hidden border-y border-sage/25" aria-hidden="true">
            <div data-industry-marquee className="flex w-max">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex items-center gap-8 pr-8 py-4 font-header text-3xl text-primary/55">
                  {industries.map((name) => (
                    <span key={`${copy}-${name}`} className="flex items-center gap-8">
                      {name}
                      <span className="text-sage">/</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div data-industry-grid className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map((name, index) => (
              <article key={name} data-industry className="lift-card border border-sage/30 bg-white p-8">
                <p className="font-mono text-xs text-primary">0{index + 1}</p>
                <h3 className="mt-8 font-header text-2xl text-text">{name}</h3>
              </article>
            ))}
          </div>
          <Link to="/faq" className="link-arrow mt-8 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Read the FAQ
          </Link>
        </div>
      </section>

      <section data-home-team className="border-t border-sage/40 bg-tertiary px-5 py-16 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between border-b border-text/10 pb-5">
            <h2 data-home-team-title className="font-header text-3xl text-text">
              Meet Our Team
            </h2>
            <Link to="/team" className="link-arrow text-xs font-semibold tracking-[0.14em] text-text uppercase">
              Meet the team
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {team.map((member) => (
              <article key={member.name} data-home-member className="lift-card border border-sage/40 bg-white/80 p-6">
                <div className="h-16 w-16 overflow-hidden rounded-full">
                  <img
                    data-home-portrait
                    src={member.imageUrl}
                    alt=""
                    width="64"
                    height="64"
                    decoding="async"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="mt-4 font-header text-xl text-text">{member.name}</h3>
                <p className="mt-1 text-xs tracking-wide text-text/70 uppercase">{member.role}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ClosingBand />
    </div>
  );
}
