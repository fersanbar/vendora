
import { useLiveQuery } from 'dexie-react-hooks'
import { calcularInventario, type Evento } from '@/lib/inventario'
import { useSync } from '@/features/sync/useSync'

export interface ProductoStats {
  stock: number
  costoPromedio: number | null
  ultimoCosto: number | null
  unidadesVendidas: number
  ventasTotales: number
}

export function useProductStats(): Map<string, ProductoStats> | undefined {
  const { db } = useSync()

  return useLiveQuery(async () => {
    const compras = new Map(
      (await db.purchases.toArray())
        .filter((c) => c.deleted_at === null)
        .map((c) => [c.id, c]),
    )

    const items = (await db.purchase_items.toArray()).filter(
      (i) => i.deleted_at === null,
    )

    const ventas = new Map(
      (await db.sales.toArray())
        .filter((v) => v.deleted_at === null)
        .map((v) => [v.id, v]),
    )

    const lineasVenta = (await db.sale_items.toArray()).filter(
      (i) => i.deleted_at === null,
    )

    const ajustes = (await db.stock_adjustments.toArray()).filter(
      (a) => a.deleted_at === null,
    )

    const porProducto = new Map<string, Evento[]>()

    const metricasVentas = new Map<
      string,
      { unidadesVendidas: number; ventasTotales: number }
    >()

    const agregar = (productId: string, evento: Evento) => {
      const lista = porProducto.get(productId) ?? []
      lista.push(evento)
      porProducto.set(productId, lista)
    }

    for (const i of items) {
      const compra = compras.get(i.purchase_id)
      if (!compra) continue

      agregar(i.product_id, {
        tipo: 'compra',
        fecha: compra.fecha,
        creado: compra.created_at,
        cantidad: i.cantidad,
        costo_unitario: i.costo_unitario,
      })
    }

    for (const i of lineasVenta) {
      const venta = ventas.get(i.sale_id)
      if (!venta) continue

      agregar(i.product_id, {
        tipo: 'venta',
        fecha: venta.fecha,
        creado: venta.created_at,
        cantidad: i.cantidad,
      })

      const actual = metricasVentas.get(i.product_id) ?? {
        unidadesVendidas: 0,
        ventasTotales: 0,
      }

      actual.unidadesVendidas += i.cantidad
      actual.ventasTotales += i.cantidad * i.precio_unitario

      metricasVentas.set(i.product_id, actual)
    }

    for (const a of ajustes) {
      agregar(a.product_id, {
        tipo: 'ajuste',
        fecha: a.fecha,
        creado: a.created_at,
        cantidad: a.cantidad,
        costo_unitario: a.costo_unitario,
      })
    }

    const resultado = new Map<string, ProductoStats>()

    for (const productId of porProducto.keys()) {
      const inventario = calcularInventario(
        porProducto.get(productId) ?? [],
      )

      const ventasProducto = metricasVentas.get(productId)

      resultado.set(productId, {
        ...inventario,
        unidadesVendidas: ventasProducto?.unidadesVendidas ?? 0,
        ventasTotales: ventasProducto?.ventasTotales ?? 0,
      })
    }

    // También permite consultar productos que todavía no tienen movimientos.
    for (const [productId, ventasProducto] of metricasVentas) {
      if (resultado.has(productId)) continue

      resultado.set(productId, {
        stock: 0,
        costoPromedio: null,
        ultimoCosto: null,
        unidadesVendidas: ventasProducto.unidadesVendidas,
        ventasTotales: ventasProducto.ventasTotales,
      })
    }

    return resultado
  }, [db])
}
