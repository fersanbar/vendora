import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { tieneAcceso } from "@/lib/suscripcion";
import { useSuscripcion } from "./useSuscripcion";

import { useAuth } from '../auth/useAuth'
// Sin suscripción, lo único disponible es la pantalla de Suscripción
export function PuertaSuscripcion() {
  const { cargando, conocida, suscripcion } = useSuscripcion();
  const { isOwner } = useAuth();
  const { pathname } = useLocation();

  if (cargando) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#171923]">
        <Loader2 className="size-7 animate-spin text-violet-400" />
      </div>
    );
  }

  if (isOwner) return <Outlet />

  const bloqueado = conocida && !tieneAcceso(suscripcion);

  if (bloqueado && !pathname.startsWith("/suscripcion")) {
    return <Navigate to="/suscripcion" replace />;
  }

  return <Outlet />;
}
