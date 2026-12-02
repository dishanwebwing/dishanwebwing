import Image from 'next/image';
import { domainOf, initialsOf, type Project } from '@/data/projects';
import type { ProjectMedia } from '@/lib/assets';
import { cn } from '@/lib/cn';

/** Brand-gradient placeholder used when a project has no screenshot yet. `bar` adds a mini browser bar. */
export function ScreenPlaceholder({
  project,
  className,
  bar = false,
  mobile = null,
}: {
  project: Project;
  className?: string;
  bar?: boolean;
  /** A phone screenshot to show beside the initials when there is no desktop screenshot. */
  mobile?: string | null;
}) {
  const domain = domainOf(project.url);
  return (
    <div
      role="img"
      aria-label={`${project.name} — ${project.industry}`}
      className={cn(
        'relative flex h-full w-full flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_80%_0%,#2b3444_0%,#111827_55%,#0b0f17_100%)] text-white [container-type:inline-size]',
        className,
      )}
    >
      {bar && (
        <div className="relative z-10 flex h-[9cqw] max-h-8 shrink-0 items-center gap-[1.6cqw] border-b border-white/10 bg-white/[.06] px-[3cqw]">
          <span aria-hidden="true" className="flex gap-[1cqw]">
            <span className="size-[1.8cqw] max-h-2 max-w-2 rounded-full bg-white/30" />
            <span className="size-[1.8cqw] max-h-2 max-w-2 rounded-full bg-white/30" />
            <span className="size-[1.8cqw] max-h-2 max-w-2 rounded-full bg-white/30" />
          </span>
          <span className="mx-auto truncate rounded-full bg-white/10 px-[2.4cqw] py-[.5cqw] text-[clamp(9px,2.6cqw,12px)] text-white/75">
            {domain ?? 'Marketing engagement'}
          </span>
        </div>
      )}
      <div className="relative flex flex-1 flex-col items-center justify-center">
        <div className="absolute -bottom-1/3 -left-1/4 aspect-square w-3/4 rounded-full bg-[radial-gradient(closest-side,rgba(242,101,34,.4),rgba(242,101,34,.12)_55%,rgba(242,101,34,0))]" />
        <div className="fluted absolute inset-0 opacity-30" />
        <div className={cn('relative flex items-center', mobile ? 'w-full justify-between gap-[6cqw] px-[10cqw]' : 'flex-col')}>
          <div className={cn('flex flex-col', mobile ? 'items-start' : 'items-center')}>
            <span className="font-display text-[clamp(2.5rem,9cqw,6rem)] font-medium leading-none tracking-[-0.04em]">
              {initialsOf(project.name)}
            </span>
            {!bar && <span className="mt-3 text-[clamp(.7rem,1.6cqw,.95rem)] text-white/70">{domain ?? project.industry}</span>}
          </div>
          {mobile && (
            <div className="relative aspect-[390/844] w-[22cqw] shrink-0 overflow-hidden rounded-[2.2cqw] ring-[.5cqw] ring-white/15">
              <Image src={mobile} alt={`${project.name} website on a phone`} fill sizes="260px" className="object-cover object-top" />
            </div>
          )}
        </div>
      </div>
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
  // Recordings play in the case-study frame; cards and grids keep the still image (lighter pages).
  if (media.video && scroll) {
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
  if (media.photo) {
    // No screenshot yet: show the client's own property photo rather than an empty frame.
    return (
      <Image
        src={media.photo}
        alt={`${project.name}`}
        fill
        sizes={sizes}
        priority={priority}
        className={cn(
          'object-cover',
          zoomOnHover && 'transition-transform duration-[1400ms] ease-brand group-hover:scale-[1.05]',
        )}
      />
    );
  }
  return <ScreenPlaceholder project={project} mobile={media.mobile} />;
}
