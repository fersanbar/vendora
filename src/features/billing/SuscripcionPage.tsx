
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  ChevronLeft,
  Loader2,
  CreditCard,
  ShieldCheck,
  CalendarDays,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Campo } from '@/components/Campo'
import { PLAN } from '@/config/plan'
import { useAuth } from '@/features/auth/useAuth'
import { formatearFechaIso } from '@/lib/dates'
import { enPrueba, tieneAcceso } from '@/lib/suscripcion'
import { cancelarSuscripcion, crearSuscripcion } from './billing.service'
import { useSuscripcion } from './useSuscripcion'

export function SuscripcionPage() {
  const { user, signOut } = useAuth()
  const { suscripcion, refrescar } = useSuscripcion()
  const [correo, setCorreo] = useState(user?.email ?? '')
  const [trabajando, setTrabajando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const acceso = tieneAcceso(suscripcion)
  const estado = suscripcion?.estado ?? null
  const prueba = enPrueba(suscripcion)
  const puedeSuscribirse =
    estado === null ||
    estado === 'pendiente' ||
    estado === 'pausada' ||
    estado === 'cancelada'
  const conPrueba = estado === null || estado === 'pendiente'

  async function iniciar() {
    setTrabajando(true)
    setError(null)

    try {
      const { url } = await crearSuscripcion(correo.trim())
      window.location.assign(url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar el pago.')
      setTrabajando(false)
    }
  }

  async function cancelar() {
    setTrabajando(true)
    setError(null)

    try {
      await cancelarSuscripcion()
      await refrescar()
      setConfirmando(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cancelar.')
    }

    setTrabajando(false)
  }

  let titulo = 'Aún no tienes una suscripción'
  let detalle = `Prueba VENDORA gratis ${PLAN.diasPrueba} días.`

  if (estado === 'cortesia') {
    titulo = 'Acceso de cortesía'
    detalle = 'Tu cuenta tiene acceso completo.'
  } else if (estado === 'activa' && prueba) {
    titulo = 'Prueba gratis activa'
    detalle = suscripcion?.proximo_cobro
      ? `Termina el ${formatearFechaIso(suscripcion.proximo_cobro)}. Después se cobra $${PLAN.precioMxn} MXN al mes.`
      : `Después de la prueba se cobra $${PLAN.precioMxn} MXN al mes.`
  } else if (estado === 'activa') {
    titulo = 'Suscripción activa'
    detalle = suscripcion?.proximo_cobro
      ? `Próximo cobro: ${formatearFechaIso(suscripcion.proximo_cobro)}.`
      : `Se cobra $${PLAN.precioMxn} MXN al mes.`
  } else if (estado === 'cancelada') {
    titulo = 'Suscripción cancelada'
    detalle =
      acceso && suscripcion?.acceso_hasta
        ? `Conservas el acceso hasta el ${formatearFechaIso(suscripcion.acceso_hasta)}.`
        : 'Tu acceso terminó. Puedes volver a suscribirte.'
  } else if (estado === 'pausada') {
    titulo = 'Suscripción pausada'
    detalle =
      'Mercado Pago pausó los cobros. Revisa tu medio de pago o vuelve a suscribirte.'
  } else if (estado === 'pendiente') {
    titulo = 'Falta terminar el pago'
    detalle =
      'No vimos que completaras el registro de tu medio de pago en Mercado Pago.'
  }

  const colorEstado =
    estado === 'activa' || estado === 'cortesia'
      ? 'border-emerald-400/15 bg-emerald-500/[0.07]'
      : estado === 'cancelada' || estado === 'pausada'
        ? 'border-amber-400/15 bg-amber-500/[0.07]'
        : 'border-violet-400/15 bg-[#202432]'

  const iconoEstado =
    estado === 'activa' || estado === 'cortesia' ? (
      <Check className="size-5 text-emerald-400" />
    ) : estado === 'cancelada' || estado === 'pausada' ? (
      <CalendarDays className="size-5 text-amber-300" />
    ) : (
      <CreditCard className="size-5 text-violet-300" />
    )

  return (
    <div className="mx-auto min-h-dvh max-w-xl bg-[#171923] px-4 pb-10 pt-[calc(1rem+env(safe-area-inset-top))] text-[#E9ECF4]">
      {/* Navegación */}
      {acceso ? (
        <Link
          to="/mas"
          className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-violet-300"
        >
          <ChevronLeft className="size-4" />
          Más
        </Link>
      ) : (
        <div className="flex items-center justify-between">
          <p className="font-bold tracking-tight text-[#E9ECF4]">
            VENDORA
          </p>

          <button
            type="button"
            className="text-sm text-slate-400 underline underline-offset-4 transition hover:text-white"
            onClick={() => void signOut()}
          >
            Cerrar sesión
          </button>
        </div>
      )}

      {/* Encabezado */}
      <div className="mt-4">
        <div className="mb-2 flex size-10 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10 text-violet-300">
          <CreditCard className="size-5" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#E9ECF4]">
          Suscripción
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Administra tu plan y mantén tu negocio bajo control.
        </p>
      </div>

      {/* Estado de suscripción */}
      <div className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 ${colorEstado}`}>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
          {iconoEstado}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#E9ECF4]">
            {titulo}
          </p>

          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            {detalle}
          </p>
        </div>
      </div>

      {/* Plan */}
      {puedeSuscribirse && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-violet-400/15 bg-[#202432] shadow-lg shadow-black/10">
          {/* Encabezado del plan */}
          <div className="border-b border-white/[0.06] bg-gradient-to-br from-violet-500/[0.12] to-transparent p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-violet-300">
                  PLAN VENDORA
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Todo lo que necesitas para administrar tu negocio.
                </p>
              </div>

              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-500/10 text-violet-300">
                <CreditCard className="size-5" />
              </div>
            </div>

            <p className="mt-5 flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight text-[#E9ECF4]">
                ${PLAN.precioMxn}
              </span>

              <span className="text-sm text-slate-400">
                MXN al mes
              </span>
            </p>

            {conPrueba && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-400/15 bg-emerald-500/[0.08] px-3 py-2">
                <Check className="size-4 text-emerald-400" />

                <p className="text-xs font-semibold text-emerald-300">
                  {PLAN.diasPrueba} días gratis
                </p>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6">
            {/* Beneficios */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Incluido en tu plan
              </p>

              <ul className="space-y-3 text-sm">
                {[
                  'Todas las funciones',
                  'Funciona sin internet',
                  'Pago seguro con Mercado Pago',
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
                      <Check className="size-3 text-emerald-400" />
                    </span>

                    <span className="text-slate-300">{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Correo de Mercado Pago */}
            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-[#E9ECF4]">
                Correo de tu cuenta de Mercado Pago
              </label>

              <div className="rounded-xl border border-white/[0.08] bg-[#171923] p-3 [&_label]:text-slate-400 [&_input]:border-white/[0.08] [&_input]:bg-[#202432] [&_input]:text-[#E9ECF4] [&_input]:placeholder:text-slate-500 [&_input]:focus-visible:ring-violet-400/20">
                <Campo
                  id="correo-mp"
                  label="Correo electrónico"
                  value={correo}
                  onChange={setCorreo}
                  maxLength={254}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Utiliza el correo asociado a tu cuenta de Mercado Pago.
              </p>
            </div>

            {/* Botón de suscripción */}
            <Button
              className="mt-5 h-12 w-full rounded-xl bg-violet-600 font-semibold text-white shadow-sm shadow-violet-950/20 transition hover:bg-violet-500"
              disabled={trabajando}
              onClick={() => void iniciar()}
            >
              {trabajando && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}

              {conPrueba
                ? `Empezar ${PLAN.diasPrueba} días gratis`
                : 'Suscribirme'}
            </Button>

            {/* Información de pago */}
            <div className="mt-4 flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-slate-500" />

              <p className="text-xs leading-relaxed text-slate-500">
                Te llevaremos a Mercado Pago para registrar tu medio de pago.
                {conPrueba
                  ? ' No se cobra la mensualidad durante la prueba.'
                  : ''}{' '}
                Mercado Pago puede hacer un cargo mínimo de verificación de tu tarjeta.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cancelar suscripción */}
      {estado === 'activa' && (
        <div className="mt-5">
          {confirmando ? (
            <div className="space-y-3 rounded-2xl border border-rose-400/15 bg-rose-500/[0.06] p-4">
              <div>
                <p className="text-sm font-semibold text-[#E9ECF4]">
                  ¿Cancelar tu suscripción?
                </p>

                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  Conservas el acceso hasta el final del periodo ya cubierto.
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="h-11 flex-1 rounded-xl border-white/[0.1] bg-[#202432] text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  onClick={() => setConfirmando(false)}
                  disabled={trabajando}
                >
                  No, conservarla
                </Button>

                <Button
                  variant="destructive"
                  className="h-11 flex-1 rounded-xl bg-rose-600 text-white hover:bg-rose-500"
                  onClick={() => void cancelar()}
                  disabled={trabajando}
                >
                  {trabajando && (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  )}
                  Sí, cancelar
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              className="h-11 w-full rounded-xl text-rose-300 transition hover:bg-rose-500/[0.07] hover:text-rose-200"
              onClick={() => setConfirmando(true)}
            >
              Cancelar suscripción
            </Button>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/15 bg-rose-500/[0.07] p-3 text-sm text-rose-300"
        >
          <span className="shrink-0">!</span>
          <p>{error}</p>
        </div>
      )}

      {/* Enlaces legales */}
      <p className="mt-8 text-center text-xs text-slate-500">
        <Link
          to="/terminos"
          className="underline underline-offset-4 transition hover:text-violet-300"
        >
          Términos
        </Link>

        {' · '}

        <Link
          to="/privacidad"
          className="underline underline-offset-4 transition hover:text-violet-300"
        >
          Privacidad
        </Link>
      </p>
    </div>
  )
}
