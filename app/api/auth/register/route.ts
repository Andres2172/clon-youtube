import { supabase } from "@/lib/supabaseClient";
import { supabaseServer } from "@/lib/supabaseServer";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, nombreUsuario, nombreCompleto, esAdmin } = body;

    // Validaciones
    if (!email || !password || !nombreUsuario) {
      return NextResponse.json(
        { error: "Email, contraseña y nombre de usuario son requeridos" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres" },
        { status: 400 }
      );
    }

    // Verificar que el nombre de usuario sea único (con permisos de admin)
    const { data: existingUser, error: checkError } = await supabaseServer
      .from("usuarios")
      .select("id")
      .eq("nombre_usuario", nombreUsuario.toLowerCase())
      .maybeSingle();

    if (checkError && checkError.code !== "PGRST116") {
      console.error("Check error:", checkError);
      return NextResponse.json(
        { error: "Error al verificar usuario" },
        { status: 500 }
      );
    }

    if (existingUser) {
      return NextResponse.json(
        { error: "El nombre de usuario ya existe" },
        { status: 400 }
      );
    }

    // Registrar en Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      console.error("Auth error:", authError);
      return NextResponse.json(
        { error: authError.message || "Error en el registro" },
        { status: 400 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: "No se creó el usuario" },
        { status: 400 }
      );
    }

    // Crear perfil de usuario CON PERMISOS DE ADMIN
    // El primer usuario es admin automáticamente, o si lo indica el usuario
    const { count } = await supabaseServer
      .from("usuarios")
      .select("id", { count: "exact" });

    const isFirstUser = count === 0;
    const isAdmin = esAdmin || isFirstUser;

    const { data: userData, error: userError } = await supabaseServer
      .from("usuarios")
      .insert({
        id: authData.user.id,
        email,
        password_hash: "managed_by_auth",
        nombre_usuario: nombreUsuario.toLowerCase(),
        nombre_completo: nombreCompleto || nombreUsuario,
        foto_perfil: null,
        descripcion: "",
        es_admin: isAdmin,
        activo: true,
      })
      .select()
      .single();

    if (userError) {
      console.error("User creation error:", userError);
      return NextResponse.json(
        { error: "Error al crear el perfil" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Usuario registrado exitosamente",
        user: userData,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Error del servidor", details: String(error) },
      { status: 500 }
    );
  }
}
