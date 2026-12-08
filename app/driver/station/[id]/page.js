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

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900 p-6">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-3xl font-bold text-green-700 mb-6">
          ChargeSpot
        </h1>

        <Link
          href="/driver/search"
          className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg mb-6"
        >
          Back to Search
        </Link>

        {loading && <p>Loading station details...</p>}

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {!loading && station && (
          <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-2xl font-bold text-green-700 mb-4">
              {station.name}
            </h2>

            <p>City: {station.city}</p>
            <p>Address: {station.address}</p>

            <p className="mt-3">
              Price: {station.price_per_kwh} SAR/kWh
            </p>

            <p>Opening Hours: {station.opening_hours}</p>

            <p className="mt-3 font-semibold">
              Available Chargers:{" "}
              {(station.chargers || []).filter(
                (charger) => charger.status === "available"
              ).length}
            </p>

            <h3 className="text-xl font-bold mt-6 mb-3">
              Chargers
            </h3>

            {(station.chargers || []).length === 0 && (
              <p>No chargers found.</p>
            )}

            {(station.chargers || []).map((charger) => (
              <div
                key={charger.id}
                className="border border-gray-300 rounded-lg p-4 mb-3"
              >
                <p className="font-bold">{charger.label}</p>
                <p>Connector Type: {charger.connector_type}</p>
                <p>Status: {charger.status}</p>
              </div>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}