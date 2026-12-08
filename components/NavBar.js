"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const DRIVER_LINKS = [
  { href: "/driver/search", label: "Find Stations" },
  { href: "/driver/reservations", label: "My Reservations" },
  { href: "/driver/profile", label: "Profile" },
];

const ADMIN_LINKS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/stations", label: "Stations" },
  { href: "/admin/chargers", label: "Chargers" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/flagged-chargers", label: "Flagged Chargers" },
];

// Pages that are open to everyone and do not show the navigation bar.
const PUBLIC_PAGES = ["/", "/login", "/register", "/reset-password"];

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [name, setName] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const isAdminArea = pathname.startsWith("/admin");
  const isDriverArea = pathname.startsWith("/driver");
  const hidden = PUBLIC_PAGES.includes(pathname) || (!isAdminArea && !isDriverArea);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (hidden) return;
    let active = true;

    async function checkAccess() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role, is_suspended")
        .eq("id", session.user.id)
        .single();

      if (!active) return;

      if (!profile || profile.is_suspended) {
        await supabase.auth.signOut();
        router.replace("/login");
        return;
      }

      // Each role can only stay in its own area.
      if (isAdminArea && profile.role !== "admin") {
        router.replace("/driver/search");
        return;
      }
      if (isDriverArea && profile.role !== "driver") {
        router.replace("/admin/dashboard");
        return;
      }

      setName(profile.full_name || session.user.email);
    }

    checkAccess();
    return () => {
      active = false;
    };
  }, [pathname, hidden, isAdminArea, isDriverArea, router]);

  if (hidden) return null;

  const links = isAdminArea ? ADMIN_LINKS : DRIVER_LINKS;
  const home = isAdminArea ? "/admin/dashboard" : "/driver/search";

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white text-gray-900 shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={home} className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold">
            ⚡
          </span>
          <span className="text-lg font-bold">ChargeSpot</span>
          {isAdminArea && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
              Admin
            </span>
          )}
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-emerald-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {name && <span className="text-sm text-gray-500">{name}</span>}
          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Log out
          </button>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm md:hidden"
          aria-label="Open menu"
        >
          ☰
        </button>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-gray-200 px-4 py-3 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                pathname === link.href ? "bg-emerald-600 text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-left text-sm font-medium text-gray-700"
          >
            Log out
          </button>
        </nav>
      )}
    </header>
  );
}
