export default function PolicyPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="display text-4xl">{title}</h1>
      <p className="tracked mt-3 text-[11px] text-[var(--color-muted)]">Last updated {updated}</p>
      <div className="mt-10 space-y-5 text-sm leading-relaxed text-[var(--color-muted)] [&_a]:text-[var(--color-paper)] [&_a]:underline [&_h2]:mt-10 [&_h2]:font-[family-name:var(--font-display)] [&_h2]:text-xl [&_h2]:tracking-[0.04em] [&_h2]:text-[var(--color-paper)] [&_li]:mt-1 [&_strong]:text-[var(--color-paper)] [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </div>
  );
}
