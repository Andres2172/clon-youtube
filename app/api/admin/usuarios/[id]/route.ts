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
        { error: "ID de usuario requerido" },
        { status: 400 }
      );
    }

    // Deactivar usuario (soft delete)
    const { error } = await supabaseServer
      .from("usuarios")
      .update({ activo: false })
      .eq("id", id);

    if (error) {
      console.error("Error deactivating user:", error);
      return NextResponse.json(
        { error: "Error al deactivar usuario" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Usuario deactivado correctamente" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in DELETE user:", error);
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { es_admin } = body;

    if (!id) {
      return NextResponse.json(
        { error: "ID de usuario requerido" },
        { status: 400 }
      );
    }

    // Actualizar permisos de admin
    const { data, error } = await supabaseServer
      .from("usuarios")
      .update({ es_admin })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating user:", error);
      return NextResponse.json(
        { error: "Error al actualizar usuario" },
        { status: 500 }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Error in PATCH user:", error);
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}
