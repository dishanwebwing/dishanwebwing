'use client';

import { AnimatePresence, m } from 'framer-motion';
import { Check } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { contactOptions, type ContactOption } from '@/data/services';
import { home, site, whatsappLink } from '@/data/site';
import { cn } from '@/lib/cn';
import { ContactOrb } from './ContactOrb';
import { RollButton } from './RollButton';
import { SectionBadge } from './SectionBadge';
import { Typewriter } from './Typewriter';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const inputCls =
  'mt-2 block w-full rounded-2xl border border-line bg-white px-4 py-3 text-[15px] text-ink placeholder:text-subtle transition-colors focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2';

function waText(services: string[], extra?: { name?: string; message?: string }) {
  const lines = [`Hi ${site.name}, I'd like to enquire about: ${services.length ? services.join(', ') : 'a project'}.`];
  if (extra?.name) lines.push(`Name: ${extra.name}`);
  if (extra?.message) lines.push(extra.message);
  return whatsappLink(lines.join('\n'));
}

/**
 * Contact section. Desktop: the media on the right scrubs with horizontal mouse movement
 * (contact.mp4 if present, otherwise an animated orb). Mobile: media autoplays below the content.
 */
export function ContactScrub({
  video,
  headingAs = 'h2',
  badge,
}: {
  video: string | null;
  headingAs?: 'h1' | 'h2';
  badge?: { n: number; label: string };
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [selected, setSelected] = useState<ContactOption[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState({ name: '', message: '' });

  const toggle = (opt: ContactOption) =>
    setSelected((s) => (s.includes(opt) ? s.filter((o) => o !== opt) : [...s, opt]));

  // Media: lazy-load the video, then scrub (desktop) or autoplay (mobile). Orb tilts with the mouse.
  useEffect(() => {
    const section = sectionRef.current;
    const media = mediaRef.current;
    if (!section || !media) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches;
    const v = videoRef.current;
    const cleanups: (() => void)[] = [];

    if (v) {
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          io.disconnect();
          v.preload = 'auto';
          v.load();
          if (!desktop && !reduce) void v.play().catch(() => {});
        },
        { rootMargin: '400px 0px' },
      );
      io.observe(section);
      cleanups.push(() => io.disconnect());
    }
    if (!desktop || reduce) return () => cleanups.forEach((c) => c());

    let lastX: number | null = null;
    if (v) {
      let target = 0;
      let seeking = false;
      const seek = () => {
        seeking = true;
        v.currentTime = target;
      };
      const onSeeked = () => {
        seeking = false;
        if (Math.abs(v.currentTime - target) > 0.04) seek();
      };
      const onMove = (e: MouseEvent) => {
        if (!v.duration || Number.isNaN(v.duration)) return;
        if (lastX === null) {
          lastX = e.clientX;
          return;
        }
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        target = Math.min(v.duration - 0.05, Math.max(0, target + (dx / window.innerWidth) * 0.8 * v.duration));
        if (!seeking) seek();
      };
      v.addEventListener('seeked', onSeeked);
      section.addEventListener('mousemove', onMove);
      cleanups.push(() => {
        v.removeEventListener('seeked', onSeeked);
        section.removeEventListener('mousemove', onMove);
      });
    } else {
      let raf = 0;
      const onMove = (e: MouseEvent) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = section.getBoundingClientRect();
          const mx = ((e.clientX - r.left) / r.width) * 2 - 1;
          media.style.setProperty('--mx', mx.toFixed(3));
        });
      };
      section.addEventListener('mousemove', onMove);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        section.removeEventListener('mousemove', onMove);
      });
    }
    return () => cleanups.forEach((c) => c());
  }, [video]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get('name') ?? ''),
      email: String(fd.get('email') ?? ''),
      phone: String(fd.get('phone') ?? ''),
      website: String(fd.get('website') ?? ''),
      message: String(fd.get('message') ?? ''),
      company: String(fd.get('company') ?? ''), // honeypot
      services: selected,
    };
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  const headingId = 'contact-heading';

  return (
    <section ref={sectionRef} aria-labelledby={headingId} className="relative bg-white">
      <div className="grid lg:min-h-[100svh] lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-24 sm:px-8 sm:py-32 lg:py-36 lg:pl-[max(3rem,calc((100vw-1440px)/2+3rem))] lg:pr-16">
          {badge && <SectionBadge n={badge.n} label={badge.label} className="mb-8" />}
          <Typewriter
            id={headingId}
            as={headingAs}
            text={home.contact.heading}
            className="font-display text-[clamp(2.4rem,5.2vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink"
          />
          <p data-reveal style={{ '--reveal-delay': '160ms' } as React.CSSProperties} className="body-lg mt-6 max-w-[42ch]">
            {home.contact.body}
          </p>

          <fieldset data-reveal style={{ '--reveal-delay': '240ms' } as React.CSSProperties} className="mt-10">
            <legend className="text-[17px] font-medium text-ink">What do you need?</legend>
            <p className="label mt-1">Select all that apply</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {contactOptions.map((opt) => {
                const on = selected.includes(opt);
                return (
                  <li key={opt}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(opt)}
                      className={cn(
                        'inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] transition-colors duration-300 ease-brand',
                        on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink',
                      )}
                    >
                      <AnimatePresence initial={false}>
                        {on && (
                          <m.span
                            key="check"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                            className="grid size-4 place-items-center rounded-full bg-white text-ink"
                          >
                            <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                          </m.span>
                        )}
                      </AnimatePresence>
                      {opt}
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          <AnimatePresence initial={false}>
            {selected.length > 0 && !showForm && (
              <m.div
                key="banner"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="mt-6 flex flex-col gap-4 rounded-card bg-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:pl-6"
              >
                <p className="text-[14px] text-muted" aria-live="polite">
                  Ready to enquire about: <span className="text-ink">{selected.join(', ')}</span>
                </p>
                <RollButton label="Let's go" size="sm" onClick={() => setShowForm(true)} />
              </m.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {showForm && (
              <m.div key="form" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {status === 'sent' ? (
                  <div role="status" className="mt-8 rounded-card bg-soft p-6">
                    <p className="text-lg font-medium text-ink">Thank you — your enquiry is in.</p>
                    <p className="mt-2 text-[15px] text-muted">We reply within one working day.</p>
                  </div>
                ) : (
                  <form onSubmit={onSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
                    <label className="text-[14px] font-medium text-ink">
                      Name
                      <input
                        name="name"
                        required
                        autoComplete="name"
                        maxLength={120}
                        className={inputCls}
                        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      />
                    </label>
                    <label className="text-[14px] font-medium text-ink">
                      Email
                      <input name="email" type="email" required autoComplete="email" maxLength={200} className={inputCls} />
                    </label>
                    <label className="text-[14px] font-medium text-ink">
                      Phone / WhatsApp
                      <input name="phone" type="tel" autoComplete="tel" maxLength={40} className={inputCls} />
                    </label>
                    <label className="text-[14px] font-medium text-ink">
                      Website <span className="font-normal text-subtle">(optional)</span>
                      <input name="website" type="url" inputMode="url" placeholder="https://" maxLength={200} className={inputCls} />
                    </label>
                    <label className="text-[14px] font-medium text-ink sm:col-span-2">
                      Message
                      <textarea
                        name="message"
                        required
                        rows={4}
                        maxLength={4000}
                        className={cn(inputCls, 'resize-y')}
                        onChange={(e) => setDraft((d) => ({ ...d, message: e.target.value }))}
                      />
                    </label>
                    <label aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                      Company
                      <input name="company" tabIndex={-1} autoComplete="off" />
                    </label>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
                      <RollButton
                        type="submit"
                        label={status === 'sending' ? 'Sending…' : 'Send enquiry'}
                        variant="accent"
                        disabled={status === 'sending'}
                      />
                      <a
                        href={waText(selected, draft)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center text-[14px] text-muted underline underline-offset-4 hover:text-ink"
                      >
                        or send it on WhatsApp
                      </a>
                    </div>
                    {status === 'error' && (
                      <p role="alert" className="text-[14px] text-[#B42318] sm:col-span-2">
                        {error}{' '}
                        <a href={waText(selected, draft)} target="_blank" rel="noopener noreferrer" className="underline">
                          Message us on WhatsApp
                        </a>{' '}
                        or email{' '}
                        <a href={`mailto:${site.email}`} className="underline">
                          {site.email}
                        </a>
                        .
                      </p>
                    )}
                  </form>
                )}
              </m.div>
            )}
          </AnimatePresence>

          <dl className="mt-12 grid gap-x-8 gap-y-3 border-t border-line pt-6 text-[14px] sm:grid-cols-3">
            <div>
              <dt className="text-subtle">Email</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center break-all text-ink hover:underline">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-subtle">WhatsApp</dt>
              <dd>
                <a
                  href={waText(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center text-ink hover:underline"
                >
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-subtle">Instagram</dt>
              <dd>
                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center text-ink hover:underline"
                >
                  @{site.instagramHandle}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div
          ref={mediaRef}
          className="relative aspect-square w-full overflow-hidden lg:sticky lg:top-0 lg:aspect-auto lg:h-[100svh] lg:self-start"
        >
          {video ? (
            <video
              ref={videoRef}
              src={video}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <ContactOrb className="absolute inset-0" />
          )}
        </div>
      </div>
    </section>
  );
}
