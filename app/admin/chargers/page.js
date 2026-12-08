
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ChargersPage() {
  const [chargers, setChargers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

 
async function fetchChargers() {
  const { data: { user } } = await supabase.auth.getUser();
console.log("Current user:", user);
  setLoading(true);

  const { data, error } = await supabase
    .from("chargers")
    .select(`
      id,
      station_id,
      label,
      connector_type,
      power_kw,
      status,
      charging_stations (
        name,
        price_per_kwh
      )
    `);

  console.log("Chargers error:", error);
  console.log("Chargers data:", data);

  if (error) {
    alert(error.message);
    setChargers([]);
  } else {
    setChargers(data || []);
  }

  setLoading(false);
}


  useEffect(() => {
    fetchChargers();
  }, []);

  async function handleStatus(id, status) {
    const { error } = await supabase
      .from("chargers")
      .update({ status })
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    await fetchChargers();
  }

  const filteredChargers = chargers.filter((charger) =>
    `${charger.label || ""} ${charger.connector_type || ""} ${
      charger.charging_stations?.name || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6 text-gray-900">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">
          Manage Chargers
        </h1>

        <p className="mt-2 text-gray-600">
          View and manage charging stations.
        </p>
      </div>

      <input
        type="text"
        placeholder="Search chargers..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-6 w-full rounded-lg border bg-white p-3"
      />

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Station</th>
              <th className="p-3">Charger</th>
              <th className="p-3">Type</th>
              <th className="p-3">Power (kW)</th>
              <th className="p-3">Price</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="p-4 text-center">
                  Loading chargers...
                </td>
              </tr>
            ) : filteredChargers.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-4 text-center">
                  No chargers found.
                </td>
              </tr>
            ) : (
              filteredChargers.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="p-3">
                    {c.charging_stations?.name || "N/A"}
                  </td>

                  <td className="p-3">{c.label}</td>

                  <td className="p-3">{c.connector_type}</td>

                  <td className="p-3">{c.power_kw}</td>

                  <td className="p-3">
                    {c.charging_stations?.price_per_kwh ?? "N/A"}
                  </td>

                  <td className="p-3">{c.status}</td>

                  <td className="p-3">
                    <select
                      className="rounded border p-2"
                      value={c.status}
                      onChange={(e) =>
                        handleStatus(c.id, e.target.value)
                      }
                    >
                      <option value="available">Available</option>
                      <option value="occupied">Occupied</option>
                      <option value="out_of_service">
                        Out of Service
                      </option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
