'use client';

import { AnimatePresence, m } from 'framer-motion';
import { Check } from 'lucide-react';
import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { contactOptions, type ContactOption } from '@/data/services';
import { home, site, whatsappLink } from '@/data/site';
import { cn } from '@/lib/cn';
import { DiscoveryJourney } from './DiscoveryJourney';
import { RollButton } from './RollButton';
import { SectionBadge } from './SectionBadge';
import { Typewriter } from './Typewriter';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const inputCls =
  'mt-2 block w-full rounded-2xl border border-line bg-white px-4 py-3 text-[15px] text-ink placeholder:text-subtle transition-colors focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2';
const fade = (ms: number) => ({ '--reveal-delay': `${ms}ms`, '--reveal-y': '20px', '--reveal-dur': '0.6s' }) as React.CSSProperties;
const springOpen = { type: 'spring', stiffness: 300, damping: 24 } as const;

function waText(services: string[], extra?: { name?: string; message?: string }) {
  const lines = [`Hi ${site.name}, I'd like to enquire about: ${services.length ? services.join(', ') : 'a project'}.`];
  if (extra?.name) lines.push(`Name: ${extra.name}`);
  if (extra?.message) lines.push(extra.message);
  return whatsappLink(lines.join('\n'));
}

/** contact.mp4 if present (desktop: scrubbed by horizontal mouse movement; mobile: autoplay), else the illustration. */
function ContactVisual({ video, poster, shot, sectionRef }: {
  video: string | null;
  poster: string | null;
  shot: string | null;
  sectionRef: React.RefObject<HTMLElement>;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    const section = sectionRef.current;
    // Two copies exist (desktop/mobile layouts); only drive the one that is displayed.
    if (!v || !section || v.getClientRects().length === 0) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches;
    if (!desktop) {
      if (!reduce) {
        v.loop = true;
        void v.play().catch(() => {});
      }
      return;
    }
    if (reduce) return;
    v.pause();
    let target = 0;
    let lastX: number | null = null;
    let seeking = false;
    const seek = () => {
      seeking = true;
      v.currentTime = target;
    };
    const onSeeked = () => {
      seeking = false;
      if (Math.abs(v.currentTime - target) > 0.01) seek();
    };
    const onMove = (e: MouseEvent) => {
      if (!v.duration || Number.isNaN(v.duration)) return;
      if (lastX === null) {
        lastX = e.clientX;
        return;
      }
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      target = Math.min(v.duration, Math.max(0, target + (dx / window.innerWidth) * 0.8 * v.duration));
      if (!seeking) seek();
    };
    // Listen only while the section is on screen.
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) window.addEventListener('mousemove', onMove, { passive: true });
      else {
        window.removeEventListener('mousemove', onMove);
        lastX = null;
      }
    });
    v.addEventListener('seeked', onSeeked);
    io.observe(section);
    return () => {
      io.disconnect();
      v.removeEventListener('seeked', onSeeked);
      window.removeEventListener('mousemove', onMove);
    };
  }, [video, sectionRef]);

  if (video) {
    return (
      <video
        ref={videoRef}
        src={video}
        poster={poster ?? undefined}
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="h-full w-full object-cover object-right-bottom"
      />
    );
  }
  return <DiscoveryJourney shot={shot} fill />;
}

/**
 * Contact section (home + /contact). Desktop: full viewport, visual on the right/bottom behind the content.
 * Tablet/mobile: content first on white, then the visual (square on phones, 16:9 on tablets).
 */
