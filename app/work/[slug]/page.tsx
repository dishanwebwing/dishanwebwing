import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import { BrowserFrame } from '@/components/ProjectCard';
import { ProjectScreen } from '@/components/ProjectScreen';
import { RollButton } from '@/components/RollButton';
import { domainOf, getProject, projects, serviceLabels } from '@/data/projects';
import { projectServiceDetail } from '@/data/services';
import { projectMedia } from '@/lib/assets';
import { breadcrumbJsonLd, caseStudyJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';

type Params = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Params) {
  const project = getProject(params.slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.name} — ${project.industry} case study`,
    description: project.summary.length > 160 ? `${project.summary.slice(0, 157).trimEnd()}…` : project.summary,
    path: `/work/${project.slug}`,
    type: 'article',
  });
}

export default function CaseStudyPage({ params }: Params) {
  const project = getProject(params.slug);
  if (!project) notFound();
  const media = projectMedia(project.slug);
  const idx = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(idx + 1) % projects.length]!;
  const domain = domainOf(project.url);
  const isDev = process.env.NODE_ENV !== 'production';
  const hasResults = Boolean(project.results?.length);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Work', path: '/work' },
            { name: project.name, path: `/work/${project.slug}` },
          ]),
          caseStudyJsonLd(project),
        ]}
      />

      <header className="container-site pt-32 sm:pt-40">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-[13px] text-subtle">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/work" className="hover:text-ink">
                Work
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {project.name}
            </li>
          </ol>
        </nav>
        <p className="label">{project.industry}</p>
        <h1 className="h1 mt-3 max-w-[18ch] text-ink">{project.name}</h1>
        <p className="body-lg mt-6 max-w-[60ch]">{project.summary}</p>

        <dl className="mt-10 grid gap-6 border-y border-line py-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="label">Industry</dt>
            <dd className="mt-1 text-[15px] text-ink">{project.industry}</dd>
          </div>
          <div>
            <dt className="label">Services</dt>
            <dd className="mt-1 text-[15px] text-ink">{project.services.map((s) => serviceLabels[s]).join(', ')}</dd>
          </div>
          <div>
            <dt className="label">{project.year ? 'Year' : 'Status'}</dt>
            <dd className="mt-1 text-[15px] text-ink">
              {project.year ?? (project.url ? 'Live' : 'Marketing engagement')}
            </dd>
          </div>
          <div>
            <dt className="label">Live site</dt>
            <dd className="mt-1 text-[15px] text-ink">
              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 underline-offset-4 hover:underline sm:min-h-0"
                >
                  {domain}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                'Marketing engagement'
              )}
            </dd>
          </div>
        </dl>
      </header>

      <div data-nav-glass="dense" className="container-site mt-12 sm:mt-16">
        <BrowserFrame url={project.url} className="shadow-[0_40px_80px_-40px_rgba(17,24,39,.35)]">
          <div className="screen-viewport relative aspect-[16/10] overflow-hidden bg-soft [container-type:size]">
            <ProjectScreen project={project} media={media} scroll priority sizes="(min-width:1440px) 1344px, 100vw" />
          </div>
        </BrowserFrame>
      </div>

      <div className="container-site grid gap-16 py-24 sm:py-32 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-x-16">
        <h2 data-reveal className="h2 text-ink">The brief</h2>
        <p data-reveal className="body-lg max-w-[56ch] text-ink sm:text-xl">
          {project.brief}
        </p>

        <h2 data-reveal className="h2 text-ink">What we did</h2>
        <ul className="divide-y divide-line border-y border-line">
          {project.services.map((s) => (
            <li key={s} data-reveal className="grid gap-2 py-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-8">
              <h3 className="text-lg font-medium text-ink">{projectServiceDetail[s].title}</h3>
              <p className="text-[15px] leading-relaxed text-muted sm:text-base">{projectServiceDetail[s].body}</p>
            </li>
          ))}
        </ul>

        {(hasResults || isDev) && (
          <>
            <h2 className="h2 text-ink">Results</h2>
            {hasResults ? (
              <dl className="grid gap-6 sm:grid-cols-3">
                {project.results!.map((r) => (
                  <div key={r.label} className="border-t border-line pt-4">
                    <dd className="font-display text-4xl font-medium tracking-tight text-ink">{r.value}</dd>
                    <dt className="label mt-2">{r.label}</dt>
                  </div>
                ))}
              </dl>
            ) : (
              <div
                role="note"
                className="rounded-card border-2 border-dashed border-amber-400 bg-amber-50 p-6 text-[15px] text-amber-900"
              >
                <strong>TODO: add real numbers.</strong> Add verified results to <code>data/projects.ts</code> →{' '}
                <code>results</code>. This callout only shows in development; the section is hidden in production until
                results exist.
              </div>
            )}
          </>
        )}
      </div>

      <nav aria-label="Next project" className="border-t border-line">
        <Link href={`/work/${next.slug}`} className="group container-site flex items-center justify-between gap-6 py-14 sm:py-20">
          <span>
            <span className="label block">Next project</span>
            <span className="h2 mt-2 block text-ink transition-colors group-hover:text-ink/70">{next.name}</span>
          </span>
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-ink text-white transition-transform duration-500 ease-brand group-hover:-rotate-45">
            <ArrowRight aria-hidden="true" className="size-5" />
          </span>
        </Link>
      </nav>

      <section className="bg-soft">
        <div className="container-site flex flex-col items-start gap-6 py-16 sm:flex-row sm:items-center sm:justify-between">
          <p className="h3 max-w-[28ch] text-ink">Planning something similar for your brand?</p>
          <RollButton href="/contact" label="Start a project" variant="accent" />
        </div>
      </section>
    </>
  );
}
