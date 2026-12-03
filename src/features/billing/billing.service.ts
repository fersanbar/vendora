import { supabase } from '@/lib/supabase'
import type { EstadoSuscripcion, Suscripcion } from '@/lib/suscripcion'

export async function leerSuscripcion(userId: string): Promise<Suscripcion | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('estado, proximo_cobro, acceso_hasta, cobros_realizados')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data as Suscripcion | null
}


async function invocar<T>(cuerpo: Record<string, unknown>): Promise<T> {
  // Obtener la sesión actual del usuario
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session) {
    throw new Error('Tu sesión ha expirado. Inicia sesión nuevamente.');
  }

  // Invocar la Edge Function con autorización
  const { data, error } = await supabase.functions.invoke('suscripcion', {
    body: cuerpo,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (error) {
    let mensaje = 'No se pudo completar la operación. Revisa tu conexión e intenta de nuevo.';

    const contexto = (error as { context?: Response }).context;

    if (contexto) {
      try {
        const detalle = await contexto.json() as {
          error?: unknown;
          message?: unknown;
        };

        if (typeof detalle.error === 'string') {
          mensaje = detalle.error;
        } else if (typeof detalle.message === 'string') {
          mensaje = detalle.message;
        }
      } catch {
        // Sin detalle del servidor
      }
    }

    throw new Error(mensaje);
  }

  return data as T;
}


export const crearSuscripcion = (correo: string) => invocar<{ url: string }>({ accion: 'crear', correo })

export const sincronizarSuscripcion = () =>
  invocar<{ estado: EstadoSuscripcion | null }>({ accion: 'sincronizar' })

export const cancelarSuscripcion = () => invocar<{ estado: EstadoSuscripcion }>({ accion: 'cancelar' })