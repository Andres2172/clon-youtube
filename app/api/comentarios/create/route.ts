import { supabaseServer } from "@/lib/supabaseServer";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { video_id, usuario_id, contenido } = body;

    if (!video_id || !usuario_id || !contenido) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      );
    }

    // Crear comentario con permisos de admin
    const { data: comentarioData, error: dbError } = await supabaseServer
      .from("comentarios")
      .insert({
        video_id,
        usuario_id,
        contenido,
        activo: true,
      })
      .select()
      .single();

    if (dbError) {
      console.error("Comment creation error:", dbError);
      return NextResponse.json(
        { error: "Error al crear comentario" },
        { status: 500 }
      );
    }

    return NextResponse.json(comentarioData, { status: 201 });
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}
