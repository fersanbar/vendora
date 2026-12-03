import type { ReactNode } from 'react'
import { EMPRESA, PLAN } from '@/config/plan'
import { PublicLayout } from './PublicLayout'

function LegalPage({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <PublicLayout>
      <article className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">{titulo}</h1>
        <p className="mt-2 text-sm text-neutral-500">Última actualización: {EMPRESA.actualizado}</p>
        <div className="mt-8 space-y-8">{children}</div>
      </article>
    </PublicLayout>
  )
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-medium">{titulo}</h2>
      <div className="mt-2 space-y-2 text-sm text-neutral-600">{children}</div>
    </section>
  )
}

export function TermsPage() {
  return (
    <LegalPage titulo="Términos y condiciones">
      <Seccion titulo="1. El servicio">
        <p>
          VENDORA es una aplicación web de gestión comercial para vendedores: inventario, compras, ventas, gastos,
          publicidad y finanzas. Al crear una cuenta aceptas estos términos.
        </p>
      </Seccion>
      <Seccion titulo="2. Tu cuenta">
        <p>
          Debes ser mayor de edad. Eres responsable de tu contraseña y de la información que captures. Avísanos si
          sospechas que alguien más accedió a tu cuenta.
        </p>
      </Seccion>
      <Seccion titulo="3. Prueba gratis y suscripción">
        <p>
          La prueba gratis dura {PLAN.diasPrueba} días y se activa registrando un medio de pago en Mercado Pago.
          Terminada la prueba, se cobra ${PLAN.precioMxn} MXN al mes de forma automática hasta que canceles.
        </p>
        <p>
          Puedes cancelar en cualquier momento desde la aplicación. La cancelación evita cobros futuros y conservas el
          acceso hasta el final del periodo ya cubierto. Los cobros ya realizados no son reembolsables, salvo lo que
          establezca la ley aplicable.
        </p>
        <p>Los pagos los procesa Mercado Pago. VENDORA no almacena los datos de tu tarjeta.</p>
      </Seccion>
      <Seccion titulo="4. Los cálculos son informativos">
        <p>
          Las cifras de utilidad, impuestos, flujo de efectivo y rentabilidad dependen de lo que captures y de las
          reglas que configures. No constituyen asesoría fiscal, contable ni financiera. Confirma tus obligaciones con un
          profesional.
        </p>
      </Seccion>
      <Seccion titulo="5. Tus datos">
        <p>
          La información de tu negocio es tuya. Puedes solicitar la eliminación de tu cuenta y de tus datos escribiendo
          a {EMPRESA.correo}.
        </p>
      </Seccion>
      <Seccion titulo="6. Uso aceptable">
        <p>
          No puedes usar VENDORA para actividades ilícitas, ni intentar acceder a datos de otras cuentas, ni afectar el
          funcionamiento del servicio.
        </p>
      </Seccion>
      <Seccion titulo="7. Disponibilidad y cambios">
        <p>
          Procuramos que el servicio esté siempre disponible, pero no garantizamos que funcione sin interrupciones.
          Podemos modificar el servicio o el precio avisándote con anticipación razonable.
        </p>
      </Seccion>
      <Seccion titulo="8. Ley aplicable">
        <p>
          Estos términos se rigen por las leyes de México. Para cualquier controversia, las partes se someten a los
          tribunales competentes de {EMPRESA.ciudad}.
        </p>
      </Seccion>
    </LegalPage>
  )
}

export function PrivacyPage() {
  return (
    <LegalPage titulo="Aviso de privacidad">
      <Seccion titulo="Responsable">
        <p>
          {EMPRESA.responsable} es responsable del tratamiento de tus datos personales. Contacto: {EMPRESA.correo}.
        </p>
      </Seccion>
      <Seccion titulo="Datos que recabamos">
        <p>
          Tu correo electrónico y tu contraseña (la contraseña se guarda cifrada), y la información de negocio que tú
          capturas: productos, compras, ventas, gastos, publicidad y configuración. También datos técnicos básicos para
          que la aplicación funcione.
        </p>
      </Seccion>
      <Seccion titulo="Para qué los usamos">
        <p>
          Para operar tu cuenta y la aplicación, cobrar la suscripción, darte soporte y mantener la seguridad del
          servicio. No vendemos tus datos.
        </p>
      </Seccion>
      <Seccion titulo="Con quién los compartimos">
        <p>
          Con proveedores que nos permiten operar el servicio: Supabase (base de datos y autenticación), Vercel
          (hospedaje) y Mercado Pago (cobros). Los datos de tu tarjeta los procesa Mercado Pago; VENDORA no los
          almacena.
        </p>
      </Seccion>
      <Seccion titulo="Información en tu dispositivo">
        <p>
          Para funcionar sin internet, la aplicación guarda una copia de tus datos en el almacenamiento de tu
          dispositivo.
        </p>
      </Seccion>
      <Seccion titulo="Tus derechos">
        <p>
          Puedes acceder, rectificar o cancelar tus datos, y oponerte a su tratamiento (derechos ARCO), escribiendo a{' '}
          {EMPRESA.correo}.
        </p>
      </Seccion>
      <Seccion titulo="Cambios a este aviso">
        <p>Si cambia, publicaremos la nueva versión en esta página con su fecha de actualización.</p>
      </Seccion>
    </LegalPage>
  )
}