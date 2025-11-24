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
        { error: "ID de comentario requerido" },
        { status: 400 }
      );
    }

    // Soft delete: marcar como inactivo
    const { error } = await supabaseServer
      .from("comentarios")
      .update({ activo: false })
      .eq("id", id);

    if (error) {
      console.error("Error deactivating comment:", error);
      return NextResponse.json(
        { error: "Error al eliminar comentario" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Comentario eliminado correctamente" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in DELETE comment:", error);
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}
