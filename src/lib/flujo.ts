
import Decimal from 'decimal.js'
import { sumar } from './money'

const D = Decimal.clone({ rounding: Decimal.ROUND_HALF_UP })

export interface EntradaVenta {
  estado: 'pendiente' | 'liberado'
  fechaLiberacion: string | null
  neto: number
  fechaVenta?: string
}

export interface Movimiento {
  fecha: string
  monto: number
}

export interface ResultadoFlujo {
  entradas: number
  compras: number
  gastos: number
  publicidad: number
  salidas: number
  flujoNeto: number
  acumulado: number
  pendiente: number
}

export interface RangoFechas {
  desde: string
  hasta: string
}

const fechaCorta = (fecha: string) => fecha.slice(0, 10)

function estaEnRango(fecha: string, rango: RangoFechas): boolean {
  const fechaNormalizada = fechaCorta(fecha)
  return fechaNormalizada >= rango.desde && fechaNormalizada <= rango.hasta
}

function hastaFecha(fecha: string, hasta: string): boolean {
  return fechaCorta(fecha) <= hasta
}

const total = (movimientos: Movimiento[]) =>
  sumar(movimientos.map((m) => m.monto))

// Flujo de efectivo para cualquier rango de fechas.
// Las entradas se cuentan por fecha de liberación real.
// Las salidas se cuentan por fecha del movimiento.
export function calcularFlujoRango(params: {
  rango: RangoFechas
  ventas: EntradaVenta[]
  compras: Movimiento[]
  gastos: Movimiento[]
  publicidad: Movimiento[]
}): ResultadoFlujo {
  const { rango } = params

  const liberadas: Movimiento[] = params.ventas.flatMap((venta) =>
    venta.estado === 'liberado' && venta.fechaLiberacion !== null
      ? [{ fecha: venta.fechaLiberacion, monto: venta.neto }]
      : [],
  )

  const entradas = total(
    liberadas.filter((movimiento) => estaEnRango(movimiento.fecha, rango)),
  )

  const compras = total(
    params.compras.filter((movimiento) => estaEnRango(movimiento.fecha, rango)),
  )

  const gastos = total(
    params.gastos.filter((movimiento) => estaEnRango(movimiento.fecha, rango)),
  )

  const publicidad = total(
    params.publicidad.filter((movimiento) => estaEnRango(movimiento.fecha, rango)),
  )

  const salidas = sumar([compras, gastos, publicidad])

  // Acumulado histórico hasta la fecha final seleccionada.
  const entradasAcumuladas = total(
    liberadas.filter((movimiento) => hastaFecha(movimiento.fecha, rango.hasta)),
  )

  const salidasAcumuladas = sumar([
    total(params.compras.filter((movimiento) => hastaFecha(movimiento.fecha, rango.hasta))),
    total(params.gastos.filter((movimiento) => hastaFecha(movimiento.fecha, rango.hasta))),
    total(params.publicidad.filter((movimiento) => hastaFecha(movimiento.fecha, rango.hasta))),
  ])

  // Pendientes correspondientes a ventas registradas dentro del rango.
  // Si no se proporciona fechaVenta, se conserva el comportamiento anterior.
  const pendientes = params.ventas.filter(
    (venta) =>
      venta.estado === 'pendiente' &&
      (venta.fechaVenta
        ? estaEnRango(venta.fechaVenta, rango)
        : true),
  )

  return {
    entradas,
    compras,
    gastos,
    publicidad,
    salidas,
    flujoNeto: new D(entradas).minus(salidas).toNumber(),
    acumulado: new D(entradasAcumuladas).minus(salidasAcumuladas).toNumber(),
    pendiente: sumar(pendientes.map((venta) => venta.neto)),
  }
}

// Compatibilidad con el cálculo mensual existente.
export function calcularFlujo(params: {
  periodo: string
  ventas: EntradaVenta[]
  compras: Movimiento[]
  gastos: Movimiento[]
  publicidad: Movimiento[]
}): ResultadoFlujo {
  const { periodo } = params
  const enPeriodo = (m: Movimiento) => m.fecha.startsWith(periodo)
  const hastaPeriodo = (m: Movimiento) => m.fecha.slice(0, 7) <= periodo
  const totalMes = (movs: Movimiento[]) => sumar(movs.map((m) => m.monto))

  const liberadas: Movimiento[] = params.ventas.flatMap((v) =>
    v.estado === 'liberado' && v.fechaLiberacion !== null
      ? [{ fecha: v.fechaLiberacion, monto: v.neto }]
      : [],
  )

  const entradas = totalMes(liberadas.filter(enPeriodo))
  const compras = totalMes(params.compras.filter(enPeriodo))
  const gastos = totalMes(params.gastos.filter(enPeriodo))
  const publicidad = totalMes(params.publicidad.filter(enPeriodo))
  const salidas = sumar([compras, gastos, publicidad])

  const salidasAcumuladas = sumar([
    totalMes(params.compras.filter(hastaPeriodo)),
    totalMes(params.gastos.filter(hastaPeriodo)),
    totalMes(params.publicidad.filter(hastaPeriodo)),
  ])

  return {
    entradas,
    compras,
    gastos,
    publicidad,
    salidas,
    flujoNeto: new D(entradas).minus(salidas).toNumber(),
    acumulado: new D(totalMes(liberadas.filter(hastaPeriodo))).minus(salidasAcumuladas).toNumber(),
    pendiente: sumar(params.ventas.filter((v) => v.estado === 'pendiente').map((v) => v.neto)),
  }
}
