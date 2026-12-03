import { describe, expect, it } from 'vitest'
import { enPrueba, tieneAcceso, type Suscripcion } from './suscripcion'

const ahora = Date.parse('2026-11-10T12:00:00Z')

function sus(parcial: Partial<Suscripcion>): Suscripcion {
  return { estado: 'pendiente', proximo_cobro: null, acceso_hasta: null, cobros_realizados: 0, ...parcial }
}

describe('tieneAcceso', () => {
  it('sin suscripción no hay acceso', () => expect(tieneAcceso(null, ahora)).toBe(false))
  it('activa y cortesía sí', () => {
    expect(tieneAcceso(sus({ estado: 'activa' }), ahora)).toBe(true)
    expect(tieneAcceso(sus({ estado: 'cortesia' }), ahora)).toBe(true)
  })
  it('pendiente y pausada no', () => {
    expect(tieneAcceso(sus({ estado: 'pendiente' }), ahora)).toBe(false)
    expect(tieneAcceso(sus({ estado: 'pausada' }), ahora)).toBe(false)
  })
  it('cancelada conserva el acceso hasta el fin del periodo cubierto', () => {
    expect(tieneAcceso(sus({ estado: 'cancelada', acceso_hasta: '2026-11-20T00:00:00Z' }), ahora)).toBe(true)
    expect(tieneAcceso(sus({ estado: 'cancelada', acceso_hasta: '2026-11-01T00:00:00Z' }), ahora)).toBe(false)
    expect(tieneAcceso(sus({ estado: 'cancelada', acceso_hasta: null }), ahora)).toBe(false)
  })
})

describe('enPrueba', () => {
  it('autorizada sin cobros está en prueba', () => {
    expect(enPrueba(sus({ estado: 'activa', cobros_realizados: 0 }))).toBe(true)
  })
  it('con un cobro ya no', () => {
    expect(enPrueba(sus({ estado: 'activa', cobros_realizados: 1 }))).toBe(false)
  })
  it('otros estados no', () => {
    expect(enPrueba(sus({ estado: 'cancelada' }))).toBe(false)
    expect(enPrueba(null)).toBe(false)
  })
})