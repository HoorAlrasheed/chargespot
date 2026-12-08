"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const FEATURES = [
  { icon: "🔍", title: "Find stations", text: "Search by city, connector type and live availability." },
  { icon: "📅", title: "Reserve a slot", text: "Pick a charger and a free time slot before you arrive." },
  { icon: "💳", title: "Pay securely", text: "Pay for your reservation and keep a full history." },
];

export default function Home() {
  const router = useRouter();

  // If the user is already logged in, take them straight to their area.
  useEffect(() => {
    async function redirectIfLoggedIn() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, is_suspended")
        .eq("id", session.user.id)
        .single();

      if (!profile || profile.is_suspended) return;
      router.replace(profile.role === "admin" ? "/admin/dashboard" : "/driver/search");
    }
    redirectIfLoggedIn();
  }, [router]);

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50 to-white text-gray-900">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl text-white">
            ⚡
          </span>
          <span className="text-2xl font-bold">ChargeSpot</span>
        </div>

        <h1 className="mt-10 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
          Find, reserve and pay for EV charging in one place.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-gray-600">
          See which chargers are free right now, book your slot ahead of time and skip the wait.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-emerald-600 px-6 py-3 font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            Create an account
          </Link>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="text-2xl">{f.icon}</div>
              <h2 className="mt-3 font-semibold">{f.title}</h2>
              <p className="mt-1 text-sm text-gray-600">{f.text}</p>
            </div>
          ))}
        </div>
      </div>

      <footer className="py-6 text-center text-sm text-gray-500">
        ChargeSpot · Software Engineering 1 · Imam Mohammad Ibn Saud Islamic University
      </footer>
    </main>
  );
}
