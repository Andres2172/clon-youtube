"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";

export default function UploadPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    privacidad: "publica",
  });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  // Redirigir si no está logueado
  if (!authLoading && !user) {
    router.push("/login");
    return null;
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setVideoFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!videoFile) {
      setError("Selecciona un archivo de video");
      return;
    }

    if (!formData.titulo.trim()) {
      setError("El título es requerido");
      return;
    }

    if (!user) {
      setError("Debes estar logueado");
      return;
    }

    setLoading(true);

    try {
      // Crear FormData para enviar el archivo al servidor
      const formDataToSend = new FormData();
      formDataToSend.append("file", videoFile);
      formDataToSend.append("usuario_id", user.id);
      formDataToSend.append("titulo", formData.titulo);
      formDataToSend.append("descripcion", formData.descripcion);
      formDataToSend.append("privacidad", formData.privacidad);

      // Enviar al endpoint server-side
      const response = await fetch("/api/videos/upload", {
        method: "POST",
        body: formDataToSend,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Error al subir video");
      }

      const videoData = await response.json();

      // Redirigir al video
      router.push(`/watch/${videoData.id}`);
    } catch (err) {
      console.error("Error uploading video:", err);
      setError("Error al subir el video. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-black min-h-screen text-white">
      <Navbar />
      <main className="pt-20 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Subir Video</h1>

          {error && (
            <div className="bg-red-900 border border-red-600 text-red-100 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Video File Upload */}
            <div className="bg-gray-800 rounded-lg p-6 border-2 border-dashed border-gray-600">
              <label className="block">
                <div className="flex flex-col items-center justify-center cursor-pointer">
                  <span className="text-4xl mb-2">🎬</span>
                  <span className="text-lg font-semibold">
                    {videoFile ? videoFile.name : "Selecciona un video"}
                  </span>
                  <span className="text-gray-400 text-sm mt-2">
                    Formatos soportados: MP4, WebM, Ogg
                  </span>
                </div>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  required
                  className="hidden"
                />
              </label>
            </div>

            {/* Título */}
            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Título
              </label>
              <input
                type="text"
                name="titulo"
                value={formData.titulo}
                onChange={handleInputChange}
                required
                maxLength={100}
                className="w-full px-4 py-2 bg-gray-800 text-white rounded border border-gray-600 focus:border-red-500 focus:outline-none"
                placeholder="Título del video"
              />
              <p className="text-gray-400 text-xs mt-1">
                {formData.titulo.length}/100
              </p>
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Descripción
              </label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleInputChange}
                rows={4}
                maxLength={500}
                className="w-full px-4 py-2 bg-gray-800 text-white rounded border border-gray-600 focus:border-red-500 focus:outline-none resize-none"
                placeholder="Describe tu video..."
              />
              <p className="text-gray-400 text-xs mt-1">
                {formData.descripcion.length}/500
              </p>
            </div>

            {/* Privacidad */}
            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Privacidad
              </label>
              <select
                name="privacidad"
                value={formData.privacidad}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-gray-800 text-white rounded border border-gray-600 focus:border-red-500 focus:outline-none"
              >
                <option value="publica">Pública</option>
                <option value="no_listada">No listada</option>
                <option value="privada">Privada</option>
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-bold py-3 px-4 rounded transition"
            >
              {loading ? `Subiendo... ${uploadProgress}%` : "Publicar Video"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
