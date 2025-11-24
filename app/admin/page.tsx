"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";

interface Usuario {
  id: string;
  email: string;
  nombre_usuario: string;
  nombre_completo: string;
  es_admin: boolean;
  activo: boolean;
  fecha_creacion: string;
}

interface Video {
  id: string;
  titulo: string;
  usuario_id: string;
  vistas: number;
  activo: boolean;
  fecha_creacion: string;
  usuarios?: {
    nombre_usuario: string;
  };
}

interface Comentario {
  id: string;
  contenido: string;
  video_id: string;
  usuario_id: string;
  activo: boolean;
  fecha_creacion: string;
  usuarios?: {
    nombre_usuario: string;
  };
  videos?: {
    titulo: string;
  };
}

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [tab, setTab] = useState<"usuarios" | "videos" | "comentarios">("usuarios");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || !user.es_admin)) {
      router.push("/");
      return;
    }

    if (user?.es_admin) {
      fetchUsuarios();
      fetchVideos();
      fetchComentarios();
    }
  }, [user, authLoading]);

  const fetchComentarios = async () => {
    try {
      const { data, error } = await supabase
        .from("comentarios")
        .select(
          `
          *,
          usuarios (nombre_usuario),
          videos (titulo)
        `
        )
        .order("fecha_creacion", { ascending: false });

      if (error) throw error;
      setComentarios(data || []);
    } catch (error) {
      console.error("Error fetching comentarios:", error);
    }
  };

  const fetchUsuarios = async () => {
    try {
      const { data, error } = await supabase
        .from("usuarios")
        .select("*")
        .order("fecha_creacion", { ascending: false });

      if (error) throw error;
      setUsuarios(data || []);
    } catch (error) {
      console.error("Error fetching usuarios:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from("videos")
        .select(
          `
          *,
          usuarios (nombre_usuario)
        `
        )
        .order("fecha_creacion", { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error("Error fetching videos:", error);
    }
  };

  const handleToggleAdmin = async (userId: string, isAdmin: boolean) => {
    try {
      const response = await fetch(`/api/admin/usuarios/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ es_admin: !isAdmin }),
      });

      if (!response.ok) throw new Error("Error updating admin");
      fetchUsuarios();
    } catch (error) {
      console.error("Error updating admin status:", error);
      alert("Error al actualizar permisos");
    }
  };

  const handleDeactivateUser = async (userId: string) => {
    if (!confirm("¿Deactivar este usuario?")) return;

    try {
      const response = await fetch(`/api/admin/usuarios/${userId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Error deactivating user");
      fetchUsuarios();
    } catch (error) {
      console.error("Error deactivating user:", error);
      alert("Error al deactivar usuario");
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm("¿Eliminar este video?")) return;

    try {
      const response = await fetch(`/api/admin/videos/${videoId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Error deleting video");
      fetchVideos();
    } catch (error) {
      console.error("Error deleting video:", error);
      alert("Error al eliminar video");
    }
  };

  const handleDeleteComentario = async (comentarioId: string) => {
    if (!confirm("¿Eliminar este comentario?")) return;

    try {
      const response = await fetch(`/api/admin/comentarios/${comentarioId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Error deleting comment");
      fetchComentarios();
    } catch (error) {
      console.error("Error deleting comment:", error);
      alert("Error al eliminar comentario");
    }
  };

  if (loading || authLoading) {
    return (
      <div className="bg-black min-h-screen text-white">
        <Navbar />
        <div className="pt-20 text-center">Cargando panel admin...</div>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen text-white">
      <Navbar />
      <main className="pt-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Panel Administrativo</h1>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b border-gray-700">
            <button
              onClick={() => setTab("usuarios")}
              className={`px-4 py-2 font-semibold ${
                tab === "usuarios"
                  ? "border-b-2 border-red-600 text-red-600"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Usuarios ({usuarios.length})
            </button>
            <button
              onClick={() => setTab("videos")}
              className={`px-4 py-2 font-semibold ${
                tab === "videos"
                  ? "border-b-2 border-red-600 text-red-600"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Videos ({videos.length})
            </button>
            <button
              onClick={() => setTab("comentarios")}
              className={`px-4 py-2 font-semibold ${
                tab === "comentarios"
                  ? "border-b-2 border-red-600 text-red-600"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Comentarios ({comentarios.length})
            </button>
          </div>

          {/* Usuarios Tab */}
          {tab === "usuarios" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-4 py-3">Usuario</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Admin</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u.id} className="border-b border-gray-700 hover:bg-gray-900">
                      <td className="px-4 py-3 font-semibold">{u.nombre_usuario}</td>
                      <td className="px-4 py-3 text-gray-400">{u.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            u.es_admin
                              ? "bg-red-900 text-red-200"
                              : "bg-gray-700 text-gray-300"
                          }`}
                        >
                          {u.es_admin ? "Sí" : "No"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            u.activo
                              ? "bg-green-900 text-green-200"
                              : "bg-gray-700 text-gray-300"
                          }`}
                        >
                          {u.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        <button
                          onClick={() => handleToggleAdmin(u.id, u.es_admin)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs"
                        >
                          {u.es_admin ? "Quitar Admin" : "Hacer Admin"}
                        </button>
                        {u.activo && (
                          <button
                            onClick={() => handleDeactivateUser(u.id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs"
                          >
                            Deactivar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Videos Tab */}
          {tab === "videos" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-4 py-3">Título</th>
                    <th className="px-4 py-3">Usuario</th>
                    <th className="px-4 py-3">Vistas</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {videos.map((v) => (
                    <tr key={v.id} className="border-b border-gray-700 hover:bg-gray-900">
                      <td className="px-4 py-3 font-semibold truncate">
                        {v.titulo}
                      </td>
                      <td className="px-4 py-3 text-gray-400">
                        {v.usuarios?.nombre_usuario}
                      </td>
                      <td className="px-4 py-3">{v.vistas.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            v.activo
                              ? "bg-green-900 text-green-200"
                              : "bg-gray-700 text-gray-300"
                          }`}
                        >
                          {v.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        <a
                          href={`/watch/${v.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs"
                        >
                          Ver
                        </a>
                        {v.activo && (
                          <button
                            onClick={() => handleDeleteVideo(v.id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs"
                          >
                            Eliminar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Comentarios Tab */}
          {tab === "comentarios" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-4 py-3">Contenido</th>
                    <th className="px-4 py-3">Video</th>
                    <th className="px-4 py-3">Usuario</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {comentarios.map((c) => (
                    <tr key={c.id} className="border-b border-gray-700 hover:bg-gray-900">
                      <td className="px-4 py-3 truncate max-w-xs">
                        {c.contenido}
                      </td>
                      <td className="px-4 py-3 truncate">
                        {c.videos?.titulo}
                      </td>
                      <td className="px-4 py-3 text-gray-400">
                        {c.usuarios?.nombre_usuario}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            c.activo
                              ? "bg-green-900 text-green-200"
                              : "bg-gray-700 text-gray-300"
                          }`}
                        >
                          {c.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        {c.activo && (
                          <button
                            onClick={() => handleDeleteComentario(c.id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs"
                          >
                            Eliminar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
