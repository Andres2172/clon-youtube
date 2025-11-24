import { supabaseServer } from "@/lib/supabaseServer";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { usuario_id, titulo, descripcion, url_video, privacidad, duracion } =
      body;

    if (!usuario_id || !titulo || !url_video) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      );
    }

    // Crear video con permisos de admin
    const { data: videoData, error: dbError } = await supabaseServer
      .from("videos")
      .insert({
        usuario_id,
        titulo,
        descripcion: descripcion || "",
        url_video,
        thumbnail: null,
        privacidad: privacidad || "publica",
        duracion: duracion || 0,
        vistas: 0,
        activo: true,
      })
      .select()
      .single();

    if (dbError) {
      console.error("Video creation error:", dbError);
      return NextResponse.json(
        { error: "Error al crear video" },
        { status: 500 }
      );
    }

    return NextResponse.json(videoData, { status: 201 });
  } catch (error) {
    console.error("Error creating video:", error);
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}
