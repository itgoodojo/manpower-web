"use client";

import { useState, useTransition } from "react";
import { Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { generateResetLink } from "@/actions/admins";
import { FormError } from "@/components/admin/form-controls";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ActionResult } from "@/lib/types";

export function ResetLinkDialog({
  admin,
  iconOnly = false,
}: {
  admin: { id: string; name: string; email: string };
  /** Compact icon-only trigger (used in dense tables); labelled by default. */
  iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<
    ActionResult<{ url: string; expiresAt: string }> | null
  >(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setResult(null);
      setCopied(false);
    }
  };

  const generate = () => {
    startTransition(async () => {
      const response = await generateResetLink(admin.id);
      setResult(response);
      setCopied(false);
    });
  };

  const copy = async () => {
    if (!result?.ok || !result.data) return;
    try {
      await navigator.clipboard.writeText(result.data.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy reset link", result.data.url);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {iconOnly ? (
          <Button
            variant="outline"
            size="icon"
            className="size-8 rounded-full"
            aria-label={`Reset link for ${admin.name}`}
            title="Reset link (one-time password reset)"
          >
            <KeyRound aria-hidden className="size-3.5" />
          </Button>
        ) : (
          <Button variant="outline" size="sm" className="h-8 rounded-full px-3">
            <KeyRound aria-hidden className="size-3.5" />
            Reset link
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reset password link</DialogTitle>
          <DialogDescription>
            Generate a one-time link for {admin.name} ({admin.email}). Share it
            privately — it works once and expires in 24 hours.
          </DialogDescription>
        </DialogHeader>

        {result?.ok && result.data ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-border bg-muted/40 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                One-time reset link
              </p>
              <code className="mt-1.5 block break-all font-mono text-xs leading-5 text-foreground">
                {result.data.url}
              </code>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              Expires{" "}
              <span className="font-medium text-foreground">
                {new Date(result.data.expiresAt).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
              . Generating a new link invalidates this one. The user&apos;s
              existing sessions are signed out once the password is set.
            </p>
            <Button
              type="button"
              onClick={copy}
              className="h-10 rounded-full px-5"
            >
              {copied ? (
                <>
                  <Check aria-hidden className="size-4" /> Copied
                </>
              ) : (
                <>
                  <Copy aria-hidden className="size-4" /> Copy link
                </>
              )}
            </Button>
          </div>
        ) : result && !result.ok ? (
          <FormError message={result.message} />
        ) : (
          <p className="text-sm leading-6 text-muted-foreground">
            No link has been generated yet. The link is shown once and never
            stored in plain text.
          </p>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" className="h-10 rounded-full px-5">
              Close
            </Button>
          </DialogClose>
          <Button
            type="button"
            onClick={generate}
            disabled={pending}
            className="h-10 rounded-full px-5"
          >
            {pending ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <KeyRound aria-hidden className="size-4" />
            )}
            {result?.ok ? "Regenerate link" : "Generate link"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
