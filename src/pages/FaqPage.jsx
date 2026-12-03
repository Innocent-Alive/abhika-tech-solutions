import { useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { faq } from "../data/content";
import { MOTION } from "../motion/gsap";
import { fromReveal } from "../motion/reveal";
import { useGsap } from "../motion/useGsap";

export default function FaqPage() {
  const [open, setOpen] = useState(0);
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      root.querySelectorAll("[data-faq-item]").forEach((item) => {
        fromReveal(item, { variant: "up", trigger: item, start: "top 92%" });
      });
    });
  }, []);

  return (
    <div ref={scope}>
      <PageHero direction="right" kicker="Questions" title="Frequently Asked Questions" lede="Everything you need to know." />
      <section className="mx-auto max-w-3xl px-5 py-12 lg:py-16">
        <div data-faq-list>
          {faq.map((item, index) => {
            const isOpen = open === index;
            const panelId = `faq-panel-${index}`;
            return (
              <div key={item.question} data-faq-item className="border-b border-sage/40">
                <h2>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-6 py-6 text-left"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? -1 : index)}
                  >
                    <span className="font-header text-lg text-primary sm:text-xl">{item.question}</span>
                    <span aria-hidden="true" className={`faq-mark ${isOpen ? "is-open" : ""}`} />
                  </button>
                </h2>
                <div id={panelId} className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.77,0,0.18,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <p className="pb-6 leading-relaxed text-text/85">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-10">
          Still have a question?{" "}
          <Link to="/contact" className="font-semibold text-primary">
            Contact the studio
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
