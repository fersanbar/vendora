
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { etiquetaPeriodo, moverPeriodo } from '@/lib/dates'

export function NavegadorMes({
  periodo,
  onChange,
}: {
  periodo: string
  onChange: (p: string) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onChange(moverPeriodo(periodo, -1))}
        aria-label="Mes anterior"
        className="flex size-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#171923] text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.05] hover:text-violet-300"
      >
        <ChevronLeft className="size-4" />
      </button>

      <p className="text-sm font-semibold capitalize text-[#E9ECF4]">
        {etiquetaPeriodo(periodo)}
      </p>

      <button
        type="button"
        onClick={() => onChange(moverPeriodo(periodo, 1))}
        aria-label="Mes siguiente"
        className="flex size-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#171923] text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.05] hover:text-violet-300"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  )
}
