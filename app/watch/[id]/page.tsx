"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/hooks/useAuth";
import Navbar from "@/components/Navbar";

interface Video {
  id: string;
  titulo: string;
  descripcion: string;
  url_video: string;
  vistas: number;
  fecha_creacion: string;
  usuario_id: string;
  usuarios?: {
    id: string;
    nombre_usuario: string;
    nombre_completo: string;
    foto_perfil: string | null;
  };
}

interface Comentario {
  id: string;
  contenido: string;
  fecha_creacion: string;
  usuarios?: {
    nombre_usuario: string;
    nombre_completo: string;
    foto_perfil: string | null;
  };
}

export default function WatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user } = useAuth();
  const [videoId, setVideoId] = useState<string | null>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(({ id }) => {
      setVideoId(id);
    });
  }, [params]);

  useEffect(() => {
    if (videoId) {
      fetchVideo();
      fetchComentarios();
    }
  }, [videoId]);

  const fetchVideo = async () => {
    try {
      const { data, error } = await supabase
        .from("videos")
        .select(
          `
          *,
          usuarios (id, nombre_usuario, nombre_completo, foto_perfil)
        `
        )
        .eq("id", videoId)
        .eq("activo", true)
        .single();

      if (error) throw error;
      setVideo(data);

      // Incrementar vistas
      await supabase
        .from("videos")
        .update({ vistas: (data.vistas || 0) + 1 })
        .eq("id", videoId);
    } catch (error) {
      console.error("Error fetching video:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComentarios = async () => {
    try {
      const { data, error } = await supabase
        .from("comentarios")
        .select(
          `
          *,
          usuarios (nombre_usuario, nombre_completo, foto_perfil)
        `
        )
        .eq("video_id", videoId)
        .eq("activo", true)
        .order("fecha_creacion", { ascending: false });

      if (error) throw error;
      setComentarios(data || []);
    } catch (error) {
      console.error("Error fetching comentarios:", error);
    }
  };

  const handleComentarioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      alert("Debes iniciar sesión para comentar");
      return;
    }

    if (!nuevoComentario.trim()) return;

    try {
      const response = await fetch("/api/comentarios/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          video_id: videoId,
          usuario_id: user.id,
          contenido: nuevoComentario,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Error al crear comentario");
      }

      setNuevoComentario("");
      fetchComentarios();
    } catch (error) {
      console.error("Error posting comment:", error);
      alert("Error al publicar comentario");
    }
  };

  if (loading) {
    return (
      <div className="bg-black min-h-screen text-white">
        <Navbar />
        <div className="pt-20 text-center">Cargando video...</div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="bg-black min-h-screen text-white">
        <Navbar />
        <div className="pt-20 text-center">Video no encontrado</div>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen text-white">
      <Navbar />
      <main className="pt-20 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Reproductor */}
          <div className="bg-gray-900 rounded-lg overflow-hidden mb-6">
            <video
              src={video.url_video}
              controls
              className="w-full aspect-video bg-black"
              autoPlay
            />
          </div>

          {/* Información del video */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-4">{video.titulo}</h1>

            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-700">
              {/* Canal */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">
                    {video.usuarios?.nombre_usuario[0].toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-semibold">
                    {video.usuarios?.nombre_completo}
                  </p>
                  <p className="text-gray-400 text-sm">
                    @{video.usuarios?.nombre_usuario}
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="text-right">
                <p className="text-gray-400 text-sm">
                  {video.vistas.toLocaleString()} vistas
                </p>
                <p className="text-gray-500 text-xs">
                  {new Date(video.fecha_creacion).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Descripción */}
            <p className="text-gray-300 whitespace-pre-wrap">
              {video.descripcion}
            </p>
          </div>

          {/* Comentarios */}
          <div className="mt-8">
            <h2 className="text-xl font-bold mb-6">Comentarios</h2>

            {/* Formulario de comentario */}
            {user ? (
              <form onSubmit={handleComentarioSubmit} className="mb-6">
                <div className="flex gap-3">
                  <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold">
                      {user.nombre_usuario[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={nuevoComentario}
                      onChange={(e) => setNuevoComentario(e.target.value)}
                      placeholder="Agrega un comentario..."
                      className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gray-500 focus:outline-none resize-none"
                      rows={2}
                    />
                    <div className="flex justify-end gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => setNuevoComentario("")}
                        className="px-4 py-2 text-gray-300 hover:text-white"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold"
                      >
                        Comentar
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            ) : (
              <p className="text-gray-400 mb-6">
                Inicia sesión para comentar
              </p>
            )}

            {/* Lista de comentarios */}
            <div className="space-y-4">
              {comentarios.map((com) => (
                <div key={com.id} className="flex gap-3">
                  <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-sm">
                      {com.usuarios?.nombre_usuario[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">
                      {com.usuarios?.nombre_completo}
                    </p>
                    <p className="text-gray-400 text-xs mb-1">
                      @{com.usuarios?.nombre_usuario}
                    </p>
                    <p className="text-gray-300">{com.contenido}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
