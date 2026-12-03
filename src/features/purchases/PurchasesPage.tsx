
import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  CalendarDays,
  ClipboardList,
  Package,
  Plus,
  ShoppingBasket,
  Store,
  Wallet,
  Pencil,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { formatMXN, sumar, totalLinea } from '@/lib/money'
import { formatearFecha, hoyLocal } from '@/lib/dates'
import { SyncStatus } from '@/features/sync/SyncStatus'
import { useSync } from '@/features/sync/useSync'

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

export function PurchasesPage() {
  const { db } = useSync()
  const navigate = useNavigate()

  const filas = useLiveQuery(async () => {
    const proveedores = new Map(
      (await db.suppliers.toArray()).map((s) => [s.id, s.nombre]),
    )

    const compras = (await db.purchases.toArray())
      .filter((c) => c.deleted_at === null)
      .sort(
        (a, b) =>
          b.fecha.localeCompare(a.fecha) ||
          b.created_at.localeCompare(a.created_at),
      )

    const items = (await db.purchase_items.toArray()).filter(
      (i) => i.deleted_at === null,
    )

    const porCompra = new Map<string, { piezas: number; montos: number[] }>()

    for (const i of items) {
      const acc = porCompra.get(i.purchase_id) ?? {
        piezas: 0,
        montos: [],
      }

      acc.piezas += i.cantidad
      acc.montos.push(totalLinea(i.cantidad, i.costo_unitario))
      porCompra.set(i.purchase_id, acc)
    }

    return compras.map((c) => {
      const acc = porCompra.get(c.id)

      return {
        compra: c,
        proveedor: c.supplier_id
          ? (proveedores.get(c.supplier_id) ?? null)
          : null,
        piezas: acc?.piezas ?? 0,
        total: sumar(acc?.montos ?? []),
      }
    })
  }, [db])

  const mes = hoyLocal().slice(0, 7)

  const comprasMes = (filas ?? []).filter((f) =>
    f.compra.fecha.startsWith(mes),
  )

  const totalMes = sumar(comprasMes.map((f) => f.total))
  const piezasMes = comprasMes.reduce((acc, f) => acc + f.piezas, 0)
  const proveedoresMes = new Set(
    comprasMes.map((f) => f.proveedor).filter(Boolean),
  ).size

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-28 pt-5 text-[#E9ECF4] sm:px-6 sm:pb-10 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Encabezado */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Compras
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Controla tus adquisiciones y costos de compra.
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
              etiqueta="Total comprado"
              valor={filas === undefined ? '—' : formatMXN(totalMes)}
              nota="Inversión del mes"
              icono={Wallet}
              color="violet"
            />

            <Tarjeta
              etiqueta="Unidades compradas"
              valor={
                filas === undefined ? '—' : piezasMes.toLocaleString('es-MX')
              }
              nota="Piezas adquiridas este mes"
              icono={Package}
              color="blue"
            />

            <Tarjeta
              etiqueta="Órdenes de compra"
              valor={
                filas === undefined
                  ? '—'
                  : comprasMes.length.toLocaleString('es-MX')
              }
              nota="Compras registradas este mes"
              icono={ClipboardList}
              color="emerald"
            />

            <Tarjeta
              etiqueta="Proveedores"
              valor={
                filas === undefined
                  ? '—'
                  : proveedoresMes.toLocaleString('es-MX')
              }
              nota="Proveedores utilizados este mes"
              icono={Store}
              color="amber"
            />
          </div>
        </section>

        {/* Historial */}
        <section className="mt-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Historial de compras
              </h2>
            </div>

            {filas && filas.length > 0 && (
              <span className="rounded-full border border-white/[0.08] bg-[#202432] px-3 py-1.5 text-xs font-semibold tabular-nums text-slate-400">
                {filas.length}{' '}
                {filas.length === 1 ? 'registro' : 'registros'}
              </span>
            )}
          </div>

          {/* Skeleton */}
          {filas === undefined && (
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#202432] shadow-sm">
              <div className="border-b border-white/[0.07] p-4">
                <div className="h-5 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
              </div>

              <div className="space-y-4 p-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-12 animate-pulse rounded-xl bg-white/[0.05]"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Estado vacío */}
          {filas && filas.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#202432] px-6 py-10 text-center shadow-sm sm:py-12">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                <ShoppingBasket className="size-7" />
              </div>

              <h3 className="mt-4 font-semibold text-white">
                Todavía no tienes compras
              </h3>

              <p className="mx-auto mt-1 max-w-[300px] text-sm leading-relaxed text-slate-400">
                Registra tus adquisiciones para actualizar el inventario y
                conocer el costo real de tus productos.
              </p>

              <Button
                className="mt-5 h-11 rounded-xl bg-gradient-to-r from-[#172554] to-[#6336a9] px-5 font-semibold text-white shadow-sm transition-all hover:brightness-110"
                onClick={() => navigate('/compras/nueva')}
              >
                <Plus className="mr-2 size-4" />
                Registrar primera compra
              </Button>
            </div>
          )}

          {/* Tabla de compras */}
          {filas && filas.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#202432] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-white/[0.02]">
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Orden de compra
                      </th>
                      <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Fecha
                      </th>
                      <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Proveedor
                      </th>
                      <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Cantidad
                      </th>
                      <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Unidades recibidas
                      </th>
                      <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Acciones
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filas.map((f) => (
                      <tr
                        key={f.compra.id}
                        className="border-b border-white/[0.05] transition-colors last:border-0 hover:bg-white/[0.025]"
                      >
                        <td className="px-5 py-4">
                          <Link
                            to={`/compras/${f.compra.id}`}
                            className="group inline-flex items-center gap-3"
                          >
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 transition-colors group-hover:bg-violet-500/20">
                              <ShoppingBasket className="size-[18px]" />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-[#E9ECF4] transition-colors group-hover:text-violet-300">
                                OC-{f.compra.id.slice(0, 8).toUpperCase()}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                Ver detalle
                              </p>
                            </div>
                          </Link>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-300">
                            <CalendarDays className="size-4 shrink-0 text-slate-500" />
                            {formatearFecha(f.compra.fecha)}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-slate-400">
                              <Store className="size-4" />
                            </div>

                            <span className="max-w-[180px] truncate text-sm font-medium text-[#E9ECF4]">
                              {f.proveedor ?? 'Sin proveedor'}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="text-sm font-semibold tabular-nums text-[#E9ECF4]">
                            {f.piezas.toLocaleString('es-MX')}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/15 bg-emerald-500/[0.08] px-2.5 py-1.5 text-xs font-semibold tabular-nums text-emerald-300">
                            <Package className="size-3.5" />
                            {f.piezas.toLocaleString('es-MX')}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center">
                          <Link
                            to={`/compras/${f.compra.id}`}
                            aria-label={`Editar compra ${f.compra.id.slice(0, 8)}`}
                            title="Editar compra"
                            className="inline-flex size-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#171923] text-slate-400 transition-all duration-200 hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-violet-300"
                          >
                            <Pencil className="size-4" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] bg-white/[0.01] px-5 py-4">
                <p className="text-xs font-medium text-slate-500">
                  Total histórico de compras
                </p>

                <p className="text-base font-bold tabular-nums text-white">
                  {formatMXN(sumar(filas.map((f) => f.total)))}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Botón flotante */}
      {filas && filas.length > 0 && (
        <Button
          onClick={() => navigate('/compras/nueva')}
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-20 size-14 rounded-2xl bg-gradient-to-br from-[#172554] via-[#202f69] to-[#6336a9] text-white shadow-lg shadow-violet-950/30 transition-all duration-200 hover:scale-105 hover:brightness-110 md:bottom-6 md:right-6"
          aria-label="Registrar compra"
        >
          <Plus className="size-6" />
        </Button>
      )}
    </div>
  )
}
