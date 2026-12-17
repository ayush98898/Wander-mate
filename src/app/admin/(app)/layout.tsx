import Link from "next/link";
import { connection } from "next/server";

import { can, requireAdmin, type Role } from "@/lib/stays/admin-auth";

import { logout } from "../actions";

const NAV: { href: string; label: string; roles: Role[] }[] = [
  { href: "/admin", label: "Dashboard", roles: ["operations", "finance", "content"] },
  { href: "/admin/bookings", label: "Bookings", roles: ["operations", "finance"] },
  { href: "/admin/inventory", label: "Rooms & rates", roles: ["operations"] },
  { href: "/admin/listings", label: "Listings", roles: ["operations", "content"] },
  { href: "/admin/tiers", label: "Tiers", roles: ["operations"] },
  { href: "/admin/addons", label: "Add-ons", roles: ["operations"] },
  { href: "/admin/guests", label: "Guests", roles: ["operations"] },
  { href: "/admin/grievances", label: "Complaints", roles: ["operations"] },
  { href: "/admin/finance", label: "Finance", roles: ["finance"] },
  { href: "/admin/audit", label: "Audit log", roles: ["finance"] },
  { href: "/admin/settings", label: "Settings", roles: ["operations", "finance"] },
  { href: "/admin/users", label: "Staff", roles: [] },
];

/** Signed-in admin pages. Each page still checks its own role: a layout is not a guard. */
export default async function AdminApp({ children }: { children: React.ReactNode }) {
  await connection();
  const a = await requireAdmin();
  return (
    <>
      <nav aria-label="Admin" className="border-b border-stone bg-paper">
        <div className="wrap flex flex-wrap items-center gap-x-5 gap-y-2 py-3 text-sm">
          {NAV.filter((n) => can(a, n.roles)).map((n) => (
            <Link key={n.href} href={n.href} className="py-1 hover:underline">
              {n.label}
            </Link>
          ))}
          <span className="ml-auto flex items-center gap-4 text-smoke">
            <Link href="/admin/account" className="hover:underline">
              {a.name} · {a.role}
            </Link>
            <form action={logout}>
              <button className="underline">Sign out</button>
            </form>
          </span>
        </div>
      </nav>
      <main className="wrap py-8 md:py-10">{children}</main>
    </>
  );
}
