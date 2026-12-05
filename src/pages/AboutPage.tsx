import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Github, Globe, Layers, Linkedin, Mail, MapPin, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AboutPageProps {
  toolCount: number;
  canBrowse: boolean;
}

const SKILLS = [
  'AWS Cloud',
  'Kubernetes',
  'Terraform',
  'Docker',
  'Java',
  'Python',
  'Spring Boot',
  'CI/CD',
  'React',
] as const;

export function AboutPage({ toolCount, canBrowse }: AboutPageProps) {
  const [photoError, setPhotoError] = useState(false);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Section 1: About ToolNest */}
      <section aria-labelledby="about-tool-heading" className="archive-enter-1 archive-panel rounded-xl p-6 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
              About the Project
            </p>
            <h1
              id="about-tool-heading"
              className="mt-1.5 font-sans text-3xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-4xl"
            >
              About ToolNest
            </h1>
          </div>
          <div className="archive-logo flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-accent">
            <Layers className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-5 space-y-3.5 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
          <p>
            <strong className="font-medium text-ink">ToolNest</strong> is a personal, curated AI
            tools directory built to keep useful tools in one calm, searchable library—currently
            holding{' '}
            <span className="font-medium text-accent tabular-nums">
              {toolCount} {toolCount === 1 ? 'tool' : 'tools'}
            </span>
            .
          </p>
          <p>
            Instead of letting valuable AI products get lost across browser tabs and scattered
            bookmarks, every entry stores a name, logo (URL or uploaded image), short description,
            and direct website link backed by Supabase.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-divider pt-5">
          <Link
            to="/tools"
            className="archive-chip inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Browse tools</span>
          </Link>
          {canBrowse && (
            <Link
              to="/add"
              className="inline-flex items-center gap-1.5 rounded-md bg-accent-fill px-5 py-2 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-fill-hover"
            >
              <Plus className="h-4 w-4" />
              <span>Add a tool</span>
            </Link>
          )}
        </div>
      </section>

      {/* Section 2: About the Developer */}
      <section
        aria-labelledby="about-developer-heading"
        className="archive-enter-2 archive-panel rounded-xl p-6 sm:p-9"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="archive-logo relative h-24 w-24 shrink-0 overflow-hidden rounded-xl p-1 sm:h-28 sm:w-28">
            {!photoError ? (
              <img
                src="/images/ejazuddin.jpg"
                alt="Md Ejazuddin Jamadar"
                className="h-full w-full rounded-lg object-cover object-top"
                onError={() => setPhotoError(true)}
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center rounded-lg font-sans text-3xl text-ink"
              >
                EJ
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
              About the Developer
            </p>
            <h2
              id="about-developer-heading"
              className="mt-1.5 font-sans text-3xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-4xl"
            >
              Md Ejazuddin Jamadar
            </h2>
            <p className="mt-1.5 text-sm font-medium text-ink-muted">
              Software &amp; Platform Engineer at Desisle
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-subtle">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              <span>Bengaluru, India</span>
            </p>
          </div>
        </div>

        <p className="mt-6 border-t border-divider pt-6 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
          My engineering work focuses on AWS cloud architecture, Infrastructure as Code with
          Terraform and Ansible, Docker and Kubernetes orchestration, automated CI/CD pipelines,
          and backend systems built with Java 21, Spring Boot, and Python.
        </p>

        <div className="mt-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-subtle">
            Skills &amp; Technologies
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SKILLS.map((skill) => (
              <span
                key={skill}
                className="archive-chip rounded-md px-3 py-1 text-xs font-medium text-ink-muted"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-divider pt-6">
          <a
            href="https://portfolioejazuddin.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="archive-chip inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium text-ink hover:text-accent"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Portfolio</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <a
            href="https://github.com/ajazjamadar"
            target="_blank"
            rel="noopener noreferrer"
            className="archive-chip inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium text-ink hover:text-accent"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <a
            href="https://www.linkedin.com/in/md-ejazuddin-jamadar-359810258"
            target="_blank"
            rel="noopener noreferrer"
            className="archive-chip inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium text-ink hover:text-accent"
          >
            <Linkedin className="h-3.5 w-3.5" />
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <a
            href="mailto:mdejazuddinjamadar@gmail.com"
            className="archive-chip inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium text-ink hover:text-accent"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Email</span>
          </a>
        </div>
      </section>
    </div>
  );
}
