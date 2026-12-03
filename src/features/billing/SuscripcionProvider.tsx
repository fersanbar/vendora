
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/features/auth/useAuth";
import type { Suscripcion } from "@/lib/suscripcion";
import { leerSuscripcion } from "./billing.service";
import { SuscripcionContext } from "./useSuscripcion";

interface Estado {
  cargando: boolean;
  conocida: boolean;
  suscripcion: Suscripcion | null;
}

const claveCache = (userId: string) =>
  `vendora-suscripcion-${userId}`;

const suscripcionCortesia: Suscripcion = {
  estado: "cortesia",
  proximo_cobro: null,
  acceso_hasta: null,
  cobros_realizados: 0,
};

// Lo último que se supo, para abrir la app sin internet
function desdeCache(userId: string | undefined): Estado {
  if (!userId) {
    return {
      cargando: false,
      conocida: false,
      suscripcion: null,
    };
  }

  try {
    const crudo = localStorage.getItem(claveCache(userId));

    if (crudo !== null) {
      return {
        cargando: false,
        conocida: true,
        suscripcion: JSON.parse(crudo) as Suscripcion | null,
      };
    }
  } catch {
    // Sin acceso a localStorage
  }

  return {
    cargando: true,
    conocida: false,
    suscripcion: null,
  };
}

export function SuscripcionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user, isOwner } = useAuth();
  const userId = user?.id;

  const [estado, setEstado] = useState<Estado>(() =>
    isOwner
      ? {
          cargando: false,
          conocida: true,
          suscripcion: suscripcionCortesia,
        }
      : desdeCache(userId),
  );

  const refrescar = useCallback(async () => {
    if (isOwner) {
      setEstado({
        cargando: false,
        conocida: true,
        suscripcion: suscripcionCortesia,
      });
      return;
    }

    if (!userId) return;

    try {
      const s = await leerSuscripcion(userId);

      try {
        localStorage.setItem(
          claveCache(userId),
          JSON.stringify(s),
        );
      } catch {
        // Sin caché
      }

      setEstado({
        cargando: false,
        conocida: true,
        suscripcion: s,
      });
    } catch {
      // Sin conexión: se conserva lo último que se sabía
      setEstado((prev) => ({
        ...prev,
        cargando: false,
      }));
    }
  }, [userId, isOwner]);

  useEffect(() => {
    void refrescar();

    const alVolver = () => {
      if (document.visibilityState === "visible") {
        void refrescar();
      }
    };

    document.addEventListener(
      "visibilitychange",
      alVolver,
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        alVolver,
      );
    };
  }, [refrescar]);

  const valor = useMemo(
    () => ({
      ...estado,
      refrescar,
    }),
    [estado, refrescar],
  );

  return (
    <SuscripcionContext.Provider value={valor}>
      {children}
    </SuscripcionContext.Provider>
  );
}
