import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { LanguageReel } from "@/components/LanguageReel";
import { Logo } from "@/components/Logo";
import { getEducation, getExperience, getProfile, getSite } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Kulsoom Koonj is a Full-Stack Software Engineer at SIBA Testing Services. BS in Software Engineering. Open to international and remote Full-Stack, Backend, Generative AI, and Agentic AI roles.",
};

export default function AboutPage() {
  const profile = getProfile();
  const site = getSite();
  const { degrees } = getEducation();
  const { roles } = getExperience();

  return (
    <div className="container py-4 py-lg-5">
      <BackLink href="/" label="Back to Home" />
      <p className="kicker">About</p>
      <div className="row g-4 align-items-stretch">
        <div className="col-lg-4">
          <div className="hero-panel about-identity p-4 text-center h-100">
            <Logo compact />
            <h1 className="h-display h2 mt-3 mb-2">{profile.fullName}</h1>
            <p className="studio-lead mb-2">{site.studioLead}</p>
            <p className="text-secondary mb-2">{site.studioLabel}</p>
            <p className="text-secondary mb-3">{profile.location}</p>
            <p className="footer-availability mb-0">{site.availabilityLabel}</p>
          </div>
        </div>
        <div className="col-lg-8">
          <div className="about-copy h-100">
            <p className="lede mb-3">I’m Kulsoom Koonj, a Full-Stack Software Engineer at SIBA Testing Services since June 2025.</p>
            <p className="text-secondary mb-3">{profile.summary}</p>
            <p className="text-secondary mb-0">
              This portfolio shows public projects and high-level professional work. Employer systems are described without confidential code, credentials, production database details, or candidate information.
            </p>
          </div>
        </div>
      </div>

      <section className="about-practice row g-3 my-4">
        {[
          ["Full-stack", "Angular, React, Next.js, .NET, and REST APIs for product and enterprise applications."],
          ["Backend", "SQL Server, FastAPI, and IIS-hosted services with clear API boundaries."],
          ["AI", "Generative AI, Agentic AI, Model Context Protocol, and computer vision features."],
        ].map(([title, copy]) => (
          <div className="col-md-4" key={title}>
            <article className="stat-card p-4 h-100">
              <h2 className="h5 h-display mb-2">{title}</h2>
              <p className="text-secondary mb-0">{copy}</p>
            </article>
          </div>
        ))}
      </section>

      <section className="py-2 mb-4">
        <p className="kicker">Experience</p>
        <h2 className="h-display h3 mb-3">Current role</h2>
        {roles.map((role) => (
          <article className="stat-card p-4 mb-3" key={role.id ?? role.company}>
            <h3 className="h5 mb-1">{role.role}</h3>
            <p className="text-secondary mb-2">
              {role.company}
              {role.location ? ` · ${role.location}` : ""}
              {` · ${role.startDate}${role.current ? " – present" : role.endDate ? ` – ${role.endDate}` : ""}`}
            </p>
            <ul className="mb-0">
              {role.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="py-2 mb-4">
        <p className="kicker">Education</p>
        <h2 className="h-display h3 mb-3">Degree</h2>
        {degrees.map((degree) => (
          <article className="stat-card p-4" key={degree.id ?? degree.credential}>
            <h3 className="h5 mb-1">{degree.credential}</h3>
            <p className="text-secondary mb-0">
              {degree.institution}
              {degree.startDate || degree.endDate ? ` · ${degree.startDate ?? ""}${degree.endDate ? ` – ${degree.endDate}` : ""}` : ""}
            </p>
          </article>
        ))}
      </section>

      <section className="py-2">
        <p className="kicker">Stack</p>
        <h2 className="h-display h3 mb-3">Languages and frameworks I ship with</h2>
        <LanguageReel />
      </section>

      <div className="d-flex flex-wrap gap-2 mt-4">
        {profile.specialties.map((item) => (
          <span key={item} className="chip">
            {item}
          </span>
        ))}
      </div>

      <div className="d-flex flex-wrap gap-2 mt-4">
        <Link href="/projects" className="btn btn-primary rounded-pill">
          View projects
        </Link>
        <Link href="/contact" className="btn btn-outline-dark rounded-pill">
          Contact
        </Link>
      </div>
    </div>
  );
}
