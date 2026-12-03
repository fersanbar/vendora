
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Clock,
  TrendingUp,
  TrendingDown,
  CircleHelp,
  ShoppingCart,
  ReceiptText,
  Megaphone,
  ArrowLeftRight,
  Info,
} from 'lucide-react'

import { NavegadorMes } from '@/components/NavegadorMes'
import { periodoActual } from '@/lib/dates'
import { formatMXN } from '@/lib/money'
import { SyncStatus } from '@/features/sync/SyncStatus'
import { flujoDelMes, resumenDelMes } from './calculos'
import { useDatosFinancieros } from './useDatosFinancieros'

function Linea({
  etiqueta,
  valor,
  clase = '',
  icon: Icon,
}: {
  etiqueta: string
  valor: string
  clase?: string
  icon?: typeof Wallet
}) {
  return (
    <div className={`flex items-center justify-between gap-3 py-3 ${clase}`}>
      <span className="flex min-w-0 items-center gap-2 text-sm text-slate-400">
        {Icon && <Icon className="size-4 shrink-0 text-slate-500" />}
        {etiqueta}
      </span>

      <span className="shrink-0 text-sm font-medium tabular-nums text-[#E9ECF4]">
        {valor}
      </span>
    </div>
  )
}

export function FlujoPage() {
  const datos = useDatosFinancieros()
  const [periodo, setPeriodo] = useState(periodoActual())

  if (datos === undefined) {
    return (
      <div className="min-h-full bg-[#171923] px-4 py-6 text-[#E9ECF4] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1600px] space-y-5">
          <div className="h-6 w-24 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-14 w-72 animate-pulse rounded-xl bg-white/[0.06]" />
          <div className="h-12 animate-pulse rounded-xl bg-[#202432]" />
          <div className="h-48 animate-pulse rounded-3xl bg-[#202432]" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-32 animate-pulse rounded-2xl bg-[#202432]" />
            <div className="h-32 animate-pulse rounded-2xl bg-[#202432]" />
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-[#202432]" />
        </div>
      </div>
    )
  }

  const f = flujoDelMes(datos, periodo)
  const r = resumenDelMes(datos, periodo)

  const color = (n: number) =>
    n < 0 ? 'text-rose-400' : 'text-emerald-400'

  const flujoPositivo = f.flujoNeto >= 0

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-10 pt-5 text-[#E9ECF4] sm:px-6 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Navegación */}
        <Link
          to="/finanzas"
          className="mb-5 inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-violet-300"
        >
          <ChevronLeft className="size-4" />
          Finanzas
        </Link>

        {/* Encabezado */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
              <ArrowLeftRight className="size-5" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Flujo de efectivo
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Controla el dinero que entra y sale de tu negocio.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#202432] p-2">
            <SyncStatus />
          </div>
        </header>

        {/* Periodo */}
        <section className="mb-6 rounded-2xl border border-white/[0.08] bg-[#202432] p-3 shadow-sm sm:p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
              <Clock className="size-4" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#E9ECF4]">
                Periodo de análisis
              </h2>
              <p className="text-xs text-slate-500">
                Selecciona el mes que deseas consultar.
              </p>
            </div>
          </div>

          <NavegadorMes periodo={periodo} onChange={setPeriodo} />
        </section>

        {/* Flujo principal */}
        <section className="relative mb-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#172554] via-[#202f69] to-[#6336a9] p-5 text-white shadow-lg shadow-indigo-950/10 sm:p-7">
          <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-8 size-40 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 size-48 rounded-full bg-white/5 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-white/10">
                <Wallet className="size-[18px] text-white/80" />
              </div>

              <div>
                <p className="text-sm font-medium text-white/75">
                  Flujo neto del mes
                </p>
                <p className="mt-0.5 text-xs text-white/50">
                  Entradas menos salidas de dinero
                </p>
              </div>
            </div>

            <p
              className={`mt-4 break-words text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                flujoPositivo ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {formatMXN(f.flujoNeto)}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  flujoPositivo
                    ? 'bg-emerald-400/15 text-emerald-200'
                    : 'bg-rose-400/15 text-rose-200'
                }`}
              >
                {flujoPositivo ? (
                  <TrendingUp className="size-3.5" />
                ) : (
                  <TrendingDown className="size-3.5" />
                )}
                {flujoPositivo ? 'Flujo positivo' : 'Flujo negativo'}
              </span>
            </div>
          </div>
        </section>

        {/* Entradas y salidas */}
        <section className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm transition hover:border-emerald-400/20 sm:p-5">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <ArrowDownLeft className="size-[18px]" />
              </div>

              <p className="text-xs font-medium text-slate-400 sm:text-sm">
                Entradas
              </p>
            </div>

            <p className="mt-3 break-words text-lg font-bold tabular-nums text-emerald-400 sm:text-xl">
              {formatMXN(f.entradas)}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Ventas liberadas
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm transition hover:border-rose-400/20 sm:p-5">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                <ArrowUpRight className="size-[18px]" />
              </div>

              <p className="text-xs font-medium text-slate-400 sm:text-sm">
                Salidas
              </p>
            </div>

            <p className="mt-3 break-words text-lg font-bold tabular-nums text-rose-400 sm:text-xl">
              {formatMXN(f.salidas)}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Compras y operaciones
            </p>
          </div>
        </section>

        {/* Desglose */}
        <section className="mb-6 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm sm:p-5 lg:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#E9ECF4]">
                Desglose de movimientos
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Entradas y salidas registradas durante el mes.
              </p>
            </div>

            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <ReceiptText className="size-[18px]" />
            </div>
          </div>

          <div className="rounded-xl border border-emerald-400/15 bg-emerald-500/[0.08] px-3 py-1">
            <Linea
              etiqueta="Ventas liberadas"
              valor={formatMXN(f.entradas)}
              clase="font-semibold"
              icon={ArrowDownLeft}
            />
          </div>

          <div className="my-4 border-t border-white/[0.07]" />

          <div className="divide-y divide-white/[0.06]">
            <Linea
              etiqueta="Compras de mercancía"
              valor={`−${formatMXN(f.compras)}`}
              icon={ShoppingCart}
            />

            <Linea
              etiqueta="Gastos operativos"
              valor={`−${formatMXN(f.gastos)}`}
              icon={ReceiptText}
            />

            <Linea
              etiqueta="Publicidad"
              valor={`−${formatMXN(f.publicidad)}`}
              icon={Megaphone}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-rose-500/[0.08] px-3 py-3">
            <span className="text-sm font-semibold text-[#E9ECF4]">
              Total de salidas
            </span>

            <span className="text-sm font-bold tabular-nums text-rose-400">
              −{formatMXN(f.salidas)}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#171923] px-3 py-3">
            <span className="text-sm font-semibold text-[#E9ECF4]">
              Flujo neto del mes
            </span>

            <span className={`text-base font-bold tabular-nums ${color(f.flujoNeto)}`}>
              {formatMXN(f.flujoNeto)}
            </span>
          </div>
        </section>

        {/* Indicadores adicionales */}
        <section className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <TrendingUp className="size-[18px]" />
              </div>

              <p className="text-xs font-medium text-slate-400 sm:text-sm">
                Flujo acumulado
              </p>
            </div>

            <p className={`mt-3 break-words text-lg font-bold tabular-nums sm:text-xl ${color(f.acumulado)}`}>
              {formatMXN(f.acumulado)}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Hasta fin de este mes
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                <Clock className="size-[18px]" />
              </div>

              <p className="text-xs font-medium text-slate-400 sm:text-sm">
                Pendiente de liberar
              </p>
            </div>

            <p className="mt-3 break-words text-lg font-bold tabular-nums text-[#E9ECF4] sm:text-xl">
              {formatMXN(f.pendiente)}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Saldo pendiente hoy
            </p>
          </div>
        </section>

        {/* Utilidad vs efectivo */}
        <section className="mb-6 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm sm:p-5 lg:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <CircleHelp className="size-[18px]" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#E9ECF4]">
                Utilidad no es efectivo
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Dos indicadores diferentes de tu negocio.
              </p>
            </div>
          </div>

          <div className="divide-y divide-white/[0.06]">
            <Linea
              etiqueta="Utilidad neta del mes"
              valor={formatMXN(r.utilidadNeta)}
              clase="font-semibold"
            />

            <Linea
              etiqueta="Flujo del mes"
              valor={formatMXN(f.flujoNeto)}
              clase="font-semibold"
            />
          </div>

          <div className="mt-4 rounded-xl border border-violet-400/10 bg-violet-500/[0.06] p-3">
            <p className="text-xs leading-relaxed text-slate-300">
              Pueden diferir porque la mercancía que compras y aún no vendes
              sale como efectivo, pero no como costo. Además, las ventas por
              liberar cuentan en la utilidad, pero todavía no entran al flujo.
            </p>
          </div>
        </section>

        {/* Nota contable */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-400/15 bg-amber-500/[0.07] p-4">
          <Info className="mt-0.5 size-4 shrink-0 text-amber-400" />

          <div>
            <p className="text-xs font-semibold text-amber-300">
              Nota contable
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Las compras se cuentan el día que las registras, incluso si las
              pagas con tarjeta de crédito. El acumulado parte de cuando
              empezaste a registrar: no representa el saldo de tu banco.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
