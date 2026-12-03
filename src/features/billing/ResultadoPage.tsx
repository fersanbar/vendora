
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck, Loader2, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { sincronizarSuscripcion } from './billing.service'
import { useSuscripcion } from './useSuscripcion'

type Fase = 'verificando' | 'activa' | 'pendiente' | 'error'

export function ResultadoPage() {
  const { refrescar } = useSuscripcion()
  const [fase, setFase] = useState<Fase>('verificando')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let cancelado = false

    async function verificar() {
      // El aviso de Mercado Pago puede tardar: se consulta directamente unas cuantas veces
      for (let i = 0; i < 5; i++) {
        try {
          const r = await sincronizarSuscripcion()
          if (cancelado) return
          if (r.estado === 'activa') {
            await refrescar()
            if (!cancelado) setFase('activa')
            return
          }
        } catch {
          if (!cancelado) setFase('error')
          return
        }
        await new Promise((resolver) => setTimeout(resolver, 3000))
        if (cancelado) return
      }
      setFase('pendiente')
    }

    void verificar()
    return () => {
      cancelado = true
    }
  }, [refrescar, intento])

  function reintentar() {
    setFase('verificando')
    setIntento((n) => n + 1)
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#171923] px-6 py-10 text-center text-[#E9ECF4]">
      <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-white/[0.08] bg-[#202432] p-7 shadow-xl shadow-black/20 sm:p-8">
        {fase === 'verificando' && (
          <>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-violet-500/10">
              <Loader2 className="size-8 animate-spin text-violet-400" />
            </div>
            <h1 className="mt-5 text-xl font-semibold">
              Verificando tu suscripción…
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Esto toma unos segundos.
            </p>
          </>
        )}

        {fase === 'activa' && (
          <>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10">
              <CircleCheck className="size-10 text-emerald-400" />
            </div>
            <h1 className="mt-5 text-xl font-semibold">
              ¡Listo! Tu suscripción está activa.
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Ya puedes usar VENDORA.
            </p>
            <Link
              to="/inicio"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-violet-600 px-6 font-medium text-white transition-colors hover:bg-violet-500"
            >
              Ir a VENDORA
            </Link>
          </>
        )}

        {(fase === 'pendiente' || fase === 'error') && (
          <>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-amber-500/10">
              <TriangleAlert className="size-10 text-amber-400" />
            </div>
            <h1 className="mt-5 text-xl font-semibold">
              {fase === 'pendiente'
                ? 'Todavía no vemos tu pago'
                : 'No pudimos verificarlo'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Si ya terminaste el registro en Mercado Pago puede tardar unos minutos. Si lo cancelaste, puedes volver a intentarlo.
            </p>
            <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
              <Button
                variant="outline"
                className="h-11 flex-1 border-white/[0.12] bg-white/[0.03] text-[#E9ECF4] hover:bg-white/[0.08] hover:text-white"
                onClick={reintentar}
              >
                Verificar de nuevo
              </Button>
              <Link
                to="/suscripcion"
                className="inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                Volver
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
