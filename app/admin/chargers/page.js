
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ChargersPage() {
  const [chargers, setChargers] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    station_id: "",
    label: "",
    connector_type: "",
    power_kw: "",
    status: "available",
  });

  async function fetchChargers() {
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

    if (error) {
      alert(error.message);
      setChargers([]);
    } else {
      setChargers(data || []);
    }

    setLoading(false);
  }

  async function fetchStations() {
    const { data, error } = await supabase
      .from("charging_stations")
      .select("id, name")
      .order("name");

    if (error) {
      alert(error.message);
      return;
    }

    setStations(data || []);
  }

  useEffect(() => {
    fetchChargers();
    fetchStations();
  }, []);

  async function handleAddCharger(e) {
    e.preventDefault();

    if (
      !form.station_id ||
      !form.label.trim() ||
      !form.connector_type ||
      !form.power_kw
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    if (Number(form.power_kw) <= 0) {
      alert("Power must be greater than zero.");
      return;
    }

    setSaving(true);

    const { error } = await supabase.from("chargers").insert({
      station_id: form.station_id,
      label: form.label.trim(),
      connector_type: form.connector_type,
      power_kw: Number(form.power_kw),
      status: form.status,
    });

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Charger added successfully!");

    setForm({
      station_id: "",
      label: "",
      connector_type: "",
      power_kw: "",
      status: "available",
    });

    await fetchChargers();
  }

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
        <h1 className="text-3xl font-bold">Manage Chargers</h1>
        <p className="mt-2 text-gray-600">
          Add chargers and update their live status.
        </p>
      </div>

      <section className="mb-8 rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">Add Charger</h2>

        <form onSubmit={handleAddCharger} className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium">Station</label>
            <select
              value={form.station_id}
              onChange={(e) =>
                setForm({ ...form, station_id: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              required
            >
              <option value="">Select station</option>
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium">Charger Label</label>
            <input
              type="text"
              placeholder="Example: Charger 01"
              value={form.label}
              onChange={(e) =>
                setForm({ ...form, label: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Connector Type</label>
            <select
              value={form.connector_type}
              onChange={(e) =>
                setForm({ ...form, connector_type: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              required
            >
              <option value="">Select type</option>
              <option value="CCS">CCS</option>
              <option value="CHAdeMO">CHAdeMO</option>
              <option value="Type 2">Type 2</option>
              <option value="GB/T">GB/T</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium">Power (kW)</label>
            <input
              type="number"
              min="1"
              step="0.1"
              placeholder="Example: 50"
              value={form.power_kw}
              onChange={(e) =>
                setForm({ ...form, power_kw: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
              className="w-full rounded-lg border p-3"
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="out_of_service">Out of Service</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Adding..." : "Add Charger"}
            </button>
          </div>
        </form>
      </section>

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

