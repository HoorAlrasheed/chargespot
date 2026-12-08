
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function fetchUsers() {
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, phone, role, is_suspended, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Users error:", error);
      alert(error.message);
      setUsers([]);
    } else {
      setUsers(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  async function handleSuspend(user) {
    const newStatus = !user.is_suspended;

    const { error } = await supabase
      .from("profiles")
      .update({ is_suspended: newStatus })
      .eq("id", user.id);

    if (error) {
      alert(error.message);
      return;
    }

    await fetchUsers();
  }

  const filteredUsers = users.filter((user) =>
    `${user.full_name} ${user.email} ${user.phone} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6 text-gray-900">
      <h1 className="mb-2 text-3xl font-bold">Manage Users</h1>
      <p className="mb-6 text-gray-600">
        View and manage ChargeSpot accounts.
      </p>

      <input
        type="text"
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-6 w-full rounded-lg border bg-white p-3"
      />

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="p-4 text-center">
                  Loading users...
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-4 text-center">
                  No users found.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className="border-t">
                  <td className="p-3">{user.full_name}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">{user.phone || "N/A"}</td>
                  <td className="p-3 capitalize">{user.role}</td>
                  <td className="p-3">
                    {user.is_suspended ? "Suspended" : "Active"}
                  </td>
                  <td className="p-3">
                    {user.role === "admin" ? (
                      <span className="text-sm text-gray-400">—</span>
                    ) : (
                    <button
                      onClick={() => handleSuspend(user)}
                      className={`rounded px-3 py-2 text-white ${
                        user.is_suspended
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-red-600 hover:bg-red-700"
                      }`}
                    >
                      {user.is_suspended ? "Reactivate" : "Suspend"}
                    </button>
                    )}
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