export function ContactSection({
  video,
  poster = null,
  shot,
  headingAs = 'h2',
  badge,
}: {
  video: string | null;
  poster?: string | null;
  shot: string | null;
  headingAs?: 'h1' | 'h2';
  badge?: { n: number; label: string };
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<ContactOption[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState({ name: '', message: '' });

  const toggle = (opt: ContactOption) =>
    setSelected((s) => (s.includes(opt) ? s.filter((o) => o !== opt) : [...s, opt]));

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

  const slot = showForm ? 'form' : selected.length ? 'banner' : 'hint';

  return (
    <section ref={sectionRef} aria-labelledby="contact-heading" className="relative isolate overflow-hidden bg-white">
      {/* Desktop visual, behind the content: the video fills the section (anchored right/bottom);
          the illustration keeps its 3:2 composition, anchored bottom-right. */}
      <div className="absolute inset-0 z-0 hidden lg:block">
        {video ? (
          <div className="absolute inset-0">
            <ContactVisual video={video} poster={poster} shot={shot} sectionRef={sectionRef} />
          </div>
        ) : (
          <div className="absolute bottom-10 right-6 w-[min(44vw,calc((100svh_-_160px)_*_1.5))] xl:w-[min(48vw,calc((100svh_-_160px)_*_1.5))]">
            <DiscoveryJourney shot={shot} />
          </div>
        )}
      </div>

      <div className="relative z-10 lg:flex lg:min-h-[100svh] lg:items-center">
        <div className="mx-auto w-full max-w-[80rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-28">
          <div className="max-w-[30rem] xl:max-w-[36rem]">
            <div data-reveal style={fade(0)}>
              {badge && <SectionBadge n={badge.n} label={badge.label} className="mb-8" />}
              <Typewriter
                id="contact-heading"
                as={headingAs}
                text={home.contact.heading}
                className="font-display text-[48px] font-normal leading-[1.08] tracking-[-0.035em] text-ink sm:text-[60px] lg:text-[76px]"
              />
            </div>
            <p data-reveal style={fade(100)} className="mb-14 mt-6 max-w-[42rem] text-[18px] leading-relaxed text-[#5A635A] sm:text-[20px]">
              {home.contact.body.map((line, i) => (
                <Fragment key={i}>
                  {i > 0 && <br className="hidden sm:block" />}
                  {i > 0 && ' '}
                  {line}
                </Fragment>
              ))}
            </p>

            <div data-reveal style={fade(200)}>
              <fieldset>
                <legend className="text-[24px] font-medium tracking-[-0.01em] text-ink">What do you need?</legend>
                <p className="mb-8 mt-1 text-[14px] text-[#6B7A6B]">Select all that apply</p>
                <ul className="flex flex-wrap gap-2">
                  {contactOptions.map((opt) => {
                    const on = selected.includes(opt);
                    return (
                      <li key={opt}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(opt)}
                          className={cn(
                            'inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[14px] transition-[background-color,color,box-shadow,transform] duration-300 ease-brand active:scale-[0.96]',
                            on
                              ? 'border-ink bg-ink text-white shadow-[0_8px_20px_-10px_rgba(17,24,39,.55)]'
                              : 'border-[#F1F3F1] bg-white text-ink hover:bg-[rgba(241,243,241,.55)]',
                          )}
                        >
                          <AnimatePresence initial={false}>
                            {on && (
                              <m.span
                                key="check"
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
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

              <div className="mt-6 min-h-[2rem]" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  {slot === 'hint' && (
                    <m.p
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-[12px] italic text-ink/60"
                    >
                      Please select the services above.
                    </m.p>
                  )}
                  {slot === 'banner' && (
                    <m.div
                      key="banner"
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={springOpen}
                      className="flex flex-col gap-3 rounded-2xl border border-[#F1F3F1] bg-[#FAFBF9] p-4 sm:flex-row sm:items-center sm:justify-between sm:pl-5"
                    >
                      <p className="text-[14px] text-muted">
                        Ready to enquire about: <span className="text-ink">{selected.join(', ')}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowForm(true)}
                        className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-accent px-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-accent-hover sm:self-auto"
                      >
                        Let&rsquo;s go <span aria-hidden="true">→</span>
                      </button>
                    </m.div>
                  )}
                  {slot === 'form' && (
                    <m.div key="form" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={springOpen}>
                      {status === 'sent' ? (
                        <div role="status" className="rounded-2xl border border-[#F1F3F1] bg-[#FAFBF9] p-6">
                          <p className="text-lg font-medium text-ink">Thank you — your enquiry is in.</p>
                          <p className="mt-2 text-[15px] text-muted">We reply within one working day.</p>
                        </div>
                      ) : (
                        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
                          <p className="text-[14px] text-muted sm:col-span-2">
                            Enquiring about: <span className="text-ink">{selected.join(', ') || 'a project'}</span>
                          </p>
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
                              Send on WhatsApp instead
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
              </div>

              <p className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-muted">
                <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center text-ink hover:underline">
                  {site.email}
                </a>
                <span aria-hidden="true">·</span>
                <a href={waText(selected)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-ink hover:underline">
                  {site.phoneDisplay}
                </a>
                <span aria-hidden="true">·</span>
                <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-ink hover:underline">
                  @{site.instagramHandle}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tablet/mobile visual: below the content */}
      <div className="relative px-5 pb-16 sm:px-8 lg:hidden">
        <div className="aspect-square w-full overflow-hidden rounded-card sm:aspect-video">
          <ContactVisual video={video} poster={poster} shot={shot} sectionRef={sectionRef} />
        </div>
      </div>
    </section>
  );
}
