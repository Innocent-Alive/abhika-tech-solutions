import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { projectCta, projectFilters, projects } from "../data/content";
import { Flip, gsap, MOTION, refreshScroll } from "../motion/gsap";
import { fromReveal } from "../motion/reveal";
import { useGsap } from "../motion/useGsap";

const clips = ["up", "up", "up", "up"];

function matchesFilter(project, active) {
  if (active === "all") return true;
  return (project.categories ?? [project.category]).includes(active);
}

function ProjectGrid({ active, innerRef }) {
  const scope = useGsap((root, mm) => {
    mm.add(MOTION, () => {
      root.querySelectorAll("[data-project]").forEach((card, index) => {
        card.classList.add("is-ready");
        const frame = card.querySelector("[data-frame]");
        fromReveal(frame, { variant: index === 0 ? "scale" : clips[index % clips.length], trigger: card });
      });
    });
  }, []);

  return (
    <div ref={scope}>
      <div ref={innerRef} className="grid gap-8 md:grid-cols-2">
        {projects.map((project, index) => {
          const visible = matchesFilter(project, active);
          const categoryLabel = (project.categories ?? [project.category]).join(" · ");
          return (
            <article
              key={project.id}
              data-project
              data-cat={project.category}
              data-cursor="View"
              style={{ display: visible ? undefined : "none" }}
              className={`lift-card border border-sage/30 bg-white ${index === 0 ? "md:col-span-2" : ""}`}
            >
              <div
                data-frame
                className={`media-frame relative overflow-hidden bg-primary ${index === 0 ? "aspect-[21/9]" : "aspect-[16/10]"}`}
                aria-hidden="true"
              >
                <div data-zoom className="absolute inset-0">
                  <svg className="h-full w-full text-mist/40" viewBox="0 0 400 200" fill="none">
                    <circle cx="300" cy="90" r="70" stroke="currentColor" />
                    <path d="M24 24 H376 V176 H24 Z" stroke="#97AE8E" />
                  </svg>
                </div>
                <span className="media-shade" />
                {project.status === "ongoing" && (
                  <span className="absolute top-4 right-4 z-[1] bg-secondary px-2 py-1 text-xs font-semibold text-text">In Progress</span>
                )}
              </div>
              <div className="space-y-3 p-6">
                <div className="flex justify-between text-xs tracking-wide text-text/60 uppercase">
                  <span>{categoryLabel}</span>
                  <span>
                    {project.completionDate} · {project.teamSize}
                  </span>
                </div>
                <h2 className="font-header text-2xl text-primary">{project.title}</h2>
                <p className="text-sm leading-relaxed">{project.description}</p>
                <ul className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li key={tech} className="bg-tertiary px-2 py-1 text-xs text-text">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const [active, setActive] = useState("all");
  const toolbar = useRef(null);
  const bar = useRef(null);
  const gridRef = useRef(null);
  const flipState = useRef(null);
  const any = projects.some((project) => matchesFilter(project, active));

  const choose = (id) => {
    const grid = gridRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (grid && !reduce) flipState.current = Flip.getState(grid.querySelectorAll("[data-project]"));
    setActive(id);
  };

  useLayoutEffect(() => {
    const nav = toolbar.current;
    const marker = bar.current;
    if (!nav || !marker) return undefined;
    const current = nav.querySelector("[aria-pressed='true']");
    if (!current) return undefined;
    const parent = nav.getBoundingClientRect();
    const box = current.getBoundingClientRect();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vars = { x: box.left - parent.left, width: box.width, overwrite: "auto" };
    if (reduce) gsap.set(marker, vars);
    else gsap.to(marker, { ...vars, duration: 0.4, ease: "power3.out" });
    return undefined;
  }, [active]);

  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state) return undefined;
    document.documentElement.classList.add("is-flipping");
    const flip = Flip.from(state, {
      duration: 0.62,
      ease: "glide",
      absolute: true,
      stagger: 0.03,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "soft", clearProps: "transform,opacity" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.28, ease: "exit" }),
      onComplete: () => {
        document.documentElement.classList.remove("is-flipping");
        refreshScroll();
      },
    });
    return () => {
      flip?.kill();
      document.documentElement.classList.remove("is-flipping");
    };
  }, [active]);

  return (
    <>
      <PageHero
        direction="up"
        kicker="Selected work"
        title="Our Projects"
        lede="Discover our innovative solutions and successful implementations."
      />
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-12">
        <div ref={toolbar} className="relative mb-10 flex flex-wrap gap-x-6 gap-y-3" role="toolbar" aria-label="Filter projects">
          <span ref={bar} className="pointer-events-none absolute bottom-0 h-0.5 bg-primary" />
          {projectFilters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={active === filter.id}
              onClick={() => choose(filter.id)}
              className={`relative z-[1] min-h-11 border-b-2 border-transparent pb-1 text-sm font-semibold ${
                active === filter.id ? "text-primary" : "text-text/70"
              }`}
            >
              {filter.name}
            </button>
          ))}
        </div>
        <ProjectGrid active={active} innerRef={gridRef} />
        {!any && <p>No projects in this category.</p>}
        <div className="mt-16 flex flex-col items-start gap-4 border-t border-sage/30 pt-10">
          <h2 className="font-header text-3xl text-primary">{projectCta.title}</h2>
          <p className="max-w-xl">{projectCta.text}</p>
          <Link to="/contact" className="btn btn-primary">
            Get Started Today
          </Link>
        </div>
      </section>
    </>
  );
}
