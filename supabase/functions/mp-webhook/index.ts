import { adminClient, guardarSuscripcion, mp, MpError, type Preapproval } from '../_shared/mp.ts'


function igualesSeguros(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diferencia = 0
  for (let i = 0; i < a.length; i++) diferencia |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diferencia === 0
}

// Valida el origen de la notificación con la clave secreta del webhook
async function firmaValida(req: Request, dataId: string | null): Promise<boolean> {
  const secreto = Deno.env.get('MP_WEBHOOK_SECRET')
  const firma = req.headers.get('x-signature')
  const requestId = req.headers.get('x-request-id')
  if (!secreto || !firma) return false

  let ts = ''
  let v1 = ''
  for (const parte of firma.split(',')) {
    const [clave, valor] = parte.split('=').map((s) => s.trim())
    if (clave === 'ts') ts = valor
    if (clave === 'v1') v1 = valor
  }
  if (!ts || !v1) return false

  // Si algún dato no viene en la notificación, se omite del texto firmado
  let manifiesto = ''
  if (dataId) manifiesto += `id:${dataId.toLowerCase()};`
  if (requestId) manifiesto += `request-id:${requestId};`
  manifiesto += `ts:${ts};`

  const clave = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secreto),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const firmado = await crypto.subtle.sign('HMAC', clave, new TextEncoder().encode(manifiesto))
  const hex = Array.from(new Uint8Array(firmado))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return igualesSeguros(hex, v1)
}

const ok = () => new Response('ok', { status: 200 })

Deno.serve(async (req) => {
  const url = new URL(req.url)
  const dataIdUrl = url.searchParams.get('data.id')

  if (!(await firmaValida(req, dataIdUrl))) {
    return new Response('Firma inválida', { status: 401 })
  }

  const cuerpo = (await req.json().catch(() => null)) as {
    type?: string
    data?: { id?: string | number }
  } | null
  const tipo = cuerpo?.type ?? url.searchParams.get('type') ?? url.searchParams.get('topic')
  const dataId = dataIdUrl ?? (cuerpo?.data?.id !== undefined ? String(cuerpo.data.id) : null)

  // Solo importan los cambios de la suscripción; lo demás se confirma sin procesar
  if (tipo !== 'subscription_preapproval' || !dataId) return ok()

  try {
    const p = await mp<Preapproval>(`/preapproval/${dataId}`)
    const usuario = p.external_reference
    if (!usuario) return ok()

    const admin = adminClient()
    const { data: fila } = await admin
      .from('subscriptions')
      .select('mp_preapproval_id')
      .eq('user_id', usuario)
      .maybeSingle()

    // Suscripciones viejas o desconocidas se ignoran
    if (!fila || fila.mp_preapproval_id !== p.id) return ok()

    await guardarSuscripcion(admin, usuario, p)
    return ok()
  } catch (err) {
    // Notificaciones de prueba con un ID que no existe: se confirman y ya
    if (err instanceof MpError && err.status === 404) return ok()
    console.error('mp-webhook:', err instanceof Error ? err.message : err)
    return new Response('Error', { status: 500 })
  }
})