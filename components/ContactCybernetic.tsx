'use client';

import { AnimatePresence, m } from 'framer-motion';
import { Check } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { contactOptions, type ContactOption } from '@/data/services';
import { site, socials, whatsappLink } from '@/data/site';
import { cn } from '@/lib/cn';

const HEADLINE = "let's build something\nthat grows.";
type Status = 'idle' | 'sending' | 'sent' | 'error';

/** Typewriter: builds the string slice by slice once `enabled` (here: once the section is on screen). */
function useTypewriter(text: string, speed = 38, startDelay = 600, enabled = true) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let i = 0;
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i += 1;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) {
          window.clearInterval(interval);
          setDone(true);
        }
      }, speed);
    }, startDelay);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [text, speed, startDelay, enabled]);
  return { displayed, done };
}

function waText(services: string[], extra?: { name?: string; message?: string }) {
  const lines = [`Hi ${site.name}, I'd like to enquire about: ${services.length ? services.join(', ') : 'a project'}.`];
  if (extra?.name) lines.push(`Name: ${extra.name}`);
  if (extra?.message) lines.push(extra.message);
  return whatsappLink(lines.join('\n'));
}

const inputCls =
  'mt-2 block w-full rounded-2xl border border-[#EAECE9] bg-white px-4 py-3 text-[15px] text-[#1C2E1E] placeholder:text-[#738273] transition-colors focus:border-[#1C2E1E] focus:outline-none';

/**
 * "Contact Cybernetic": white section with the 3D figure video (mouse-scrubbed on desktop, autoplay on
 * phones), typewriter headline, multi-select service pills and an animated enquiry banner + form.
 */
