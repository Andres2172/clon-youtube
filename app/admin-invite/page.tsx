"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";

export default function AdminInvitePage() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre_usuario: username.toLowerCase() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Error al promocionar usuario");
        return;
      }

      setMessage(`✅ ${username} ahora es administrador`);
      setUsername("");
    } catch (err) {
      setError("Error de conexión");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-black min-h-screen text-white">
      <Navbar />
      <main className="pt-20 px-4">
        <div className="max-w-md mx-auto bg-gray-800 rounded-lg p-8 mt-8">
          <h1 className="text-2xl font-bold mb-6">Hacer Admin</h1>

          {error && (
            <div className="bg-red-900 border border-red-600 text-red-100 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {message && (
            <div className="bg-green-900 border border-green-600 text-green-100 px-4 py-3 rounded mb-4">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Nombre de Usuario</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-red-500 focus:outline-none"
                placeholder="usuario"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded transition"
            >
              {loading ? "Procesando..." : "Promocionar a Admin"}
            </button>
          </form>

          <p className="text-gray-400 text-sm mt-6 text-center">
            ⚠️ Solo admins pueden acceder a esta página
          </p>
        </div>
      </main>
    </div>
  );
}
