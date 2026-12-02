'use client';

import { AnimatePresence, LayoutGroup, m } from 'framer-motion';
import { useMemo, useState } from 'react';
import { industries, type Industry, type Project } from '@/data/projects';
import type { ProjectMedia } from '@/lib/assets';
import { cn } from '@/lib/cn';
import { ProjectCard } from './ProjectCard';

type Filter = 'All' | Industry;

export function WorkGrid({ projects, media }: { projects: Project[]; media: Record<string, ProjectMedia> }) {
  const [filter, setFilter] = useState<Filter>('All');
  const visible = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.industry === filter)),
    [filter, projects],
  );
  const filters: Filter[] = ['All', ...industries];

  return (
    <>
      <div role="group" aria-label="Filter projects by industry" className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const on = f === filter;
          const n = f === 'All' ? projects.length : projects.filter((p) => p.industry === f).length;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(f)}
              className={cn(
                'inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] transition-colors duration-300 ease-brand',
                on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink',
              )}
            >
              {f}
              <span className={cn('text-[12px] tabular-nums', on ? 'text-white/70' : 'text-subtle')}>{n}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {`Showing ${visible.length} ${visible.length === 1 ? 'project' : 'projects'}`}
      </p>

      <LayoutGroup>
        <m.ul layout data-nav-glass="dense" className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((p, i) => (
              <m.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <ProjectCard project={p} media={media[p.slug] ?? { image: null, card: null, video: null }} priority={i === 0} />
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      </LayoutGroup>
    </>
  );
}
