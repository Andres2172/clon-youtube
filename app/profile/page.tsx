"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";

interface UserProfile {
  id: string;
  email: string;
  nombre_usuario: string;
  nombre_completo: string;
  foto_perfil: string | null;
  descripcion: string;
  fecha_creacion: string;
}

interface UserVideo {
  id: string;
  titulo: string;
  vistas: number;
  fecha_creacion: string;
  privacidad: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user: authUser, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [videos, setVideos] = useState<UserVideo[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nombre_completo: "",
    descripcion: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !authUser) {
      router.push("/login");
      return;
    }

    if (authUser) {
      fetchProfile();
      fetchVideos();
    }
  }, [authUser, authLoading]);

  const fetchProfile = async () => {
    if (!authUser) return;

    try {
      const { data, error } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (error) throw error;
      setProfile(data);
      setFormData({
        nombre_completo: data.nombre_completo,
        descripcion: data.descripcion,
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVideos = async () => {
    if (!authUser) return;

    try {
      const { data, error } = await supabase
        .from("videos")
        .select("id, titulo, vistas, fecha_creacion, privacidad")
        .eq("usuario_id", authUser.id)
        .order("fecha_creacion", { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error("Error fetching videos:", error);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async () => {
    if (!authUser) return;

    try {
      const { error } = await supabase
        .from("usuarios")
        .update({
          nombre_completo: formData.nombre_completo,
          descripcion: formData.descripcion,
        })
        .eq("id", authUser.id);

      if (error) throw error;

      setIsEditing(false);
      fetchProfile();
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este video?")) return;

    try {
      const { error } = await supabase
        .from("videos")
        .update({ activo: false })
        .eq("id", videoId);

      if (error) throw error;
      fetchVideos();
    } catch (error) {
      console.error("Error deleting video:", error);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="bg-black min-h-screen text-white">
        <Navbar />
        <div className="pt-20 text-center">Cargando perfil...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="bg-black min-h-screen text-white">
        <Navbar />
        <div className="pt-20 text-center">Perfil no encontrado</div>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen text-white">
      <Navbar />
      <main className="pt-20 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header del Perfil */}
          <div className="bg-gradient-to-r from-red-600 to-gray-900 rounded-lg p-8 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center">
                  <span className="text-5xl">
                    {profile.nombre_usuario[0].toUpperCase()}
                  </span>
                </div>
                <div>
                  <h1 className="text-4xl font-bold mb-2">
                    {profile.nombre_completo}
                  </h1>
                  <p className="text-gray-300">@{profile.nombre_usuario}</p>
                  <p className="text-gray-400 text-sm mt-2">
                    {videos.length} videos
                  </p>
                </div>
              </div>

              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-semibold"
                >
                  Editar Perfil
                </button>
              )}
            </div>
          </div>

          {/* Editar Perfil */}
          {isEditing && (
            <div className="bg-gray-800 rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold mb-4">Editar Perfil</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 mb-2">
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    name="nombre_completo"
                    value={formData.nombre_completo}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Descripción</label>
                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveProfile}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-semibold"
                  >
                    Guardar
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Descripción */}
          {profile.descripcion && (
            <div className="bg-gray-800 rounded-lg p-6 mb-8">
              <p className="text-gray-300">{profile.descripcion}</p>
            </div>
          )}

          {/* Mis Videos */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Mis Videos ({videos.length})</h2>

            {videos.length === 0 ? (
              <div className="bg-gray-800 rounded-lg p-12 text-center">
                <p className="text-gray-400 mb-4">Aún no has subido videos</p>
                <a
                  href="/upload"
                  className="inline-block bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-semibold"
                >
                  Subir tu primer video
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videos.map((video) => (
                  <div key={video.id} className="bg-gray-800 rounded-lg overflow-hidden">
                    <div className="aspect-video bg-gray-700 flex items-center justify-center">
                      <span className="text-4xl">🎥</span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold truncate mb-2">
                        {video.titulo}
                      </h3>
                      <div className="flex justify-between items-center text-sm text-gray-400 mb-3">
                        <span>{video.vistas.toLocaleString()} vistas</span>
                        <span className="text-xs bg-gray-700 px-2 py-1 rounded">
                          {video.privacidad}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={`/watch/${video.id}`}
                          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-center px-3 py-2 rounded text-sm"
                        >
                          Ver
                        </a>
                        <button
                          onClick={() => handleDeleteVideo(video.id)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
