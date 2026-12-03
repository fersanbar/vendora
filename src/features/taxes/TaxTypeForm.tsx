
import { useState, type ChangeEvent, type FormEvent } from 'react'
import {
  Loader2,
  Trash2,
  ReceiptText,
  Percent,
  Archive,
  RotateCcw,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Label } from '@/components/ui/label'
import { Campo } from '@/components/Campo'
import type { LocalTaxType } from '@/lib/db'
import { parsePorcentaje } from '@/lib/money'
import { useSync } from '@/features/sync/useSync'
import { deleteTaxType, saveTaxType, setTaxTypeActive } from './taxes.repo'

export function TaxTypeForm({
  tipo,
  onDone,
}: {
  tipo: LocalTaxType | null
  onDone: () => void
}) {
  const { db, syncNow } = useSync()
  const [nombre, setNombre] = useState(tipo?.nombre ?? '')
  const [clave, setClave] = useState<LocalTaxType['clave']>(
    tipo?.clave ?? 'otro',
  )
  const [tasa, setTasa] = useState(
    tipo && tipo.tasa_pct !== null ? String(tipo.tasa_pct) : '',
  )
  const [guardando, setGuardando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function guardar(e: FormEvent) {
    e.preventDefault()
    const n = nombre.trim()

    if (!n) {
      setError('El nombre es obligatorio.')
      return
    }

    const tasaN = tasa.trim() === '' ? null : parsePorcentaje(tasa)

    if (tasa.trim() !== '' && tasaN === null) {
      setError('La tasa debe estar entre 0 y 100, con máximo 3 decimales.')
      return
    }

    setGuardando(true)
    setError(null)

    try {
      await saveTaxType(db, { nombre: n, clave, tasa_pct: tasaN }, tipo?.id)
      onDone()
      void syncNow()
    } catch (err) {
      setError(
        err instanceof Error && err.message === 'NOMBRE_DUPLICADO'
          ? 'Ya tienes un impuesto con ese nombre.'
          : 'No se pudo guardar el impuesto.',
      )
      setGuardando(false)
    }
  }

  async function alternarArchivo() {
    if (!tipo) return
    await setTaxTypeActive(db, tipo.id, !tipo.activo)
    onDone()
    void syncNow()
  }

  async function eliminar() {
    if (!tipo) return

    try {
      await deleteTaxType(db, tipo.id)
      onDone()
      void syncNow()
    } catch (err) {
      setError(
        err instanceof Error && err.message === 'TIPO_EN_USO'
          ? 'Este impuesto ya tiene registros. Déjalo archivado para conservar tu historial.'
          : 'No se pudo eliminar el impuesto.',
      )
      setConfirmando(false)
    }
  }

  return (
    <div className="max-h-[85dvh] overflow-y-auto bg-[#171923] text-[#E9ECF4]">
      <DrawerHeader className="text-left">
        <div className="mb-2 flex items-center gap-2">
          <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#172554] to-[#6336a9] text-white shadow-lg shadow-indigo-950/20">
            <ReceiptText size={20} />
          </div>

          <span className="text-xs font-bold tracking-[0.16em] text-violet-400">
            VENDORA · CONFIGURACIÓN
          </span>
        </div>

        <DrawerTitle className="text-xl font-bold tracking-tight text-[#E9ECF4]">
          {tipo ? 'Editar impuesto' : 'Nuevo tipo de impuesto'}
        </DrawerTitle>

        <DrawerDescription className="leading-relaxed text-slate-400">
          Configura el nombre, tipo y tasa de referencia del impuesto.
        </DrawerDescription>
      </DrawerHeader>

      <form onSubmit={guardar} className="space-y-5 px-4 pb-7">
        {/* Nombre */}
        <div className="space-y-2">
          <Campo
            id="nombre"
            label="Nombre"
            value={nombre}
            onChange={setNombre}
            maxLength={60}
          />
        </div>

        {/* Tipo */}
        <div className="space-y-2">
          <Label
            htmlFor="clave"
            className="text-sm font-semibold text-slate-300"
          >
            Tipo de impuesto
          </Label>

          <select
            id="clave"
            value={clave}
            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
              setClave(e.target.value as LocalTaxType['clave'])
            }
            className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#202432] px-3 text-sm text-[#E9ECF4] outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
          >
            <option value="iva" className="bg-[#202432]">IVA</option>
            <option value="isr" className="bg-[#202432]">ISR</option>
            <option value="otro" className="bg-[#202432]">Otro</option>
          </select>
        </div>

        {/* Tasa */}
        <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#202432] p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10 text-violet-400">
              <Percent size={19} />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#E9ECF4]">
                Tasa de referencia
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Valor porcentual opcional
              </p>
            </div>
          </div>

          <Campo
            id="tasa"
            label="Tasa de referencia (%) opcional"
            value={tasa}
            onChange={setTasa}
            maxLength={7}
            inputMode="decimal"
          />

          <p className="text-xs leading-relaxed text-slate-500">
            La tasa es solo una referencia; tú decides el porcentaje que deseas
            registrar.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-400/15 bg-rose-500/10 p-3 text-sm text-rose-300"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Guardar */}
        <Button
          type="submit"
          disabled={guardando}
          className="h-12 w-full rounded-xl bg-gradient-to-r from-[#172554] via-[#202f69] to-[#6336a9] font-semibold text-white shadow-lg shadow-indigo-950/20 transition hover:opacity-90"
        >
          {guardando && (
            <Loader2 className="mr-2 size-4 animate-spin" />
          )}
          Guardar
        </Button>

        {/* Archivar / restaurar */}
        {tipo && (
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl border-white/[0.1] bg-white/[0.03] font-medium text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.06] hover:text-[#E9ECF4]"
            onClick={alternarArchivo}
          >
            {tipo.activo ? (
              <>
                <Archive className="mr-2 size-4" />
                Archivar impuesto
              </>
            ) : (
              <>
                <RotateCcw className="mr-2 size-4" />
                Restaurar impuesto
              </>
            )}
          </Button>
        )}

        {/* Eliminar */}
        {tipo &&
          (confirmando ? (
            <div className="space-y-3 rounded-2xl border border-rose-400/15 bg-rose-500/[0.07] p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-400" />

                <div>
                  <p className="text-sm font-semibold text-rose-300">
                    ¿Eliminar este impuesto?
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-rose-300/70">
                    Esta acción no se puede deshacer. Si tiene registros
                    asociados, no podrá eliminarse.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 flex-1 rounded-xl border-white/[0.1] bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                  onClick={() => setConfirmando(false)}
                >
                  Cancelar
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  className="h-11 flex-1 rounded-xl"
                  onClick={eliminar}
                >
                  <Trash2 className="mr-2 size-4" />
                  Sí, eliminar
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="h-11 w-full rounded-xl text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
              onClick={() => setConfirmando(true)}
            >
              <Trash2 className="mr-2 size-4" />
              Eliminar impuesto
            </Button>
          ))}
      </form>
    </div>
  )
}
