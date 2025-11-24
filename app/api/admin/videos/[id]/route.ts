import { supabaseServer } from "@/lib/supabaseServer";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "ID de video requerido" },
        { status: 400 }
      );
    }

    // Obtener el video para eliminar de storage
    const { data: video, error: fetchError } = await supabaseServer
      .from("videos")
      .select("url_video, usuario_id")
      .eq("id", id)
      .single();

    if (fetchError || !video) {
      return NextResponse.json(
        { error: "Video no encontrado" },
        { status: 404 }
      );
    }

    // Soft delete: marcar como inactivo
    const { error: deleteError } = await supabaseServer
      .from("videos")
      .update({ activo: false })
      .eq("id", id);

    if (deleteError) {
      console.error("Error deactivating video:", deleteError);
      return NextResponse.json(
        { error: "Error al eliminar video" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Video eliminado correctamente" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in DELETE video:", error);
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}
