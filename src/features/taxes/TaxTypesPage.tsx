
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ChevronLeft,
  Plus,
  ReceiptText,
  Percent,
  Archive,
  ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent } from '@/components/ui/drawer'
import type { LocalTaxType } from '@/lib/db'
import { SyncStatus } from '@/features/sync/SyncStatus'
import { useSync } from '@/features/sync/useSync'
import { TaxTypeForm } from './TaxTypeForm'
import { IvaGeneralCard } from './IvaGeneralCard'

export function TaxTypesPage() {
  const { db } = useSync()
  const [abierto, setAbierto] = useState(false)
  const [seleccionado, setSeleccionado] = useState<LocalTaxType | null>(null)

  const tipos = useLiveQuery(
    async () =>
      (await db.tax_types.toArray())
        .filter((t) => t.deleted_at === null)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    [db],
  )

  function abrir(t: LocalTaxType | null) {
    setSeleccionado(t)
    setAbierto(true)
  }

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Encabezado */}
        <Link
          to="/mas"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-violet-400"
        >
          <ChevronLeft className="size-4" />
          Más opciones
        </Link>

        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#172554] to-[#6336a9] text-white shadow-lg shadow-indigo-950/20">
              <ReceiptText size={22} />
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.18em] text-violet-400">
                VENDORA
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-[#E9ECF4] sm:text-3xl">
                Impuestos
              </h1>
            </div>
          </div>

          <SyncStatus />
        </div>

        <p className="mb-7 max-w-2xl text-sm leading-relaxed text-slate-400">
          Administra tus tipos de impuesto y asigna las tasas correspondientes
          a tus productos al publicarlos en cada canal.
        </p>

        {/* IVA general */}
        <section className="mb-8">
          <IvaGeneralCard />
        </section>

        {/* Tipos de impuesto */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#E9ECF4]">
                Tipos de impuesto
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Tasas configuradas en tu cuenta
              </p>
            </div>

            {tipos && (
              <span className="shrink-0 rounded-full border border-violet-400/15 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-400">
                {tipos.length} {tipos.length === 1 ? 'tipo' : 'tipos'}
              </span>
            )}
          </div>

          <div className="space-y-3">
            {/* Cargando */}
            {tipos === undefined && (
              <>
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-[82px] animate-pulse rounded-2xl border border-white/[0.06] bg-[#202432]"
                  />
                ))}
              </>
            )}

            {/* Sin impuestos */}
            {tipos && tipos.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#202432] px-5 py-12 text-center">
                <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border border-violet-400/10 bg-violet-500/10 text-violet-400">
                  <Percent size={25} />
                </div>

                <h3 className="font-semibold text-[#E9ECF4]">
                  Aún no hay impuestos
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
                  Si acabas de actualizar, conéctate a internet para descargar
                  IVA e ISR, o crea tu primer tipo de impuesto.
                </p>

                <Button
                  onClick={() => abrir(null)}
                  className="mt-5 rounded-xl bg-gradient-to-r from-[#172554] via-[#202f69] to-[#6336a9] text-white shadow-lg shadow-indigo-950/20 hover:opacity-90"
                >
                  <Plus className="mr-2 size-4" />
                  Crear impuesto
                </Button>
              </div>
            )}

            {/* Lista de impuestos */}
            {tipos?.map((t) => (
              <button
                key={t.id}
                onClick={() => abrir(t)}
                className={`group flex min-h-[82px] w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#202432] px-4 py-3.5 text-left transition hover:border-violet-400/30 hover:bg-[#252a3a] ${
                  t.activo ? '' : 'opacity-60'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                      t.activo
                        ? 'border border-violet-400/10 bg-violet-500/10 text-violet-400'
                        : 'border border-white/[0.05] bg-white/[0.04] text-slate-500'
                    }`}
                  >
                    {t.activo ? (
                      <Percent size={20} />
                    ) : (
                      <Archive size={19} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#E9ECF4]">
                      {t.nombre}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {t.activo ? 'Impuesto activo' : 'Archivado'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      t.activo
                        ? 'border border-emerald-400/10 bg-emerald-500/10 text-emerald-400'
                        : 'border border-white/[0.05] bg-white/[0.05] text-slate-500'
                    }`}
                  >
                    {t.activo
                      ? t.tasa_pct !== null
                        ? `${t.tasa_pct}%`
                        : 'Sin tasa'
                      : 'Archivado'}
                  </span>

                  <ChevronRight className="size-4 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-violet-400" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Botón agregar */}
        <Button
          onClick={() => abrir(null)}
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-20 size-14 rounded-2xl bg-gradient-to-r from-[#172554] to-[#6336a9] text-white shadow-lg shadow-indigo-950/30 transition hover:scale-105 hover:opacity-95 sm:right-6"
          aria-label="Agregar tipo de impuesto"
        >
          <Plus className="size-6" />
        </Button>

        {/* Formulario */}
        <Drawer open={abierto} onOpenChange={setAbierto}>
          <DrawerContent>
            <TaxTypeForm
              key={seleccionado?.id ?? 'nuevo'}
              tipo={seleccionado}
              onDone={() => setAbierto(false)}
            />
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  )
}
