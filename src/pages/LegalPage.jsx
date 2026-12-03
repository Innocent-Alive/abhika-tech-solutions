import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import { company } from "../data/content";

export default function LegalPage({ kind }) {
  const isTerms = kind === "terms";
  return (
    <>
      <PageHero
        direction={isTerms ? "left" : "right"}
        kicker={isTerms ? "Terms" : "Policies"}
        title={isTerms ? "Terms & Conditions" : "Our Policies"}
        lede={
          isTerms
            ? "A full terms document is not published on this website. Ask us and we will share the agreement that applies to an engagement."
            : "Policy documents are shared on request. Use the contact details below."
        }
      />
      <Reveal variant="up" className="mx-auto max-w-2xl space-y-4 px-5 py-14 text-lg leading-relaxed">
        <p>
          {company.name} is based at {company.address}.
        </p>
        <p>
          Email{" "}
          <a className="text-primary" href={`mailto:${company.email}`}>
            {company.email}
          </a>{" "}
          or call{" "}
          <a className="text-primary" href={company.phoneHref}>
            {company.phone}
          </a>
          .
        </p>
        <Link to="/contact" className="link-arrow font-semibold text-primary">
          Contact the studio
        </Link>
      </Reveal>
    </>
  );
}
