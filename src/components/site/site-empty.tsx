import type { ReactNode } from "react";
import { Info } from "lucide-react";

export function SiteEmpty({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-xl border-2 border-foreground/90 bg-card px-6 py-9 text-center">
      <span aria-hidden className="mb-2 inline-flex text-accent">
        {icon ?? <Info className="size-5" strokeWidth={1.75} />}
      </span>
      <p className="font-heading text-lg font-semibold leading-6">{title}</p>
      {description ? (
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
