import { supabaseServer } from "@/lib/supabaseServer";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const usuario_id = formData.get("usuario_id") as string;
    const titulo = formData.get("titulo") as string;
    const descripcion = formData.get("descripcion") as string;
    const privacidad = formData.get("privacidad") as string;

    if (!file || !usuario_id || !titulo) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      );
    }

    // Sanitizar nombre del archivo
    const sanitizedFileName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .toLowerCase();
    const fileName = `${Date.now()}-${sanitizedFileName}`;

    // Convertir File a Buffer
    const buffer = await file.arrayBuffer();

    // Subir a Supabase Storage con permisos de admin
    const { data: uploadData, error: uploadError } = await supabaseServer.storage
      .from("videos")
      .upload(`${usuario_id}/${fileName}`, buffer, {
        contentType: file.type,
      });

    if (uploadError) {
      console.error("Storage error:", uploadError);
      return NextResponse.json(
        { error: "Error al subir archivo" },
        { status: 500 }
      );
    }

    // Obtener URL pública
    const { data: urlData } = supabaseServer.storage
      .from("videos")
      .getPublicUrl(`${usuario_id}/${fileName}`);

    // Crear registro en BD
    const { data: videoData, error: dbError } = await supabaseServer
      .from("videos")
      .insert({
        usuario_id,
        titulo,
        descripcion: descripcion || "",
        url_video: urlData.publicUrl,
        thumbnail: null,
        privacidad: privacidad || "publica",
        duracion: Math.floor(file.size / 1000000),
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
    console.error("Error uploading video:", error);
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}
