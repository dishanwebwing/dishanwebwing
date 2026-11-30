import Link from 'next/link';
import { domainOf, serviceLabels, type Project } from '@/data/projects';
import type { ProjectMedia } from '@/lib/assets';
import { cn } from '@/lib/cn';
import { ExpandingChip } from './ExpandingChip';
import { ProjectScreen } from './ProjectScreen';

/** Minimal browser chrome around a screenshot. */
export function BrowserFrame({
  url,
  children,
  className,
}: {
  url?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const domain = domainOf(url);
  return (
    <div className={cn('overflow-hidden rounded-card border border-line bg-white', className)}>
      <div className="flex h-9 items-center gap-3 border-b border-line px-3.5">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#E5E7EB]" />
          <span className="size-2.5 rounded-full bg-[#E5E7EB]" />
          <span className="size-2.5 rounded-full bg-[#E5E7EB]" />
        </span>
        <span className="mx-auto max-w-[70%] truncate rounded-full bg-soft px-3 py-0.5 text-[11px] text-muted">
          {domain ?? 'Marketing engagement'}
        </span>
        <span aria-hidden="true" className="w-[42px]" />
      </div>
      {children}
    </div>
  );
}

export function ProjectCard({
  project,
  media,
  priority = false,
  headingLevel = 'h2',
}: {
  project: Project;
  media: ProjectMedia;
  priority?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  return (
    <article className="group relative">
      <div className="relative">
        <BrowserFrame url={project.url}>
          <div className="relative aspect-[16/10] overflow-hidden bg-soft [container-type:inline-size]">
            <ProjectScreen
              project={project}
              media={media}
              priority={priority}
              zoomOnHover
              sizes="(min-width:1280px) 30vw, (min-width:768px) 45vw, 100vw"
            />
          </div>
        </BrowserFrame>
        {project.url ? (
          <ExpandingChip
            href={project.url}
            label="Visit site ↗"
            external
            ariaLabel={`Visit site: ${project.name} (opens in a new tab)`}
          />
        ) : (
          <span className="absolute bottom-4 left-4 z-10 inline-flex h-9 items-center rounded-full bg-white px-4 text-[13px] font-medium text-ink shadow-[0_6px_20px_-8px_rgba(17,24,39,.35)]">
            Marketing engagement
          </span>
        )}
      </div>
      <div className="mt-5">
        <p className="label">{project.industry}</p>
        <Heading className="mt-1 text-xl font-medium tracking-tight text-ink">
          <Link
            href={`/work/${project.slug}`}
            className="after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
          >
            {project.name}
          </Link>
        </Heading>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Services">
          {project.services.map((s) => (
            <li key={s} className="rounded-full border border-line px-2.5 py-1 text-[12px] text-muted">
              {serviceLabels[s]}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
