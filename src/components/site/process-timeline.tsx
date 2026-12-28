import { ChevronRight } from "lucide-react";

export function ProcessTimeline({
  steps,
}: {
  steps: { title: string; body: string }[];
}) {
  return (
    <div className="@container">
      <ol className="grid gap-5 md:grid-cols-2 @5xl:grid-cols-4">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="relative flex flex-col border-2 border-foreground/90 bg-card p-6 sm:p-7"
          >
            <span className="grid size-11 shrink-0 place-items-center border-2 border-foreground/90 bg-flame-soft font-mono text-lg font-semibold text-accent">
              {index + 1}
            </span>
            <h3 className="mt-4 font-heading text-lg font-semibold leading-6">
              {step.title}
            </h3>
            <p className="mt-2 max-w-[42ch] text-[15px] leading-6 text-muted-foreground">
              {step.body}
            </p>
            {index < steps.length - 1 ? (
              <span
                aria-hidden
                className="absolute -right-5 top-[50px] z-10 hidden size-5 items-center justify-center text-accent @5xl:flex"
              >
                <ChevronRight className="size-5" strokeWidth={2.25} />
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
