
import { useState, type ChangeEvent } from 'react'
import {
  Loader2,
  Trash2,
  ReceiptText,
  Wallet,
  Tag,
  CreditCard,
  Info,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Campo } from '@/components/Campo'
import type {
  LocalExpense,
  LocalExpenseCategory,
} from '@/lib/db'
import { hoyLocal } from '@/lib/dates'
import { parseMonto } from '@/lib/money'
import { METODOS_PAGO } from '@/features/purchases/metodos'
import { useSync } from '@/features/sync/useSync'
import { deleteExpense, saveExpense } from './expenses.repo'

const FECHA = /^\d{4}-\d{2}-\d{2}$/

interface Props {
  gasto: LocalExpense | null
  categorias: LocalExpenseCategory[]
  onDone: () => void
}

const selectClass =
  'h-11 w-full rounded-xl border border-white/[0.10] bg-[#171923] px-3 text-sm text-[#E9ECF4] shadow-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20'

export function ExpenseForm({
  gasto,
  categorias,
  onDone,
}: Props) {
  const { db, syncNow } = useSync()

  const [fecha, setFecha] = useState(gasto?.fecha ?? hoyLocal())
  const [monto, setMonto] = useState(
    gasto ? String(gasto.monto) : '',
  )
  const [categoriaId, setCategoriaId] = useState(
    gasto?.category_id ?? '',
  )
  const [metodo, setMetodo] = useState<
    LocalExpense['metodo_pago']
  >(gasto?.metodo_pago ?? 'efectivo')
  const [concepto, setConcepto] = useState(gasto?.concepto ?? '')
  const [notas, setNotas] = useState(gasto?.notas ?? '')
  const [guardando, setGuardando] = useState(false)
  const [eliminando, setEliminando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const opciones = categorias
    .filter((c) => c.activo || c.id === gasto?.category_id)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

  async function guardar() {
    const montoN = parseMonto(monto)

    if (!FECHA.test(fecha)) {
      setError('Elige la fecha del gasto.')
      return
    }

    if (montoN === null || montoN <= 0) {
      setError(
        'Captura un monto mayor a 0, con máximo 2 decimales.',
      )
      return
    }

    setGuardando(true)
    setError(null)

    try {
      await saveExpense(
        db,
        {
          category_id: categoriaId === '' ? null : categoriaId,
          fecha,
          monto: montoN,
          metodo_pago: metodo,
          concepto: concepto.trim() === '' ? null : concepto.trim(),
          notas: notas.trim() === '' ? null : notas.trim(),
        },
        gasto?.id,
      )

      onDone()
      void syncNow()
    } catch {
      setError('No se pudo guardar el gasto.')
      setGuardando(false)
    }
  }

  async function eliminar() {
    if (!gasto || eliminando) return

    setEliminando(true)
    setError(null)

    try {
      await deleteExpense(db, gasto.id)
      onDone()
      void syncNow()
    } catch {
      setError('No se pudo eliminar el gasto.')
      setEliminando(false)
    }
  }

  return (
    <div className="bg-[#202432] text-[#E9ECF4]">
      {/* Encabezado */}
      <div className="border-b border-white/[0.08] px-5 pb-5 pt-5 sm:px-7">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
            <ReceiptText className="size-5" />
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-400">
              VENDORA
            </p>
          </div>
        </div>

        <DialogTitle className="text-xl font-bold tracking-tight text-[#E9ECF4]">
          {gasto ? 'Editar gasto' : 'Nuevo gasto'}
        </DialogTitle>

        <DialogDescription className="mt-1 text-sm leading-relaxed text-slate-400">
          Registra los gastos operativos de tu negocio y mantén tus
          finanzas organizadas.
        </DialogDescription>
      </div>

      <div className="space-y-5 px-5 pb-6 pt-5 sm:px-7">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Columna izquierda */}
          <div className="space-y-5">
            {/* Información del gasto */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Wallet className="size-4 text-violet-400" />
                <h3 className="text-sm font-bold text-[#E9ECF4]">
                  Información del gasto
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Campo
                  id="fecha"
                  label="Fecha"
                  type="date"
                  value={fecha}
                  onChange={setFecha}
                  maxLength={10}
                />

                <Campo
                  id="monto"
                  label="Monto (MXN)"
                  value={monto}
                  onChange={setMonto}
                  maxLength={13}
                  inputMode="decimal"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="concepto"
                  className="text-sm font-semibold text-slate-300"
                >
                  Concepto (opcional)
                </Label>

                <Campo
                  id="concepto"
                  label=""
                  value={concepto}
                  onChange={setConcepto}
                  maxLength={120}
                />
              </div>
            </section>

            {/* Clasificación */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Tag className="size-4 text-violet-400" />
                <h3 className="text-sm font-bold text-[#E9ECF4]">
                  Clasificación
                </h3>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="categoria"
                  className="text-sm font-semibold text-slate-300"
                >
                  Categoría
                </Label>

                <select
                  id="categoria"
                  value={categoriaId}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                    setCategoriaId(e.target.value)
                  }
                  className={selectClass}
                >
                  <option value="">Sin categoría</option>

                  {opciones.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="metodo"
                  className="text-sm font-semibold text-slate-300"
                >
                  Método de pago
                </Label>

                <div className="relative">
                  <CreditCard className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

                  <select
                    id="metodo"
                    value={metodo}
                    onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                      setMetodo(
                        e.target.value as LocalExpense['metodo_pago'],
                      )
                    }
                    className={`${selectClass} pl-10`}
                  >
                    {METODOS_PAGO.map((m) => (
                      <option key={m.valor} value={m.valor}>
                        {m.etiqueta}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          </div>

          {/* Columna derecha */}
          <div className="space-y-5">
            {/* Notas */}
            <section className="space-y-2">
              <Label
                htmlFor="notas"
                className="text-sm font-semibold text-slate-300"
              >
                Notas adicionales (opcional)
              </Label>

              <Campo
                id="notas"
                label=""
                value={notas}
                onChange={setNotas}
                maxLength={1000}
              />
            </section>

            {/* Información */}
            <div className="flex items-start gap-2 rounded-xl border border-white/[0.08] bg-[#171923] p-3">
              <Info className="mt-0.5 size-4 shrink-0 text-violet-400" />
              <p className="text-xs leading-relaxed text-slate-400">
                Los gastos operativos se registran aquí. Las compras de
                mercancía para reventa deben registrarse en la sección
                Compras para mantener separado el costo del inventario.
              </p>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            {error}
          </p>
        )}

        {/* Acciones */}
        <div className="space-y-3 border-t border-white/[0.08] pt-5">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {gasto ? (
              confirmando ? (
                <div className="flex flex-1 flex-col gap-2 rounded-xl border border-rose-400/20 bg-rose-500/[0.08] p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-rose-300">
                      ¿Eliminar este gasto?
                    </p>
                    <p className="text-xs text-slate-400">
                      Esta acción eliminará el registro de tus gastos.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9 flex-1 border-white/[0.12] bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white sm:flex-none"
                      disabled={eliminando}
                      onClick={() => setConfirmando(false)}
                    >
                      Cancelar
                    </Button>

                    <Button
                      type="button"
                      variant="destructive"
                      className="h-9 flex-1 sm:flex-none"
                      disabled={eliminando}
                      onClick={() => void eliminar()}
                    >
                      {eliminando ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        'Sí, eliminar'
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 text-sm font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                  disabled={guardando}
                  onClick={() => setConfirmando(true)}
                >
                  <Trash2 className="mr-2 size-4" />
                  Eliminar gasto
                </Button>
              )
            ) : (
              <div />
            )}

            <Button
              type="button"
              onClick={() => void guardar()}
              disabled={guardando || eliminando}
              className="h-11 w-full rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white shadow-md shadow-black/20 transition hover:bg-violet-500 sm:w-auto sm:min-w-48"
            >
              {guardando ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                gasto ? 'Guardar cambios' : 'Registrar gasto'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
