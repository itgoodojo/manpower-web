"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-destructive/20 bg-destructive/5 px-6 py-14 text-center"
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle aria-hidden className="size-5" />
      </span>
      <h1 className="font-heading mt-4 text-xl font-semibold text-secondary">
        This page could not be loaded
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        The admin panel hit an unexpected error. Try again, and if it keeps
        happening check that the API is reachable.
      </p>
      <Button
        type="button"
        onClick={reset}
        className="mt-6 h-10 rounded-full px-5 text-sm font-semibold"
      >
        <RotateCcw aria-hidden className="size-4" />
        Try again
      </Button>
    </div>
  );
}
