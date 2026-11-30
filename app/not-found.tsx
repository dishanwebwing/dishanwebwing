import { RollButton } from '@/components/RollButton';

export default function NotFound() {
  return (
    <section className="container-site flex min-h-[80svh] flex-col justify-center pb-24 pt-36">
      <p className="label">404</p>
      <h1 className="h1 mt-4 max-w-[18ch] text-ink">This page flew off somewhere.</h1>
      <p className="body-lg mt-6 max-w-[48ch]">The link may be old or mistyped. Try the work, or start a conversation.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <RollButton href="/work" label="See our work" />
        <RollButton href="/contact" label="Start a project" variant="accent" />
      </div>
    </section>
  );
}
