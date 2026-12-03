
import { calcularResumen, type ResumenFinanzas } from '@/lib/finanzas'
import { calcularFlujo, calcularFlujoRango, type ResultadoFlujo, type RangoFechas } from '@/lib/flujo'
import type { LocalSale, LocalSaleItem } from '@/lib/db'
import { calcularPedido, sumar, totalLinea, type DatosPedido } from '@/lib/money'
import type { DatosFinancieros } from './useDatosFinancieros'

export function pedidoDe(
  venta: LocalSale,
  lineas: Map<string, LocalSaleItem[]>,
): DatosPedido {
  return {
    lineas: lineas.get(venta.id) ?? [],
    costo_envio: venta.costo_envio,
    impuestos: venta.impuestos,
  }
}

function fechaEnRango(fecha: string, rango: RangoFechas): boolean {
  const fechaNormalizada = fecha.slice(0, 10)
  return fechaNormalizada >= rango.desde && fechaNormalizada <= rango.hasta
}

// Resumen financiero para cualquier rango de fechas.
export function resumenEnRango(
  datos: DatosFinancieros,
  rango: RangoFechas,
): ResumenFinanzas {
  return calcularResumen({
    pedidos: datos.ventas
      .filter((venta) => fechaEnRango(venta.fecha, rango))
      .map((venta) => pedidoDe(venta, datos.lineas)),

    gastos: datos.gastos
      .filter((gasto) => fechaEnRango(gasto.fecha, rango))
      .map((gasto) => gasto.monto),

    publicidad: datos.anuncios
      .filter((anuncio) => fechaEnRango(anuncio.fecha, rango))
      .map((anuncio) => anuncio.monto),
  })
}

// Flujo de efectivo para cualquier rango de fechas.
export function flujoEnRango(
  datos: DatosFinancieros,
  rango: RangoFechas,
): ResultadoFlujo {
  const totalesCompra = new Map<string, number[]>()

  for (const item of datos.comprasItems) {
    const lista = totalesCompra.get(item.purchase_id) ?? []
    lista.push(totalLinea(item.cantidad, item.costo_unitario))
    totalesCompra.set(item.purchase_id, lista)
  }

  return calcularFlujoRango({
    rango,

    ventas: datos.ventas.map((venta) => ({
      estado: venta.estado_cobro,
      fechaLiberacion: venta.fecha_liberacion_real,
      fechaVenta: venta.fecha,
      neto: calcularPedido(pedidoDe(venta, datos.lineas)).neto,
    })),

    compras: datos.compras.map((compra) => ({
      fecha: compra.fecha,
      monto: sumar(totalesCompra.get(compra.id) ?? []),
    })),

    gastos: datos.gastos.map((gasto) => ({
      fecha: gasto.fecha,
      monto: gasto.monto,
    })),

    publicidad: datos.anuncios.map((anuncio) => ({
      fecha: anuncio.fecha,
      monto: anuncio.monto,
    })),
  })
}

// Compatibilidad con el análisis mensual existente.
export function resumenDelMes(
  datos: DatosFinancieros,
  periodo: string,
): ResumenFinanzas {
  return calcularResumen({
    pedidos: datos.ventas
      .filter((venta) => venta.fecha.startsWith(periodo))
      .map((venta) => pedidoDe(venta, datos.lineas)),

    gastos: datos.gastos
      .filter((gasto) => gasto.fecha.startsWith(periodo))
      .map((gasto) => gasto.monto),

    publicidad: datos.anuncios
      .filter((anuncio) => anuncio.fecha.startsWith(periodo))
      .map((anuncio) => anuncio.monto),
  })
}

export function flujoDelMes(
  datos: DatosFinancieros,
  periodo: string,
): ResultadoFlujo {
  const totalesCompra = new Map<string, number[]>()

  for (const item of datos.comprasItems) {
    const lista = totalesCompra.get(item.purchase_id) ?? []
    lista.push(totalLinea(item.cantidad, item.costo_unitario))
    totalesCompra.set(item.purchase_id, lista)
  }

  return calcularFlujo({
    periodo,

    ventas: datos.ventas.map((venta) => ({
      estado: venta.estado_cobro,
      fechaLiberacion: venta.fecha_liberacion_real,
      neto: calcularPedido(pedidoDe(venta, datos.lineas)).neto,
    })),

    compras: datos.compras.map((compra) => ({
      fecha: compra.fecha,
      monto: sumar(totalesCompra.get(compra.id) ?? []),
    })),

    gastos: datos.gastos.map((gasto) => ({
      fecha: gasto.fecha,
      monto: gasto.monto,
    })),

    publicidad: datos.anuncios.map((anuncio) => ({
      fecha: anuncio.fecha,
      monto: anuncio.monto,
    })),
  })
}
