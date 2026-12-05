import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Github, Globe, Linkedin, Mail, MapPin, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AboutPageProps {
  toolCount: number;
  canBrowse: boolean;
}

const FOCUS_AREAS = [
  'AWS Cloud',
  'Kubernetes',
  'Terraform',
  'Docker',
  'CI/CD',
  'Java 21',
  'Spring Boot',
  'Python',
  'React',
] as const;

export function AboutPage({ toolCount, canBrowse }: AboutPageProps) {
  const [photoError, setPhotoError] = useState(false);

  return (
    <section aria-labelledby="about-heading" className="mx-auto max-w-3xl">
      <div className="editorial-container relative overflow-hidden rounded-2xl p-6 sm:rounded-[28px] sm:p-10">
        <div
          aria-hidden="true"
          className="editorial-glow pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full blur-3xl"
        />

        <div className="relative">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="editorial-logo relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl p-1 sm:h-32 sm:w-32">
              {!photoError ? (
                <img
                  src="/images/ejazuddin.jpg"
                  alt="Md Ejazuddin Jamadar"
                  className="h-full w-full rounded-xl object-cover object-top"
                  onError={() => setPhotoError(true)}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-full w-full items-center justify-center rounded-xl font-editorial text-2xl font-medium text-ink-muted"
                >
                  EJ
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
                About ToolNest &amp; Creator
              </p>
              <h1
                id="about-heading"
                className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl"
              >
                Md Ejazuddin Jamadar
              </h1>
              <p className="mt-1.5 text-sm font-medium text-ink-secondary">
                Software &amp; Platform Engineer at Desisle
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-xs text-ink-subtle">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                <span>Bengaluru, India</span>
              </p>
            </div>
          </div>

          <div className="mt-7 space-y-4 border-t border-divider pt-6 text-sm leading-relaxed text-ink-muted sm:text-base">
            <p>
              <strong className="font-medium text-ink">ToolNest</strong> is my personal library of
              useful AI tools worth revisiting—currently holding{' '}
              <span className="font-mono font-medium text-accent tabular-nums">
                {toolCount} {toolCount === 1 ? 'tool' : 'tools'}
              </span>
              . Instead of keeping links scattered across browser tabs and bookmarks, it brings each
              tool&apos;s logo, short summary, and direct website together in one searchable index.
            </p>
            <p>
              Alongside curating AI products here, my engineering work focuses on AWS cloud
              architecture, Infrastructure as Code with Terraform and Ansible, Docker and Kubernetes
              orchestration, automated CI/CD pipelines, and backend systems built with Java 21,
              Spring Boot, and Python.
            </p>
          </div>

          <div className="mt-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-ink-subtle">
              Core Toolkit
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {FOCUS_AREAS.map((skill) => (
                <span
                  key={skill}
                  className="editorial-chip rounded-full px-3 py-1 text-[11px] font-medium text-ink-secondary"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-divider pt-6">
            <a
              href="https://portfolioejazuddin.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-chip inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-solid hover:bg-accent-solid hover:text-accent-ink"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Portfolio</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <a
              href="https://github.com/ajazjamadar"
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-chip inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-solid hover:bg-accent-solid hover:text-accent-ink"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <a
              href="https://www.linkedin.com/in/md-ejazuddin-jamadar-359810258"
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-chip inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-solid hover:bg-accent-solid hover:text-accent-ink"
            >
              <Linkedin className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <a
              href="mailto:mdejazuddinjamadar@gmail.com"
              className="editorial-chip inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-solid hover:bg-accent-solid hover:text-accent-ink"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email</span>
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-divider pt-6">
            <Link
              to="/tools"
              className="editorial-chip inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium text-ink transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse tools
            </Link>
            {canBrowse && (
              <Link
                to="/add"
                className="inline-flex items-center gap-1.5 rounded-full bg-accent-solid px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-accent-ink transition-colors hover:bg-accent-solid-hover"
              >
                <Plus className="h-4 w-4" />
                Add a tool
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
