
import { useState } from 'react'
import {
  Loader2,
  Percent,
  Info,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Campo } from '@/components/Campo'
import { parsePorcentaje } from '@/lib/money'
import { useSync } from '@/features/sync/useSync'
import { saveIvaGeneral } from './taxes.repo'
import { useIvaGeneral } from './useIvaGeneral'

export function IvaGeneralCard() {
  const { db, syncNow } = useSync()
  const ivaGeneral = useIvaGeneral()
  const [edit, setEdit] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null)
  const valor = edit ?? String(ivaGeneral)

  async function guardar() {
    const n = valor.trim() === '' ? null : parsePorcentaje(valor)

    if (n === null) {
      setMsg({
        ok: false,
        texto: 'Debe estar entre 0 y 100, con máximo 3 decimales.',
      })
      return
    }

    setGuardando(true)

    try {
      await saveIvaGeneral(db, n)
      setEdit(null)
      setMsg({ ok: true, texto: 'Guardado' })
      void syncNow()
    } catch (err) {
      setMsg({
        ok: false,
        texto:
          err instanceof Error && err.message === 'PERFIL_NO_DESCARGADO'
            ? 'Conéctate a internet una vez para cargar tu perfil.'
            : 'No se pudo guardar.',
      })
    }

    setGuardando(false)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#202432]">
      {/* Encabezado */}
      <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-4 sm:px-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10 text-violet-400">
          <Percent size={20} />
        </div>

        <div className="min-w-0">
          <p className="font-bold text-[#E9ECF4]">
            IVA general
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Configuración fiscal de tu cuenta
          </p>
        </div>

        <div className="ml-auto shrink-0 rounded-lg border border-violet-400/10 bg-violet-500/10 px-2.5 py-1">
          <span className="text-xs font-semibold text-violet-400">
            General
          </span>
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {/* Información */}
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-400/10 bg-blue-500/[0.06] p-3.5">
          <Info className="mt-0.5 size-4 shrink-0 text-blue-400" />

          <p className="text-xs leading-relaxed text-slate-400">
            Base de cálculo: todos los impuestos se sacan sobre el precio ÷
            (1 + este %). Cada impuesto usa luego su propia tasa.
          </p>
        </div>

        {/* Campo y botón */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <Campo
              id="iva-general"
              label="Porcentaje (%)"
              value={valor}
              onChange={(v) => {
                setEdit(v)
                setMsg(null)
              }}
              maxLength={7}
              inputMode="decimal"
            />
          </div>

          <Button
            onClick={() => void guardar()}
            disabled={guardando || edit === null}
            className="h-11 w-full shrink-0 rounded-xl bg-gradient-to-r from-[#172554] via-[#202f69] to-[#6336a9] px-5 font-semibold text-white shadow-lg shadow-indigo-950/20 transition hover:opacity-90 disabled:opacity-40 sm:w-auto"
          >
            {guardando && (
              <Loader2 className="mr-2 size-4 animate-spin" />
            )}
            Guardar
          </Button>
        </div>

        {/* Mensaje */}
        {msg && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border p-3 text-sm ${
              msg.ok
                ? 'border-emerald-400/10 bg-emerald-500/10 text-emerald-400'
                : 'border-rose-400/10 bg-rose-500/10 text-rose-400'
            }`}
          >
            {msg.ok ? (
              <CheckCircle2 className="size-4 shrink-0" />
            ) : (
              <AlertCircle className="size-4 shrink-0" />
            )}

            {msg.texto}
          </div>
        )}
      </div>
    </div>
  )
}
