export type EstadoSuscripcion = 'pendiente' | 'activa' | 'pausada' | 'cancelada' | 'cortesia'

export interface Suscripcion {
  estado: EstadoSuscripcion
  proximo_cobro: string | null
  acceso_hasta: string | null
  cobros_realizados: number
}

// Acceso: activa (en prueba o pagando), cortesía, o cancelada dentro del periodo ya cubierto
export function tieneAcceso(s: Suscripcion | null, ahora: number = Date.now()): boolean {
  if (s === null) return false
  if (s.estado === 'activa' || s.estado === 'cortesia') return true
  return s.estado === 'cancelada' && s.acceso_hasta !== null && Date.parse(s.acceso_hasta) > ahora
}

export function enPrueba(s: Suscripcion | null): boolean {
  return s !== null && s.estado === 'activa' && s.cobros_realizados === 0
}