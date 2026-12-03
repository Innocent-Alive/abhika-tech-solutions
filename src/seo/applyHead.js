import { company, faq, services } from "../data/content";

function setMeta(name, content, attr = "name") {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function normalize(pathname) {
  if (!pathname) return "/";
  const path = pathname.replace(/\/+$/, "");
  return path || "/";
}

function trim(text, max = 155) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export function resolveSeo(pathname) {
  const path = normalize(pathname);
  const pages = {
    "/": {
      title: company.homeTitle,
      description: company.homeDescription,
    },
    "/about": {
      title: "About · Abhika Tech Solutions",
      description: trim(aboutLead()),
    },
    "/services": {
      title: "Services · Abhika Tech Solutions",
      description:
        "Web development, mobile applications, and UI/UX design from Abhika Tech Solutions in Mumbai.",
    },
    "/projects": {
      title: "Projects · Abhika Tech Solutions",
      description:
        "Selected web, mobile, AI, and IoT work from Abhika Tech Solutions.",
    },
    "/team": {
      title: "Team · Abhika Tech Solutions",
      description:
        "Abhay Kumar Das, Harshika Gawade, Akash Pal, Vaibhav Pednekar, and Rishabh Paswan — the team at Abhika Tech Solutions.",
    },
    "/testimonials": {
      title: "What Our Clients Say · Abhika Tech Solutions",
      description: "Notes published by Abhika Tech Solutions from people who have worked with the studio.",
    },
    "/faq": {
      title: "FAQ · Abhika Tech Solutions",
      description:
        "Answers on services, custom software, getting started, and the industries Abhika Tech Solutions serves.",
    },
    "/contact": {
      title: "Contact · Abhika Tech Solutions",
      description: `Contact Abhika Tech Solutions in Kandivali West, Mumbai. Write to ${company.email} or call ${company.phone}.`,
    },
    "/terms": {
      title: "Terms & Conditions · Abhika Tech Solutions",
      description:
        "How to request the terms that apply to an engagement with Abhika Tech Solutions.",
    },
    "/policies": {
      title: "Policies · Abhika Tech Solutions",
      description: "How to request Abhika Tech Solutions policies.",
    },
  };

  if (pages[path]) return { ...pages[path], path };

  const match = path.match(/^\/services\/([^/]+)$/);
  if (match) {
    const service = services.find((item) => item.slug === match[1]);
    if (service) {
      return {
        title: `${service.title} · Abhika Tech Solutions`,
        description: trim(service.description),
        path,
        service,
      };
    }
  }

  return {
    title: "Page not found · Abhika Tech Solutions",
    description: "This page is not on the Abhika Tech Solutions site.",
    path,
  };
}

function aboutLead() {
  return "At Abhika Tech Solution, we are driven by a singular mission: to empower businesses with transformative technology that fuels innovation and propels growth.";
}

function jsonLdFor(seo) {
  const origin = window.location.origin;
  const org = {
    "@type": "ProfessionalService",
    name: company.name,
    email: company.email,
    telephone: company.phone,
    description: company.homeDescription,
    url: `${origin}/`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "New Link Road, Kandivali West",
      addressLocality: "Mumbai",
      addressRegion: "Maharashtra",
      postalCode: "400067",
      addressCountry: "IN",
    },
  };

  const graph = [org];

  if (seo.path === "/") {
    graph.push({
      "@type": "WebSite",
      name: company.name,
      url: `${origin}/`,
    });
  }

  if (seo.path === "/faq") {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }

  if (seo.service) {
    graph.push({
      "@type": "Service",
      name: seo.service.title,
      description: seo.service.description,
      provider: { "@type": "Organization", name: company.name },
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function applyHead(pathname) {
  const seo = resolveSeo(pathname);
  document.title = seo.title;
  setMeta("description", seo.description);
  setMeta("og:title", seo.title, "property");
  setMeta("og:description", seo.description, "property");
  setMeta("og:type", "website", "property");

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }
  canonical.setAttribute("href", `${window.location.origin}${seo.path}`);

  let script = document.getElementById("page-jsonld");
  if (!script) {
    script = document.createElement("script");
    script.id = "page-jsonld";
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(jsonLdFor(seo));
  return seo;
}
