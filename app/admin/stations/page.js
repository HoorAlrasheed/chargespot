
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function StationsPage() {
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    city: "",
    address: "",
    price_per_kwh: "",
    opening_hours: "24/7",
  });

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
  async function handleDelete(station) {
    if (!window.confirm(`Delete "${station.name}"?`)) return;

    const { error } = await supabase
      .from("charging_stations")
      .delete()
      .eq("id", station.id);

    if (error) {
      alert(error.message);
    } else {
      fetchStations();
    }
  }
    async function handleAdd(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.city.trim() || form.price_per_kwh === "") {
      alert("Name, city and price are required.");
      return;
    }

    const { error } = await supabase.from("charging_stations").insert({
      name: form.name.trim(),
      city: form.city.trim(),
      address: form.address.trim() || null,
      price_per_kwh: Number(form.price_per_kwh),
      opening_hours: form.opening_hours.trim() || null,
    });

    if (error) {
      alert(error.message);
      return;
    }

    setShowForm(false);
    setForm({
      name: "",
      city: "",
      address: "",
      price_per_kwh: "",
      opening_hours: "24/7",
    });
    fetchStations();
  }
  const filteredStations = stations.filter((station) =>
    `${station.name} ${station.city}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6 text-gray-900">
      <div className="mb-6 flex items-center justify-between">
  <h1 className="text-3xl font-bold text-gray-900">Manage Stations</h1>
  <button
    onClick={() => setShowForm(true)}
    className="rounded-lg bg-green-600 px-4 py-2 text-white"
  >
    + Add Station
  </button>
</div>

      <input
        type="text"
        placeholder="Search by station name or city..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-6 w-full rounded-lg border bg-white p-3 text-gray-900 placeholder-gray-400"
      />
{showForm && (
  <form
    onSubmit={handleAdd}
    className="mb-6 space-y-3 rounded-lg bg-white p-4 text-gray-900 shadow"
  >
    <h2 className="text-xl font-semibold">Add Station</h2>
    <input
      className="w-full rounded-lg border p-2"
      placeholder="Station name"
      value={form.name}
      onChange={(e) => setForm({ ...form, name: e.target.value })}
    />
    <input
      className="w-full rounded-lg border p-2"
      placeholder="City"
      value={form.city}
      onChange={(e) => setForm({ ...form, city: e.target.value })}
    />
    <input
      className="w-full rounded-lg border p-2"
      placeholder="Address"
      value={form.address}
      onChange={(e) => setForm({ ...form, address: e.target.value })}
    />
    <input
      className="w-full rounded-lg border p-2"
      type="number"
      step="0.01"
      placeholder="Price per kWh"
      value={form.price_per_kwh}
      onChange={(e) => setForm({ ...form, price_per_kwh: e.target.value })}
    />
    <input
      className="w-full rounded-lg border p-2"
      placeholder="Opening hours"
      value={form.opening_hours}
      onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
    />
    <div className="flex gap-2">
      <button type="submit" className="rounded-lg bg-green-600 px-4 py-2 text-white">
        Save
      </button>
      <button
        type="button"
        onClick={() => setShowForm(false)}
        className="rounded-lg border px-4 py-2"
      >
        Cancel
      </button>
    </div>
  </form>
)}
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
                <th className="p-3">Actions</th>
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
                  <td className="p-3">
  <button
    onClick={() => handleDelete(station)}
    className="rounded bg-red-600 px-3 py-1 text-white"
  >
    Delete
  </button>
</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
