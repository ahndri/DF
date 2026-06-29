"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

export function Navigation() {
  const { data: session } = useSession();
  const pathname = usePathname();

  if (!session) return null;

  const isAdmin = session.user.role === "ADMIN";

  const links = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Permintaan Data", href: "/dashboard/requests" },
  ];

  if (isAdmin) {
    links.push({ name: "Manajemen User", href: "/dashboard/users" });
    links.push({ name: "Laporan", href: "/dashboard/reports" });
  }

  return (
    <nav className="glass-panel mb-8 p-4 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <div className="font-bold text-xl" style={{ color: "var(--primary)" }}>
          SIPADA
        </div>
        <div className="flex gap-4">
          {links.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md transition-colors ${
                  isActive ? "bg-primary/20 text-white" : "hover:bg-white/10"
                }`}
                style={isActive ? { backgroundColor: "rgba(79, 70, 229, 0.2)" } : {}}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-sm text-gray-400">
          {session.user.name} {session.user.officeName ? `(${session.user.officeName})` : "(Admin)"}
        </div>
        <button onClick={() => signOut({ callbackUrl: "/" })} className="btn btn-secondary">
          Logout
        </button>
      </div>
    </nav>
  );
}
