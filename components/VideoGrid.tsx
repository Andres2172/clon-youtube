"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

interface Video {
  id: string;
  titulo: string;
  descripcion: string;
  url_video: string;
  thumbnail: string | null;
  vistas: number;
  fecha_creacion: string;
  usuario_id: string;
  usuarios?: {
    nombre_usuario: string;
    nombre_completo: string;
  };
}

export default function VideoGrid() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from("videos")
        .select(
          `
          *,
          usuarios (nombre_usuario, nombre_completo)
        `
        )
        .eq("privacidad", "publica")
        .eq("activo", true)
        .order("fecha_creacion", { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error("Error fetching videos:", error);
    } finally {
      setLoading(false);
    }
  };

  const timeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

    const intervals: { [key: string]: number } = {
      año: 31536000,
      mes: 2592000,
      semana: 604800,
      día: 86400,
      hora: 3600,
      minuto: 60,
    };

    for (const [name, secondsInInterval] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInInterval);
      if (interval >= 1) {
        return `hace ${interval} ${name}${interval > 1 ? "s" : ""}`;
      }
    }
    return "hace poco";
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Cargando videos...</div>;
  }

  if (videos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="mb-4">No hay videos disponibles</p>
        <Link
          href="/upload"
          className="inline-block bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-semibold"
        >
          Sé el primero en subir un video
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {videos.map((video) => (
        <Link href={`/watch/${video.id}`} key={video.id}>
          <div className="group cursor-pointer">
            {/* Thumbnail */}
            <div className="relative w-full aspect-video bg-gray-800 rounded-xl overflow-hidden mb-3 shadow-md hover:shadow-2xl transition">
              {video.thumbnail ? (
                <img
                  src={video.thumbnail}
                  alt={video.titulo}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-200"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-600/30 to-gray-900">
                  <span className="text-5xl">🎥</span>
                </div>
              )}
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition"></div>
              {/* Duration */}
              <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded font-semibold">
                {Math.floor(Math.random() * 15) + 1}:23
              </div>
            </div>

            {/* Video Info */}
            <div className="flex gap-2">
              {/* Channel Avatar */}
              <div className="w-9 h-9 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex-shrink-0 flex items-center justify-center shadow">
                <span className="text-white text-xs font-bold">
                  {video.usuarios?.nombre_usuario[0].toUpperCase()}
                </span>
              </div>

              {/* Text Content */}
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold truncate group-hover:text-gray-300 text-sm">
                  {video.titulo}
                </h3>
                <p className="text-gray-400 text-xs truncate">
                  {video.usuarios?.nombre_usuario}
                </p>
                <p className="text-gray-500 text-xs">
                  {video.vistas.toLocaleString()} vistas · {timeAgo(video.fecha_creacion)}
                </p>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