export function ContactCybernetic({
  video,
  poster,
  headingAs = 'h2',
}: {
  video: string;
  poster: string | null;
  headingAs?: 'h1' | 'h2';
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  const [inView, setInView] = useState(false);
  const [near, setNear] = useState(false);
  const [services, setServices] = useState<ContactOption[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState({ name: '', message: '' });
  const { displayed, done } = useTypewriter(HEADLINE, 38, 600, inView);
  const Heading = headingAs;

  // Load the video when the section gets close; start typing when it is on screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const nearIo = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: '100% 0px' });
    const viewIo = new IntersectionObserver(([e]) => setInView(Boolean(e?.isIntersecting)), { threshold: 0.25 });
    nearIo.observe(el);
    viewIo.observe(el);
    return () => {
      nearIo.disconnect();
      viewIo.disconnect();
    };
  }, []);

  // Desktop: scrub the video with horizontal mouse movement (only while the section is on screen).
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !near) return;
    let prevX: number | null = null;
    let target = 0;
    let seeking = false;
    const onSeeked = () => {
      seeking = false;
      if (Math.abs(v.currentTime - target) > 0.01) {
        seeking = true;
        v.currentTime = target;
      }
    };
    const onMove = (e: MouseEvent) => {
      if (window.innerWidth < 1024) return;
      if (prevX === null) {
        prevX = e.clientX;
        return;
      }
      const delta = e.clientX - prevX;
      prevX = e.clientX;
      if (!v.duration || Number.isNaN(v.duration)) return;
      target = Math.min(v.duration, Math.max(0, target + (delta / window.innerWidth) * 0.8 * v.duration));
      if (!seeking) {
        seeking = true;
        v.currentTime = target;
      }
    };
    v.addEventListener('seeked', onSeeked);
    if (inView) window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      v.removeEventListener('seeked', onSeeked);
      window.removeEventListener('mousemove', onMove);
    };
  }, [near, inView]);

  // Desktop: the video covers the section anchored right/bottom. If the text column would reach the
  // figure (it starts at ~43% of the frame width), slide the video right just enough to clear it.
  useEffect(() => {
    const section = sectionRef.current;
    const column = columnRef.current;
    if (!section || !column) return;
    const FIGURE_LEFT = 0.43; // measured across every frame of contact-figure.mp4
    const update = () => {
      if (window.innerWidth < 1024) return setShift(0);
      const W = section.clientWidth;
      const H = Math.min(section.clientHeight, window.innerHeight);
      const videoW = W / H > 16 / 9 ? W : (H * 16) / 9;
      const figureLeft = W - videoW + FIGURE_LEFT * videoW;
      const columnRight = column.getBoundingClientRect().right - section.getBoundingClientRect().left;
      setShift(Math.round(Math.min(videoW * 0.3, Math.max(0, columnRight + 32 - figureLeft))));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(section);
    ro.observe(column);
    return () => ro.disconnect();
  }, []);

  // Phones/tablets (< 1024px): normal looping playback.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !near || window.innerWidth >= 1024) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.autoplay = true;
    v.loop = true;
    void v.play().catch(() => {});
  }, [near]);

  const toggle = (opt: ContactOption) =>
    setServices((s) => (s.includes(opt) ? s.filter((o) => o !== opt) : [...s, opt]));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(fd.get('name') ?? ''),
          email: String(fd.get('email') ?? ''),
          phone: String(fd.get('phone') ?? ''),
          website: String(fd.get('website') ?? ''),
          message: String(fd.get('message') ?? ''),
          company: String(fd.get('company') ?? ''), // honeypot
          services,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-nav-glass="dense"
      aria-labelledby="contact-heading"
      className="relative flex flex-col overflow-x-hidden bg-white font-sans text-neutral-900 antialiased selection:bg-[#EAECE9] selection:text-[#1C2E1E] lg:block lg:min-h-screen lg:bg-[#eeeef8]"
    >
      {/* Background video */}
      <div className="pointer-events-none relative order-last aspect-square w-full overflow-hidden bg-neutral-50 md:aspect-video lg:absolute lg:inset-0 lg:z-0 lg:order-none lg:aspect-auto lg:h-full lg:bg-transparent">
        <video
          ref={videoRef}
          src={near ? video : undefined}
          poster={near ? (poster ?? undefined) : undefined}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          // Desktop: covers the scene, anchored bottom-right, at most one screen tall. If the form makes the
          // section taller, the space above is the section's #eeeef8 (the video's own background), so the
          // figure keeps its scale instead of ballooning under the text.
          className="block h-full w-full object-cover object-right lg:absolute lg:bottom-0 lg:left-0 lg:max-h-screen lg:object-right-bottom"
          style={shift ? { objectPosition: `calc(100% + ${shift}px) 100%` } : undefined}
        />
      </div>

      {/* Footer line. Desktop: pinned to the bottom of the scene, in the text column (never over the figure).
          Phones/tablets: centred under the video. */}
      <div className="order-last px-6 py-6 lg:absolute lg:inset-x-0 lg:bottom-6 lg:z-10 lg:py-0">
        <div className="mx-auto w-full max-w-7xl lg:px-6">
          <div className="flex flex-col items-center gap-1 text-[13px] text-[#5A635A] sm:flex-row sm:justify-center sm:gap-4 lg:max-w-[26rem] lg:justify-between xl:max-w-[32rem]">
            <p>© 2026 {site.name}</p>
            <p className="flex items-center gap-2">
              {socials.map((s, i) => (
                <span key={s.label} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <a
                    href={s.href}
                    {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="inline-flex min-h-[44px] items-center hover:text-[#1C2E1E] lg:min-h-0"
                  >
                    {s.label}
                  </a>
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 order-first flex w-full flex-col bg-white pb-8 lg:order-none lg:min-h-screen lg:bg-transparent lg:pb-0">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 py-12 lg:pb-20">
          <div ref={columnRef} className="w-full lg:max-w-[26rem] xl:max-w-[32rem]">
          <m.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <Heading
              id="contact-heading"
              className="mb-8 w-full select-none whitespace-pre-wrap text-5xl font-normal leading-[1.08] tracking-tight text-black md:text-6xl lg:text-[76px]"
            >
              <span className="sr-only">{HEADLINE.replace('\n', ' ')}</span>
              <span aria-hidden="true">
                {displayed}
                {!done && <span className="animate-blink ml-[2px] inline-block h-[1.1em] w-[2px] bg-black align-middle" />}
              </span>
            </Heading>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <p className="mb-14 max-w-2xl text-lg font-normal leading-relaxed text-[#5A635A] md:text-xl">
              Tell us about your business and goals, <br /> and we&rsquo;ll get back to you within one working day.
            </p>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-2xl"
          >
            <fieldset>
              <legend className="mb-2 text-2xl font-medium tracking-tight">What do you need?</legend>
              <p className="mb-8 text-[#738273] opacity-85">Select all that apply</p>
              <div className="flex flex-wrap gap-2.5">
                {contactOptions.map((opt) => {
                  const on = services.includes(opt);
                  return (
                    <m.button
                      key={opt}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(opt)}
                      whileTap={{ scale: 0.96 }}
                      className={cn(
                        'flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors duration-200',
                        on
                          ? 'transform bg-[#1C2E1E] text-white shadow-md shadow-emerald-950/5'
                          : 'border border-[#F1F3F1] bg-white text-[#1C2E1E] hover:bg-[#F1F3F1]/55',
                      )}
                    >
                      <AnimatePresence initial={false}>
                        {on && (
                          <m.span
                            key="check"
                            initial={{ opacity: 0, scale: 0.4, y: -6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.4 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                            className="inline-flex"
                          >
                            <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
                          </m.span>
                        )}
                      </AnimatePresence>
                      {opt}
                    </m.button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-6" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {services.length === 0 ? (
                  <m.p
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    exit={{ opacity: 0 }}
                    className="text-xs italic"
                  >
                    Please click to select services above.
                  </m.p>
                ) : (
                  <m.div
                    key="active"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-col gap-3 rounded-2xl border border-[#F1F3F1] bg-[#FAFBF9] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <p className="text-[15px] text-[#1C2E1E]">
                        Ready to enquire about: <span className="font-medium">{services.join(', ')}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowForm(true)}
                        aria-expanded={showForm}
                        aria-controls="enquiry-form"
                        className="inline-flex shrink-0 items-center gap-1.5 self-start text-xs font-semibold uppercase tracking-[0.12em] text-[#4D6D47] hover:opacity-70 sm:self-auto"
                      >
                        Let&rsquo;s Go <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence initial={false}>
              {showForm && (
                <m.div
                  key="form"
                  id="enquiry-form"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 30 }}
                  className="overflow-hidden"
                >
                  {status === 'sent' ? (
                    <div role="status" className="mt-6 rounded-2xl border border-[#F1F3F1] bg-[#FAFBF9] p-6">
                      <p className="text-lg font-medium text-[#1C2E1E]">Thank you — your enquiry is in.</p>
                      <p className="mt-1 text-[15px] text-[#5A635A]">We reply within one working day.</p>
                    </div>
                  ) : (
                    <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
                      <label className="text-[14px] font-medium text-[#1C2E1E]">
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
                      <label className="text-[14px] font-medium text-[#1C2E1E]">
                        Email
                        <input name="email" type="email" required autoComplete="email" maxLength={200} className={inputCls} />
                      </label>
                      <label className="text-[14px] font-medium text-[#1C2E1E]">
                        Phone / WhatsApp
                        <input name="phone" type="tel" autoComplete="tel" maxLength={40} className={inputCls} />
                      </label>
                      <label className="text-[14px] font-medium text-[#1C2E1E]">
                        Website <span className="font-normal text-[#5A635A]">(optional)</span>
                        <input name="website" type="url" inputMode="url" placeholder="https://" maxLength={200} className={inputCls} />
                      </label>
                      <label className="text-[14px] font-medium text-[#1C2E1E] sm:col-span-2">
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
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
                        <button
                          type="submit"
                          disabled={status === 'sending'}
                          className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1C2E1E] px-6 text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                        >
                          {status === 'sending' ? 'Sending…' : 'Send enquiry'} <span aria-hidden="true">→</span>
                        </button>
                        <a
                          href={waText(services, draft)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center text-[14px] text-[#4D6D47] underline underline-offset-4 hover:opacity-70"
                        >
                          Send on WhatsApp instead
                        </a>
                      </div>
                      {status === 'error' && (
                        <p role="alert" className="text-[14px] text-[#B42318] sm:col-span-2">
                          {error}{' '}
                          <a href={waText(services, draft)} target="_blank" rel="noopener noreferrer" className="underline">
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

          </m.div>
          </div>
        </div>
      </div>
    </section>
  );
}
