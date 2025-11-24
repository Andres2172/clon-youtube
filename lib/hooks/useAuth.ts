import { useEffect, useState } from "react";

export interface User {
  id: string;
  email: string;
  nombre_usuario: string;
  nombre_completo: string;
  foto_perfil: string | null;
  descripcion: string;
  es_admin: boolean;
  activo: boolean;
  fecha_creacion: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Obtener usuario del localStorage al montar el componente
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing user from storage:", error);
      }
    }
    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("session");
    setUser(null);
  };

  return { user, loading, logout };
}
