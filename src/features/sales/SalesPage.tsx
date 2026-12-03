
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  AlertCircle,
  CalendarDays,
  Check,
  Clock3,
  Package,
  Plus,
  Receipt,
  Wallet,
  TrendingUp,
  Trophy,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { NavegadorMes } from '@/components/NavegadorMes'
import { formatearFecha, hoyLocal, periodoActual } from '@/lib/dates'
import { calcularPedido, formatMXN, sumar } from '@/lib/money'
import { SyncStatus } from '@/features/sync/SyncStatus'
import { useSync } from '@/features/sync/useSync'
import { agruparLineas } from './pedidos'
import { markSaleReleased } from './sales.repo'

function Tarjeta({
  etiqueta,
  valor,
  nota,
  icono: Icono,
  color = 'violet',
}: {
  etiqueta: string
  valor: string
  nota: string
  icono: typeof Wallet
  color?: 'violet' | 'blue' | 'emerald' | 'amber'
}) {
  const colores = {
    violet: 'bg-violet-500/10 text-violet-400 group-hover:bg-violet-500/20',
    blue: 'bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20',
    emerald:
      'bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20',
  }

  return (
    <div className="group min-w-0 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/30 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-400 sm:text-sm">
          {etiqueta}
        </p>

        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors ${colores[color]}`}
        >
          <Icono className="size-[18px]" />
        </div>
      </div>

      <p className="mt-4 break-words text-xl font-bold tracking-tight text-[#E9ECF4] sm:text-2xl">
        {valor}
      </p>

      <p className="mt-1 text-xs text-slate-500">{nota}</p>
    </div>
  )
}

export function SalesPage() {
  const { db, syncNow } = useSync()
  const navigate = useNavigate()

  const [periodo, setPeriodo] = useState(periodoActual())
  const [liberando, setLiberando] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const datos = useLiveQuery(async () => {
    const productos = new Map(
      (await db.products.toArray()).map((p) => [p.id, p.nombre]),
    )

    const canales = new Map(
      (await db.channels.toArray()).map((c) => [c.id, c.nombre]),
    )

    const ventas = (await db.sales.toArray()).filter(
      (v) => v.deleted_at === null,
    )

    const lineas = agruparLineas(await db.sale_items.toArray())

    return { productos, canales, ventas, lineas }
  }, [db])

  if (datos === undefined) {
    return (
      <div className="min-h-screen bg-[#171923] px-4 pb-10 pt-5 text-[#E9ECF4] sm:px-6 sm:pt-7 lg:px-8">
        <div className="mx-auto max-w-[1600px] space-y-5">
          <div className="h-10 w-40 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-white/[0.08] bg-[#202432]"
              />
            ))}
          </div>
          <div className="h-24 rounded-2xl bg-[#202432] animate-pulse" />
        </div>
      </div>
    )
  }

  const { productos, canales, ventas, lineas } = datos
  const hoy = hoyLocal()

  const calculos = ventas.map((venta) => {
    const ls = lineas.get(venta.id) ?? []

    return {
      venta,
      lineas: ls,
      c: calcularPedido({
        lineas: ls,
        costo_envio: venta.costo_envio,
        impuestos: venta.impuestos,
      }),
    }
  })

  const delMes = calculos
    .filter((x) => x.venta.fecha.startsWith(periodo))
    .sort(
      (a, b) =>
        b.venta.fecha.localeCompare(a.venta.fecha) ||
        b.venta.created_at.localeCompare(a.venta.created_at),
    )

  const ingresosMes = sumar(delMes.map((x) => x.c.ingreso))
  const utilidadMes = sumar(delMes.map((x) => x.c.utilidad ?? 0))
  const sinCosto = delMes.filter((x) => x.c.utilidad === null).length

  const unidadesMes = delMes.reduce(
    (total, x) => total + x.c.piezas,
    0,
  )

  const promedioVenta =
    delMes.length > 0 ? ingresosMes / delMes.length : 0

  const productosVendidos = new Map<string, number>()

  for (const venta of delMes) {
    for (const linea of venta.lineas) {
      productosVendidos.set(
        linea.product_id,
        (productosVendidos.get(linea.product_id) ?? 0) + linea.cantidad,
      )
    }
  }

  const productoMasVendido = [...productosVendidos.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0]

  const nombreProductoMasVendido = productoMasVendido
    ? (productos.get(productoMasVendido[0]) ?? 'Producto')
    : '—'

  const pendiente = sumar(
    calculos
      .filter((x) => x.venta.estado_cobro === 'pendiente')
      .map((x) => x.c.neto),
  )

  const ventasPendientes = calculos.filter(
    (x) => x.venta.estado_cobro === 'pendiente',
  ).length

  async function liberar(id: string) {
    if (liberando) return

    setLiberando(id)
    setError(null)

    try {
      await markSaleReleased(db, id)
      void syncNow()
    } catch {
      setError('No se pudo actualizar el estado de la venta.')
    } finally {
      setLiberando(null)
    }
  }

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-28 pt-5 text-[#E9ECF4] sm:px-6 sm:pb-10 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Encabezado */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Ventas
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Controla tus pedidos, ingresos y cobros.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#202432] p-2">
            <SyncStatus />
          </div>
        </header>

        {/* Indicadores principales */}
        <section className="mt-8">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Tarjeta
              etiqueta="Total de ventas"
              valor={formatMXN(ingresosMes)}
              nota={`${delMes.length} ${delMes.length === 1 ? 'pedido registrado' : 'pedidos registrados'}`}
              icono={Wallet}
              color="violet"
            />

            <Tarjeta
              etiqueta="Unidades vendidas"
              valor={unidadesMes.toLocaleString('es-MX')}
              nota="Piezas vendidas en el periodo"
              icono={Package}
              color="blue"
            />

            <Tarjeta
              etiqueta="Precio promedio de venta"
              valor={formatMXN(promedioVenta)}
              nota="Ingreso promedio por pedido"
              icono={TrendingUp}
              color="emerald"
            />

            <Tarjeta
              etiqueta="Producto más vendido"
              valor={nombreProductoMasVendido}
              nota={
                productoMasVendido
                  ? `${productoMasVendido[1].toLocaleString('es-MX')} unidades vendidas`
                  : 'Sin productos vendidos'
              }
              icono={Trophy}
              color="amber"
            />
          </div>
        </section>

        {/* Resumen financiero */}
        <section className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm transition-colors hover:border-emerald-400/20 sm:p-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-400">
                Utilidad del periodo
              </p>

              <p
                className={`mt-1 break-words text-2xl font-bold tracking-tight tabular-nums ${
                  utilidadMes < 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {formatMXN(utilidadMes)}
              </p>

              {sinCosto > 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  {sinCosto} {sinCosto === 1 ? 'venta' : 'ventas'} sin costo
                  completo
                </p>
              )}
            </div>

            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="size-5" />
            </div>
          </div>

          <div className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-amber-400/15 bg-amber-500/[0.06] p-4 shadow-sm transition-colors hover:border-amber-400/25 sm:p-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-amber-300">
                Pendiente de liberar
              </p>

              <p className="mt-1 break-words text-2xl font-bold tabular-nums text-[#E9ECF4]">
                {formatMXN(pendiente)}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {ventasPendientes}{' '}
                {ventasPendientes === 1
                  ? 'pedido pendiente'
                  : 'pedidos pendientes'}{' '}
                · todas las fechas
              </p>
            </div>

            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <Clock3 className="size-5" />
            </div>
          </div>
        </section>

        {/* Historial */}
        <section className="mb-4 mt-9">
          <div className="mb-3 flex items-center gap-2">
            <CalendarDays className="size-[17px] text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              Historial de ventas
            </h2>
          </div>

          <NavegadorMes periodo={periodo} onChange={setPeriodo} />
        </section>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-xl border border-rose-400/15 bg-rose-500/[0.08] px-3.5 py-3 text-sm text-rose-300"
          >
            <AlertCircle className="size-[17px] shrink-0" />
            {error}
          </div>
        )}

        {/* Lista de ventas */}
        <div className="space-y-3">
          {delMes.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#202432] px-5 py-10 text-center shadow-sm">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                <Receipt className="size-6" />
              </div>

              <h3 className="mt-4 font-semibold text-white">
                Sin ventas en este periodo
              </h3>

              <p className="mx-auto mt-1 max-w-xs text-sm text-slate-400">
                Cuando registres una venta, aparecerá aquí con su desglose
                financiero.
              </p>

              <Button
                className="mt-5 h-11 rounded-xl bg-gradient-to-r from-[#172554] to-[#6336a9] px-5 font-semibold text-white shadow-sm transition-all hover:brightness-110"
                onClick={() => navigate('/ventas/nueva')}
              >
                <Plus className="mr-2 size-4" />
                Registrar una venta
              </Button>
            </div>
          )}

          {delMes.map(({ venta: v, lineas: ls, c }) => {
            const pendienteCobro = v.estado_cobro === 'pendiente'

            const vencida =
              pendienteCobro &&
              v.fecha_liberacion_estimada !== null &&
              v.fecha_liberacion_estimada < hoy

            const textoEstado = pendienteCobro
              ? v.fecha_liberacion_estimada
                ? `${vencida ? 'Debía liberarse el' : 'Libera el'} ${formatearFecha(v.fecha_liberacion_estimada)}`
                : 'Pendiente de liberación'
              : `Liberado${
                  v.fecha_liberacion_real
                    ? ` el ${formatearFecha(v.fecha_liberacion_real)}`
                    : ''
                }`

            const principal = c.utilidad ?? c.neto

            const primero = ls[0]
              ? (productos.get(ls[0].product_id) ?? 'Producto')
              : 'Sin productos'

            const titulo =
              ls.length > 1
                ? `${primero} +${ls.length - 1} más`
                : primero

            return (
              <article
                key={v.id}
                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#202432] shadow-sm transition-all duration-200 hover:border-violet-400/20"
              >
                <div className="flex items-center gap-3 p-4 sm:p-5">
                  <Link
                    to={`/ventas/${v.id}`}
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10 text-violet-400 transition-colors hover:bg-violet-500/20"
                    aria-label={`Ver venta ${titulo}`}
                  >
                    <Receipt className="size-5" />
                  </Link>

                  <Link
                    to={`/ventas/${v.id}`}
                    className="min-w-0 flex-1"
                  >
                    <p className="truncate text-sm font-semibold text-[#E9ECF4] transition-colors hover:text-violet-300">
                      {titulo}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-400">
                      {canales.get(v.channel_id) ?? 'Canal'} ·{' '}
                      {formatearFecha(v.fecha)}
                    </p>

                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {c.piezas} {c.piezas === 1 ? 'pieza' : 'piezas'}
                      {v.id_orden ? ` · Orden ${v.id_orden}` : ''}
                    </p>
                  </Link>

                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm font-bold tabular-nums sm:text-base ${
                        principal < 0
                          ? 'text-rose-400'
                          : c.utilidad !== null
                            ? 'text-emerald-400'
                            : 'text-[#E9ECF4]'
                      }`}
                    >
                      {formatMXN(principal)}
                    </p>

                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {c.utilidad !== null ? 'Utilidad' : 'Neto sin costo'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-white/[0.015] px-4 py-3 sm:px-5">
                  <div className="flex min-w-0 items-center gap-2">
                    {pendienteCobro ? (
                      <span
                        className={`flex items-center gap-1.5 text-xs font-semibold ${
                          vencida ? 'text-rose-400' : 'text-amber-400'
                        }`}
                      >
                        {vencida ? (
                          <AlertCircle className="size-3.5" />
                        ) : (
                          <Clock3 className="size-3.5" />
                        )}
                        {textoEstado}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                        <Check className="size-3.5" />
                        {textoEstado}
                      </span>
                    )}
                  </div>

                  {pendienteCobro && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={liberando !== null}
                      className="h-8 rounded-lg border-emerald-400/20 bg-emerald-500/[0.06] px-3 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/15 hover:text-emerald-300"
                      onClick={() => void liberar(v.id)}
                    >
                      {liberando === v.id ? (
                        'Actualizando...'
                      ) : (
                        <>
                          <Check className="mr-1 size-3.5" />
                          Liberado
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {/* Nota de utilidad */}
        {delMes.length > 0 && sinCosto > 0 && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-white/[0.08] bg-[#202432] p-3.5 text-xs leading-relaxed text-slate-400">
            <Package className="mt-0.5 size-4 shrink-0 text-slate-500" />
            <p>
              La utilidad mostrada suma únicamente las ventas con costos
              completos. Completa los costos de tus productos para obtener un
              análisis más preciso.
            </p>
          </div>
        )}
      </div>

      {/* Botón flotante */}
      <Button
        onClick={() => navigate('/ventas/nueva')}
        className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-20 size-14 rounded-2xl bg-gradient-to-br from-[#172554] via-[#202f69] to-[#6336a9] text-white shadow-lg shadow-violet-950/30 transition-all duration-200 hover:scale-105 hover:brightness-110 md:bottom-6 md:right-6"
        aria-label="Registrar venta"
      >
        <Plus className="size-6" />
      </Button>
    </div>
  )
}
