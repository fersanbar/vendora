import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'

// Deben coincidir con src/config/plan.ts
export const PRECIO_MXN = 129
export const DIAS_PRUEBA = 7

const MP_API = 'https://api.mercadopago.com'

export type EstadoSuscripcion = 'pendiente' | 'activa' | 'pausada' | 'cancelada' | 'cortesia'

export interface Preapproval {
  id: string
  status: string
  external_reference?: string | null
  init_point?: string
  next_payment_date?: string | null
  summarized?: { charged_quantity?: number | null } | null
}

export class MpError extends Error {
  status: number
  constructor(status: number, mensaje: string) {
    super(mensaje)
    this.status = status
  }
}

export async function mp<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const token = Deno.env.get('MP_ACCESS_TOKEN')
  if (!token) throw new Error('Falta el secreto MP_ACCESS_TOKEN')

  const res = await fetch(`${MP_API}${ruta}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  })
  const texto = await res.text()
  if (!res.ok) throw new MpError(res.status, texto.slice(0, 500))
  return (texto ? JSON.parse(texto) : null) as T
}

export function adminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL')
  const clave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !clave) throw new Error('Faltan las variables de Supabase')
  return createClient(url, clave, { auth: { persistSession: false } })
}

export function estadoDesdeMp(status: string): EstadoSuscripcion {
  if (status === 'authorized') return 'activa'
  if (status === 'paused') return 'pausada'
  if (status === 'cancelled' || status === 'canceled') return 'cancelada'
  return 'pendiente'
}

// Guarda en la base el estado que reporta Mercado Pago. Las cuentas de cortesía no se tocan.
export async function guardarSuscripcion(
  admin: SupabaseClient,
  userId: string,
  p: Preapproval,
): Promise<EstadoSuscripcion> {
  const { data: actual } = await admin
    .from('subscriptions')
    .select('estado, acceso_hasta, proximo_cobro')
    .eq('user_id', userId)
    .maybeSingle()

  if (actual?.estado === 'cortesia') return 'cortesia'

  const estado = estadoDesdeMp(p.status)
  const proximo = p.next_payment_date ?? null

  // Mientras está autorizada, el acceso cubre hasta el próximo cobro (la prueba o el mes pagado).
  // Al cancelar se conserva lo que ya estaba cubierto.
  let accesoHasta: string | null = actual?.acceso_hasta ?? null
  if (estado === 'activa' && proximo) accesoHasta = proximo
  if (estado === 'cancelada' && !accesoHasta && actual?.proximo_cobro) accesoHasta = actual.proximo_cobro

  const { error } = await admin.from('subscriptions').upsert(
    {
      user_id: userId,
      estado,
      mp_preapproval_id: p.id,
      proximo_cobro: proximo,
      acceso_hasta: accesoHasta,
      cobros_realizados: p.summarized?.charged_quantity ?? 0,
    },
    { onConflict: 'user_id' },
  )
  if (error) throw new Error(error.message)
  return estado
}