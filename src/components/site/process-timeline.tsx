export function ProcessTimeline({
  steps,
}: {
  steps: { title: string; body: string }[];
}) {
  return (
    <ol className="grid gap-px border-2 border-foreground/90 bg-foreground/25 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((step, index) => (
        <li key={step.title} className="flex flex-col bg-card p-6">
          <span className="grid size-8 place-items-center border border-foreground/60 font-mono text-xs font-semibold">
            {index + 1}
          </span>
          <h3 className="mt-4 font-heading text-lg font-semibold leading-6">
            {step.title}
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {step.body}
          </p>
        </li>
      ))}
    </ol>
  );
}
