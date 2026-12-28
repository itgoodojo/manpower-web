import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { formatDateTime, roleLabel } from "@/lib/admin";
import type { AdminUser } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { NativeSelect } from "@/components/admin/form-controls";
import { StatusBadge } from "@/components/admin/status-badge";
import { ListPagination } from "@/components/admin/list-pagination";
import { ResetLinkDialog } from "@/components/admin/reset-link-dialog";
import { AdminStatusButton } from "@/components/admin/admin-status-button";

export const metadata: Metadata = {
  title: "Users",
};

const PAGE_SIZE = 10;

export default async function AdminAdminsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    role?: string;
    status?: string;
    saved?: string;
  }>;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "SUPER_ADMIN") redirect("/admin");

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (sp.search) query.set("search", sp.search);
  if (sp.role) query.set("role", sp.role);
  if (sp.status) query.set("status", sp.status);

  const { items: admins, meta } = await apiFetchList<AdminUser>(
    `/admin/users?${query.toString()}`,
  );
  const totalPages = meta?.totalPages ?? 1;

  const savedMessage =
    sp.saved === "created"
      ? "User created. Share the initial password securely — they must change it at first sign-in."
      : sp.saved === "updated"
        ? "User updated."
        : sp.saved === "status"
          ? "User status updated."
          : null;
  const hasFilters = Boolean(sp.search || sp.role || sp.status);

  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/admins/new">
        <Plus aria-hidden className="size-4" />
        New user
      </Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Users"
        description="Create user accounts, assign products, deactivate access and generate password reset links."
        action={newBtn}
      />

      {savedMessage && (
        <p
          role="status"
          className="mt-6 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-300"
        >
          {savedMessage}
        </p>
      )}

      <form
        method="get"
        action="/admin/admins"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4"
      >
        <div className="min-w-[200px] flex-1 space-y-1.5">
          <Label htmlFor="admins-search" className="text-xs">
            Search
          </Label>
          <Input
            id="admins-search"
            name="search"
            defaultValue={sp.search ?? ""}
            placeholder="Name or email"
            className="h-9 rounded-lg bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admins-role" className="text-xs">
            Role
          </Label>
          <NativeSelect
            id="admins-role"
            name="role"
            defaultValue={sp.role ?? ""}
            className="h-9 w-44 bg-background"
          >
            <option value="">All roles</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            <option value="PRODUCT_ADMIN">PRODUCT_ADMIN</option>
          </NativeSelect>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admins-status" className="text-xs">
            Status
          </Label>
          <NativeSelect
            id="admins-status"
            name="status"
            defaultValue={sp.status ?? ""}
            className="h-9 w-36 bg-background"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </NativeSelect>
        </div>
        <Button type="submit" variant="outline" className="h-9 rounded-full px-4">
          Apply
        </Button>
        {hasFilters && (
          <Button asChild variant="ghost" className="h-9 rounded-full px-3">
            <Link href="/admin/admins">Reset</Link>
          </Button>
        )}
      </form>

      {admins.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No users found"
            description={
              hasFilters
                ? "No user matches these filters. Try resetting the search."
                : "Create the first user account to get started."
            }
            action={hasFilters ? undefined : newBtn}
          />
        </div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(16,42,76,0.04)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last sign-in</TableHead>
                  <TableHead className="w-[1%] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {admins.map((admin) => {
                  const isSelf = admin.id === session.id;
                  return (
                    <TableRow key={admin.id}>
                      <TableCell>
                        <Link
                          href={`/admin/admins/${admin.id}`}
                          className="font-medium transition-colors hover:text-primary"
                        >
                          {admin.name}
                        </Link>
                        <div className="text-xs text-muted-foreground">{admin.email}</div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">
                        {roleLabel(admin.role)}
                        {admin.mustChangePassword ? (
                          <span className="ml-2 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:text-amber-300">
                            Must change
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {admin.product ? admin.product.code : "All products"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={admin.status} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDateTime(admin.lastLoginAt)}
                      </TableCell>
                      <TableCell className="w-[1%] whitespace-nowrap text-right">
                        <div className="flex flex-nowrap items-center justify-end gap-1.5">
                          <Button
                            asChild
                            variant="outline"
                            size="icon"
                            className="size-8 rounded-full"
                          >
                            <Link
                              href={`/admin/admins/${admin.id}`}
                              aria-label={`Edit ${admin.name}`}
                              title="Edit user"
                            >
                              <Pencil aria-hidden className="size-3.5" />
                            </Link>
                          </Button>
                          <ResetLinkDialog admin={admin} iconOnly />
                          <AdminStatusButton admin={admin} isSelf={isSelf} iconOnly />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <ListPagination
            page={page}
            totalPages={totalPages}
            total={meta?.total}
            basePath="/admin/admins"
            params={{ search: sp.search, role: sp.role, status: sp.status }}
          />
        </>
      )}
    </div>
  );
}
