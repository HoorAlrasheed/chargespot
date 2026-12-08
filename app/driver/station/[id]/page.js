"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function StationDetailsPage() {
  return (
    <Suspense fallback={<p>Loading station details...</p>}>
      <StationDetailsContent />
    </Suspense>
  );
}

function StationDetailsContent() {
  const { id } = useParams();

  const [station, setStation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStation() {
      setLoading(true);
      setError("");
      setStation(null);

      try {
        const { data: { user }, error: authError } =
          await supabase.auth.getUser();

        if (authError || !user) {
          setError("Please login first.");
          return;
        }

        const { data, error: fetchError } = await supabase
          .from("charging_stations")
          .select("*, chargers(*)")
          .eq("id", id)
          .maybeSingle();

        if (fetchError) {
          if (fetchError.code === "22P02") {
            setError("Station not found.");
          } else {
            setError("Unable to load station details.");
          }
        } else if (!data) {
          setError("Station not found.");
        } else {
          setStation(data);
        }
      } catch {
        setError("Unable to load station details.");
      } finally {
        setLoading(false);
      }
    }

    if (id) loadStation();
  }, [id]);

  const chargers = station?.chargers || [];
  const availableCount = chargers.filter((c) => c.status === "available").length;

  const statusStyle = {
    available: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    occupied: "bg-amber-50 text-amber-700 ring-amber-200",
    out_of_service: "bg-red-50 text-red-700 ring-red-200",
  };

  const statusLabel = {
    available: "Available",
    occupied: "Occupied",
    out_of_service: "Out of service",
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 text-gray-900">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/driver/search"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800"
        >
          ← Back to search
        </Link>

        {loading && <p className="text-gray-500">Loading station details...</p>}

        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-red-700">{error}</div>
        )}

        {!loading && station && (
          <>
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
                Charging station
              </p>
              <h1 className="mt-2 text-3xl font-bold">{station.name}</h1>
              <p className="mt-1 text-gray-500">
                {station.address ? `${station.address}, ` : ""}
                {station.city}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-500">Price</p>
                  <p className="mt-1 text-xl font-semibold">
                    {station.price_per_kwh}{" "}
                    <span className="text-sm font-normal text-gray-500">SAR/kWh</span>
                  </p>
                </div>
                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-500">Opening hours</p>
                  <p className="mt-1 text-xl font-semibold">{station.opening_hours}</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-emerald-700">Available now</p>
                  <p className="mt-1 text-xl font-semibold text-emerald-700">
                    {availableCount}{" "}
                    <span className="text-sm font-normal">of {chargers.length} chargers</span>
                  </p>
                </div>
              </div>
            </section>

            <h2 className="mb-3 mt-8 text-lg font-semibold">Chargers</h2>

            {chargers.length === 0 && (
              <p className="text-gray-500">No chargers found.</p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {chargers.map((charger) => (
                <div
                  key={charger.id}
                  className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{charger.label}</p>
                      <p className="mt-1 text-sm text-gray-500">
                        {charger.connector_type}
                        {charger.power_kw ? ` · ${charger.power_kw} kW` : ""}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
                        statusStyle[charger.status] || "bg-gray-50 text-gray-600 ring-gray-200"
                      }`}
                    >
                      {statusLabel[charger.status] || charger.status}
                    </span>
                  </div>

                  {charger.status === "available" && (
                    <Link
                      href={`/driver/reserve?stationId=${station.id}&chargerId=${charger.id}`}
                      className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Book now
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
