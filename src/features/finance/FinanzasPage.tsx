
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowLeftRight,
  ChevronRight,
  Megaphone,
  TrendingUp,
  Wallet,
  ReceiptText,
  ChartNoAxesCombined,
  ShoppingCart,
  AlertCircle,
  CircleDollarSign,
} from 'lucide-react'

import { NavegadorMes } from '@/components/NavegadorMes'
import { periodoActual } from '@/lib/dates'
import { calcularResumen } from '@/lib/finanzas'
import { formatMXN } from '@/lib/money'
import { SyncStatus } from '@/features/sync/SyncStatus'
import { useSync } from '@/features/sync/useSync'
import { agruparLineas } from '@/features/sales/pedidos'

function Linea({
  etiqueta,
  valor,
}: {
  etiqueta: string
  valor: string
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <span className="text-sm text-slate-400">{etiqueta}</span>
      <span className="text-right text-sm font-medium tabular-nums text-[#E9ECF4]">
        {valor}
      </span>
    </div>
  )
}

function AccesoFinanzas({
  to,
  icon: Icon,
  titulo,
  descripcion,
  valor,
}: {
  to: string
  icon: typeof Wallet
  titulo: string
  descripcion: string
  valor?: string
}) {
  return (
    <Link
      to={to}
      className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/30 hover:bg-[#252a3a] sm:p-5"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 transition-colors group-hover:bg-violet-500/20 group-hover:text-violet-300">
          <Icon className="size-5" />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#E9ECF4]">
            {titulo}
          </p>

          <p className="mt-0.5 truncate text-xs text-slate-400">
            {descripcion}
          </p>

          {valor && (
            <p className="mt-1 text-xs font-semibold tabular-nums text-slate-300">
              {valor}
            </p>
          )}
        </div>
      </div>

      <ChevronRight className="size-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-violet-400" />
    </Link>
  )
}

export function FinanzasPage() {
  const { db } = useSync()
  const [periodo, setPeriodo] = useState(periodoActual())

  const datos = useLiveQuery(async () => {
    const ventas = (await db.sales.toArray()).filter(
      (v) => v.deleted_at === null,
    )
    const items = (await db.sale_items.toArray()).filter(
      (i) => i.deleted_at === null,
    )
    const gastos = (await db.expenses.toArray()).filter(
      (g) => g.deleted_at === null,
    )
    const anuncios = (await db.ad_spends.toArray()).filter(
      (a) => a.deleted_at === null,
    )

    return { ventas, items, gastos, anuncios }
  }, [db])

  if (datos === undefined) {
    return (
      <div className="min-h-full bg-[#171923] px-4 pb-10 pt-5 text-[#E9ECF4] sm:px-6 sm:pt-7 lg:px-8">
        <div className="mx-auto max-w-[1600px] space-y-5">
          <div className="h-10 w-40 animate-pulse rounded-lg bg-white/[0.06]" />

          <div className="h-14 animate-pulse rounded-2xl bg-[#202432]" />

          <div className="h-44 animate-pulse rounded-2xl bg-[#202432]" />

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-64 animate-pulse rounded-2xl bg-[#202432]" />
            <div className="h-64 animate-pulse rounded-2xl bg-[#202432]" />
          </div>
        </div>
      </div>
    )
  }

  const ventasMes = datos.ventas.filter((v) =>
    v.fecha.startsWith(periodo),
  )

  const gastosMes = datos.gastos.filter((g) =>
    g.fecha.startsWith(periodo),
  )

  const anunciosMes = datos.anuncios.filter((a) =>
    a.fecha.startsWith(periodo),
  )

  const lineas = agruparLineas(datos.items)

  const r = calcularResumen({
    pedidos: ventasMes.map((v) => ({
      lineas: lineas.get(v.id) ?? [],
      costo_envio: v.costo_envio,
      impuestos: v.impuestos,
    })),
    gastos: gastosMes.map((g) => g.monto),
    publicidad: anunciosMes.map((a) => a.monto),
  })

  const utilidadPositiva = r.utilidadNeta >= 0

  const colorNeta = utilidadPositiva
    ? 'text-emerald-300'
    : 'text-rose-300'

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-28 pt-5 text-[#E9ECF4] sm:px-6 sm:pb-10 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Encabezado */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <ChartNoAxesCombined className="size-5" />
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Finanzas
              </h1>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#202432] p-2">
            <SyncStatus />
          </div>
        </header>

        {/* Periodo */}
        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#202432] p-3 shadow-sm sm:p-4">
          <NavegadorMes periodo={periodo} onChange={setPeriodo} />
        </section>

        {/* Utilidad neta */}
        <section className="relative mt-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#172554] via-[#202f69] to-[#6336a9] p-5 shadow-lg shadow-indigo-950/20 sm:p-7">
          <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-8 size-40 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 size-48 rounded-full bg-white/5 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-white/10">
                <CircleDollarSign className="size-[18px] text-white/80" />
              </div>

              <div>
                <p className="text-sm font-medium text-white/75">
                  Utilidad neta del periodo
                </p>

                <p className="text-xs text-white/45">
                  Resultado después de gastos y publicidad
                </p>
              </div>
            </div>

            <p className={`mt-5 break-words text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${colorNeta}`}>
              {formatMXN(r.utilidadNeta)}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  utilidadPositiva
                    ? 'bg-emerald-400/15 text-emerald-200'
                    : 'bg-rose-400/15 text-rose-200'
                }`}
              >
                {utilidadPositiva ? (
                  <TrendingUp className="size-3.5" />
                ) : (
                  <AlertCircle className="size-3.5" />
                )}

                {utilidadPositiva
                  ? 'Resultado positivo'
                  : 'Resultado negativo'}
              </span>

              <span className="text-xs text-white/55">
                {ventasMes.length}{' '}
                {ventasMes.length === 1 ? 'pedido' : 'pedidos'} registrados
              </span>
            </div>
          </div>
        </section>

        {/* Desglose financiero */}
        <section className="mt-5 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Desglose financiero
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Cómo se compone tu resultado.
              </p>
            </div>

            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <ReceiptText className="size-[18px]" />
            </div>
          </div>

          <div className="mt-3 divide-y divide-white/[0.06]">
            <Linea
              etiqueta="Ingresos por ventas"
              valor={formatMXN(r.ingresos)}
            />

            <Linea
              etiqueta="Utilidad de las ventas"
              valor={formatMXN(r.utilidadVentas)}
            />

            <Linea
              etiqueta="Gastos operativos"
              valor={`−${formatMXN(r.gastos)}`}
            />

            <Linea
              etiqueta="Publicidad"
              valor={`−${formatMXN(r.publicidad)}`}
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#171923] px-3 py-3">
            <span className="text-sm font-semibold text-[#E9ECF4]">
              Utilidad neta
            </span>

            <span
              className={`text-base font-bold tabular-nums ${
                utilidadPositiva ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatMXN(r.utilidadNeta)}
            </span>
          </div>

          {r.ventasSinCosto > 0 && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/15 bg-amber-500/[0.08] p-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-400" />

              <p className="text-xs leading-relaxed text-amber-300">
                {r.ventasSinCosto}{' '}
                {r.ventasSinCosto === 1
                  ? 'venta sin costo no entra'
                  : 'ventas sin costo no entran'}{' '}
                a la utilidad.
              </p>
            </div>
          )}

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            La utilidad no es dinero disponible: no incluye lo pendiente de
            liberar ni las compras de mercancía.
          </p>
        </section>

        {/* Administración financiera */}
        <section className="mt-9">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-white">
              Administración financiera
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Gestiona y analiza los movimientos de tu negocio.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <AccesoFinanzas
              to="/finanzas/gastos"
              icon={Wallet}
              titulo="Gastos"
              descripcion="Controla tus gastos operativos."
              valor={`${formatMXN(r.gastos)} este periodo`}
            />

            <AccesoFinanzas
              to="/finanzas/publicidad"
              icon={Megaphone}
              titulo="Publicidad"
              descripcion="Mide tu inversión en anuncios."
              valor={`${formatMXN(r.publicidad)} este periodo`}
            />

            <AccesoFinanzas
              to="/finanzas/flujo"
              icon={ArrowLeftRight}
              titulo="Flujo de efectivo"
              descripcion="Lo que realmente entra y sale."
            />

            <AccesoFinanzas
              to="/finanzas/rentabilidad"
              icon={TrendingUp}
              titulo="Rentabilidad"
              descripcion="Analiza productos y canales."
            />
          </div>
        </section>

        {/* Nota */}
        <div className="mt-6 flex items-start gap-2 rounded-xl border border-white/[0.08] bg-[#202432] p-3.5">
          <ShoppingCart className="mt-0.5 size-4 shrink-0 text-slate-500" />

          <p className="text-xs leading-relaxed text-slate-400">
            Recuerda: las compras de mercancía representan inversión en
            inventario, no un gasto operativo. Para conocer tu dinero
            realmente disponible, consulta Flujo de efectivo.
          </p>
        </div>
      </div>
    </div>
  )
}
