import { createContext, useContext } from 'react'
import type { Suscripcion } from '@/lib/suscripcion'

export interface SuscripcionState {
  cargando: boolean
  // false si nunca se pudo consultar (por ejemplo, primera vez sin internet): no se bloquea
  conocida: boolean
  suscripcion: Suscripcion | null
  refrescar: () => Promise<void>
}

export const SuscripcionContext = createContext<SuscripcionState | null>(null)

export function useSuscripcion(): SuscripcionState {
  const ctx = useContext(SuscripcionContext)
  if (!ctx) throw new Error('useSuscripcion debe usarse dentro de SuscripcionProvider')
  return ctx
}