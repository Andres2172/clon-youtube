import { supabase } from "@/lib/supabaseClient";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email y contraseña son requeridos" },
        { status: 400 }
      );
    }

    // Intentar iniciar sesión
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Auth error:", error);
      return NextResponse.json(
        { error: "Email o contraseña incorrectos" },
        { status: 401 }
      );
    }

    if (!data.user) {
      return NextResponse.json(
        { error: "No se pudo iniciar sesión" },
        { status: 401 }
      );
    }

    // Obtener datos del usuario de la tabla 'usuarios'
    const { data: userData, error: userError } = await supabase
      .from("usuarios")
      .select("*")
      .eq("id", data.user.id)
      .maybeSingle();

    if (userError) {
      console.error("User fetch error:", userError);
      return NextResponse.json(
        { error: "Error al obtener datos del usuario" },
        { status: 500 }
      );
    }

    if (!userData) {
      // Si no existe el perfil, crearlo
      const { data: newUser, error: createError } = await supabase
        .from("usuarios")
        .insert({
          id: data.user.id,
          email: data.user.email || "",
          password_hash: "managed_by_auth",
          nombre_usuario: email.split("@")[0],
          nombre_completo: "",
          foto_perfil: null,
          descripcion: "",
          es_admin: false,
          activo: true,
        })
        .select()
        .single();

      if (createError) {
        console.error("Profile creation error:", createError);
        return NextResponse.json(
          { error: "Error al crear perfil" },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          message: "Login exitoso",
          user: newUser,
          session: data.session,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        message: "Login exitoso",
        user: userData,
        session: data.session,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Error del servidor", details: String(error) },
      { status: 500 }
    );
  }
}
