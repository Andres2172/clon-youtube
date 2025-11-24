import { supabaseServer } from "@/lib/supabaseServer";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre_usuario } = body;

    if (!nombre_usuario) {
      return NextResponse.json(
        { error: "Nombre de usuario requerido" },
        { status: 400 }
      );
    }

    // Buscar el usuario
    const { data: user, error: fetchError } = await supabaseServer
      .from("usuarios")
      .select("id, es_admin")
      .eq("nombre_usuario", nombre_usuario.toLowerCase())
      .single();

    if (fetchError || !user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    if (user.es_admin) {
      return NextResponse.json(
        { error: "Este usuario ya es administrador" },
        { status: 400 }
      );
    }

    // Actualizar a admin
    const { data: updatedUser, error: updateError } = await supabaseServer
      .from("usuarios")
      .update({ es_admin: true })
      .eq("id", user.id)
      .select()
      .single();

    if (updateError) {
      console.error("Update error:", updateError);
      return NextResponse.json(
        { error: "Error al actualizar usuario" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Usuario promocionado a admin", user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in invite:", error);
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}
