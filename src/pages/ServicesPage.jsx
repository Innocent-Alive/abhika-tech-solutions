import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import ClosingBand from "../components/ClosingBand";
import { services, faq, industries } from "../data/content";
import { animateServices } from "../motion/servicesMotion";
import { useGsap } from "../motion/useGsap";

export default function ServicesPage() {
  const scope = useGsap((root, mm) => animateServices(root, mm), []);

  return (
    <div ref={scope}>
      <PageHero
        direction="right"
        kicker="What we offer"
        title="Our Services"
        lede="Web platforms, mobile applications, and interface design, delivered with a transparent, agile process."
      />
      <section data-rail className="border-b border-sage/20 bg-white">
        <div data-rail-pin>
          <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-5 pt-8 pb-4 lg:px-12">
            <p className="kicker">The practice</p>
            <p data-rail-count className="hidden font-mono text-xs tracking-[0.16em] text-primary lg:inline">
              01 / 0{services.length}
            </p>
          </div>
          <div className="story-progress mx-5 lg:mx-12">
            <span data-rail-progress />
          </div>
          <div className="overflow-hidden">
            <div data-rail-track>
              {services.map((service) => (
                <article key={service.slug} data-rail-card className="grid items-center gap-8 border-t border-sage/25 px-5 py-14 lg:grid-cols-12 lg:px-12 lg:py-0">
                  <div className="lg:col-span-5">
                    <p data-rail-index className="font-header text-[clamp(4rem,8vw,7rem)] leading-none font-light text-primary">
                      {service.index}
                    </p>
                    <h2 data-rail-title className="mt-3 max-w-md font-header text-4xl text-text md:text-5xl">
                      {service.title}
                    </h2>
                  </div>
                  <div className="lg:col-span-6">
                    <p className="max-w-xl text-lg leading-relaxed text-text/85">{service.description}</p>
                    <Link data-cursor="Open" to={`/services/${service.slug}`} className="link-arrow mt-6 inline-flex text-sm font-semibold text-primary">
                      Read more
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section data-service-note className="border-y border-sage/20 bg-paper px-5 py-14 lg:px-12">
        <div className="mx-auto max-w-3xl space-y-4">
          <p className="text-lg leading-relaxed">{faq[0].answer}</p>
          <p>
            {faq[3].answer}{" "}
            <Link to="/faq" className="font-semibold text-primary">
              Read the FAQ
            </Link>
          </p>
          <p className="text-sm tracking-wide text-text/70 uppercase">{industries.join(" · ")}</p>
        </div>
      </section>
      <ClosingBand />
    </div>
  );
}
