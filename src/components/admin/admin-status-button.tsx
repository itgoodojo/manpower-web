"use client";

import { useActionState, useState } from "react";
import { UserCheck, UserX } from "lucide-react";
import {
  changeAdminStatus,
  type AdminStatusState,
} from "@/actions/admins";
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
import type { AdminUser } from "@/lib/types";

export function AdminStatusButton({
  admin,
  isSelf,
  iconOnly = false,
}: {
  admin: AdminUser;
  isSelf: boolean;
  /** Compact icon-only trigger (used in dense tables); labelled by default. */
  iconOnly?: boolean;
}) {
  const nextStatus = admin.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
  const action = changeAdminStatus.bind(null, admin.id, nextStatus);
  const [state, formAction, pending] = useActionState<AdminStatusState, FormData>(
    action,
    {},
  );
  const [open, setOpen] = useState(false);
  const deactivating = nextStatus === "DISABLED";
  const label = deactivating ? "Deactivate" : "Activate";

  const statusIcon = deactivating ? (
    <UserX aria-hidden className="size-3.5" />
  ) : (
    <UserCheck aria-hidden className="size-3.5" />
  );

  if (isSelf) {
    return (
      <Button
        variant="outline"
        size={iconOnly ? "icon" : "sm"}
        disabled
        title="You cannot change your own status"
        aria-label={iconOnly ? `${label} (your own account)` : undefined}
        className={
          iconOnly ? "size-8 rounded-full" : "h-8 rounded-full px-3"
        }
      >
        {iconOnly ? statusIcon : label}
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {iconOnly ? (
          <Button
            variant="outline"
            size="icon"
            className="size-8 rounded-full"
            aria-label={`${label} ${admin.name}`}
            title={`${label} user`}
          >
            {statusIcon}
          </Button>
        ) : (
          <Button variant="outline" size="sm" className="h-8 rounded-full px-3">
            {label}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {label} &ldquo;{admin.name}&rdquo;?
          </DialogTitle>
          <DialogDescription>
            {deactivating
              ? "The account keeps its history and can be reactivated later. The user is signed out immediately and cannot sign in until activated again."
              : "The user will be able to sign in again with their existing password."}
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          {state.error && <FormError message={state.error} />}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" className="h-10 rounded-full px-5">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              variant={deactivating ? "destructive" : "default"}
              disabled={pending}
              className="h-10 rounded-full px-5"
            >
              {pending ? "Saving…" : label}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
