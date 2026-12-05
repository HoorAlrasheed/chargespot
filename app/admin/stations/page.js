
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function StationsPage() {
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function fetchStations() {
    const { data, error } = await supabase
      .from("charging_stations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert(error.message);
    } else {
      setStations(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchStations();
  }, []);

  const filteredStations = stations.filter((station) =>
    `${station.name} ${station.city}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">
        Manage Stations
      </h1>

      <input
        type="text"
        placeholder="Search by station name or city..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-6 w-full rounded-lg border bg-white p-3"
      />

      {loading ? (
        <p>Loading stations...</p>
      ) : filteredStations.length === 0 ? (
        <p>No stations found.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Station Name</th>
                <th className="p-3">City</th>
                <th className="p-3">Address</th>
                <th className="p-3">Price / kWh</th>
                <th className="p-3">Opening Hours</th>
              </tr>
            </thead>

            <tbody>
              {filteredStations.map((station) => (
                <tr key={station.id} className="border-t">
                  <td className="p-3">{station.name}</td>
                  <td className="p-3">{station.city}</td>
                  <td className="p-3">{station.address || "-"}</td>
                  <td className="p-3">{station.price_per_kwh}</td>
                  <td className="p-3">{station.opening_hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

