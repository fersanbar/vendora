
import { createClient } from "npm:@supabase/supabase-js@2";

import {
  adminClient,
  DIAS_PRUEBA,
  guardarSuscripcion,
  mp,
  PRECIO_MXN,
  type Preapproval,
} from "../_shared/mp.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function respuesta(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: {
      ...cors,
      "Content-Type": "application/json",
    },
  });
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }

  if (req.method !== "POST") {
    return respuesta({ error: "Método no permitido." }, 405);
  }

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    const sitio = Deno.env.get("SITE_URL");

    if (!url || !anon || !sitio) {
      throw new Error("Faltan variables de entorno");
    }

    // Validar la sesión del usuario con Supabase Auth
    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return respuesta({ error: "No autorizado." }, 401);
    }

    const token = authorization.slice("Bearer ".length).trim();

    if (!token) {
      return respuesta({ error: "No autorizado." }, 401);
    }

    const supabase = createClient(url, anon, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: auth, error: errorAuth } =
      await supabase.auth.getUser(token);

    const user = auth.user;

    if (errorAuth || !user) {
      return respuesta({ error: "No autorizado." }, 401);
    }

    // Leer la acción solicitada
    const cuerpo = await req.json().catch(() => null);

    if (!cuerpo || typeof cuerpo !== "object") {
      return respuesta({ error: "Solicitud inválida." }, 400);
    }

    const { accion, correo } = cuerpo as {
      accion?: string;
      correo?: string;
    };

    // El rol owner se obtiene de app_metadata,
    // que no puede ser modificado por el usuario desde el cliente.
    const esPropietario = user.app_metadata?.role === "owner";

    // El propietario tiene acceso de cortesía.
    // No necesita crear, sincronizar ni cancelar una suscripción real.
    if (esPropietario) {
      if (accion === "sincronizar") {
        return respuesta({ estado: "cortesia" });
      }

      if (accion === "crear" || accion === "cancelar") {
        return respuesta(
          {
            error:
              "La cuenta propietaria no necesita una suscripción.",
          },
          403,
        );
      }
    }

    const admin = adminClient();

    // Consultar la suscripción del usuario
    const { data: fila, error: errorFila } = await admin
      .from("subscriptions")
      .select("estado, mp_preapproval_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (errorFila) {
      throw new Error(errorFila.message);
    }

    // Crear suscripción
    if (accion === "crear") {
      if (
        fila &&
        (fila.estado === "activa" || fila.estado === "cortesia")
      ) {
        return respuesta(
          { error: "Ya tienes una suscripción activa." },
          409,
        );
      }

      const pagador = (correo ?? user.email ?? "").trim();

      if (!CORREO.test(pagador) || pagador.length > 254) {
        return respuesta(
          { error: "Escribe un correo válido." },
          400,
        );
      }

      // La prueba gratis es solo para quien nunca
      // autorizó una suscripción o sigue pendiente.
      const conPrueba = !fila || fila.estado === "pendiente";

      const p = await mp<Preapproval>("/preapproval", {
        method: "POST",
        body: JSON.stringify({
          reason: "VENDORA — plan mensual",
          external_reference: user.id,
          payer_email: pagador,
          back_url: `${sitio}/suscripcion/resultado`,
          status: "pending",
          auto_recurring: {
            frequency: 1,
            frequency_type: "months",
            transaction_amount: PRECIO_MXN,
            currency_id: "MXN",
            ...(conPrueba
              ? {
                  free_trial: {
                    frequency: DIAS_PRUEBA,
                    frequency_type: "days",
                  },
                }
              : {}),
          },
        }),
      });

      if (!p.init_point) {
        throw new Error(
          "Mercado Pago no devolvió el enlace de pago",
        );
      }

      const { error } = await admin
        .from("subscriptions")
        .upsert(
          {
            user_id: user.id,
            estado: "pendiente",
            mp_preapproval_id: p.id,
          },
          { onConflict: "user_id" },
        );

      if (error) {
        throw new Error(error.message);
      }

      return respuesta({ url: p.init_point });
    }

    // Sincronizar suscripción
    if (accion === "sincronizar") {
      if (!fila?.mp_preapproval_id) {
        return respuesta({
          estado: fila?.estado ?? null,
        });
      }

      if (fila.estado === "cortesia") {
        return respuesta({ estado: "cortesia" });
      }

      const p = await mp<Preapproval>(
        `/preapproval/${fila.mp_preapproval_id}`,
      );

      if (p.external_reference !== user.id) {
        return respuesta(
          { error: "Suscripción no válida." },
          403,
        );
      }

      return respuesta({
        estado: await guardarSuscripcion(admin, user.id, p),
      });
    }

    // Cancelar suscripción
    if (accion === "cancelar") {
      if (
        !fila?.mp_preapproval_id ||
        fila.estado === "cortesia"
      ) {
        return respuesta(
          {
            error:
              "No hay una suscripción para cancelar.",
          },
          400,
        );
      }

      const id = fila.mp_preapproval_id;

      // Consultar primero la suscripción en Mercado Pago
      const antes = await mp<Preapproval>(
        `/preapproval/${id}`,
      );

      if (antes.external_reference !== user.id) {
        return respuesta(
          { error: "Suscripción no válida." },
          403,
        );
      }

      // Guardar hasta cuándo tiene acceso antes de cancelar
      await guardarSuscripcion(admin, user.id, antes);

      await mp(`/preapproval/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          status: "cancelled",
        }),
      });

      const despues = await mp<Preapproval>(
        `/preapproval/${id}`,
      );

      return respuesta({
        estado: await guardarSuscripcion(
          admin,
          user.id,
          despues,
        ),
      });
    }

    return respuesta(
      { error: "Acción no válida." },
      400,
    );
  } catch (err) {
    console.error(
      "suscripcion:",
      err instanceof Error ? err.message : err,
    );

    return respuesta(
      {
        error:
          "No se pudo completar la operación. Intenta de nuevo.",
      },
      500,
    );
  }
});
