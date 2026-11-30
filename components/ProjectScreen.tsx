import Image from 'next/image';
import { domainOf, initialsOf, type Project } from '@/data/projects';
import type { ProjectMedia } from '@/lib/assets';
import { cn } from '@/lib/cn';

/** Brand-gradient placeholder used when a project has no screenshot yet. */
export function ScreenPlaceholder({ project, className }: { project: Project; className?: string }) {
  const domain = domainOf(project.url);
  return (
    <div
      role="img"
      aria-label={`${project.name} — ${project.industry}`}
      className={cn(
        'relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_80%_0%,#2b3444_0%,#111827_55%,#0b0f17_100%)] text-white',
        className,
      )}
    >
      <div className="absolute -bottom-1/3 -left-1/4 aspect-square w-3/4 rounded-full bg-[radial-gradient(closest-side,rgba(242,101,34,.4),rgba(242,101,34,.12)_55%,rgba(242,101,34,0))]" />
      <div className="fluted absolute inset-0 opacity-30" />
      <span className="relative font-display text-[clamp(2.5rem,9cqw,6rem)] font-medium leading-none tracking-[-0.04em]">
        {initialsOf(project.name)}
      </span>
      <span className="relative mt-3 text-[clamp(.7rem,1.6cqw,.95rem)] text-white/70">
        {domain ?? project.industry}
      </span>
    </div>
  );
}

/**
 * What appears inside a device/browser screen: a recording, a (tall) screenshot, or the placeholder.
 * Set `scroll` to gently auto-scroll tall screenshots inside the screen.
 */
export function ProjectScreen({
  project,
  media,
  scroll = false,
  sizes,
  priority = false,
  zoomOnHover = false,
}: {
  project: Project;
  media: ProjectMedia;
  scroll?: boolean;
  sizes: string;
  priority?: boolean;
  zoomOnHover?: boolean;
}) {
  if (media.video) {
    return (
      <video
        src={media.video}
        poster={media.image ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        aria-label={`${project.name} website recording`}
        className="h-full w-full object-cover object-top"
      />
    );
  }
  if (media.image) {
    if (scroll) {
      return (
        <Image
          src={media.image}
          alt={`${project.name} website`}
          width={1280}
          height={3200}
          sizes={sizes}
          priority={priority}
          className="screen-scroll block h-auto w-full"
        />
      );
    }
    return (
      <Image
        src={media.card ?? media.image}
        alt={`${project.name} website`}
        fill
        sizes={sizes}
        priority={priority}
        className={cn(
          'object-cover object-top',
          zoomOnHover && 'transition-transform duration-[1400ms] ease-brand group-hover:scale-[1.05]',
        )}
      />
    );
  }
  return <ScreenPlaceholder project={project} />;
}
