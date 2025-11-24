"use client";

import { useAuth } from "@/lib/hooks/useAuth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    router.push("/login");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log("Buscar:", searchQuery);
    }
  };

  // Cerrar menú cuando se hace click fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isMenuOpen]);

  return (
    <nav className="fixed top-0 w-full bg-gray-950 border-b border-gray-800 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">▶</span>
          </div>
          <span className="text-white font-bold text-2xl hidden sm:inline bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent">
            TubeClone
          </span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:flex">
          <div className="flex w-full">
            <input
              type="text"
              placeholder="Buscar videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-gray-800 text-white px-4 py-2 rounded-l-full border border-gray-700 focus:border-red-600 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-r-full font-semibold transition"
            >
              🔍
            </button>
          </div>
        </form>

        {/* Right Menu */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/upload"
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-full font-semibold transition hidden sm:block"
              >
                + Subir
              </Link>
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center cursor-pointer hover:shadow-lg transition"
                >
                  <span className="text-white text-sm font-bold">
                    {user.nombre_usuario[0].toUpperCase()}
                  </span>
                </button>
                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-gray-900 rounded-lg shadow-2xl border border-gray-800">
                    <div className="p-4 border-b border-gray-700">
                      <p className="text-white font-semibold">
                        {user.nombre_completo}
                      </p>
                      <p className="text-gray-400 text-sm">@{user.nombre_usuario}</p>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setIsMenuOpen(false)}
                      className="block px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition"
                    >
                      👤 Mi Perfil
                    </Link>
                    <Link
                      href="/upload"
                      onClick={() => setIsMenuOpen(false)}
                      className="block px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition sm:hidden"
                    >
                      🎬 Subir Video
                    </Link>
                    {user.es_admin && (
                      <Link
                        href="/admin"
                        onClick={() => setIsMenuOpen(false)}
                        className="block px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition border-t border-gray-700"
                      >
                        ⚙️ Panel Admin
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition border-t border-gray-700"
                    >
                      🚪 Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-blue-400 hover:text-blue-300 font-semibold hidden sm:block"
              >
                Iniciar Sesión
              </Link>
              <Link
                href="/register"
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full font-semibold transition"
              >
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
