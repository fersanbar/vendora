
import { useState } from 'react'
import {
  Check,
  ChevronRight,
  Package,
  Search,
  ShoppingBasket,
  Wallet,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Campo } from '@/components/Campo'
import type { LocalProduct } from '@/lib/db'
import {
  formatMXN,
  parseCantidad,
  parseCosto,
  totalLinea,
} from '@/lib/money'
import type { ProductoStats } from './useProductStats'

export interface LineaEstado {
  key: string
  id?: string
  product_id: string
  cantidad: number
  costo_unitario: number
}

interface Props {
  productos: LocalProduct[]
  stats: Map<string, ProductoStats> | undefined
  linea: LineaEstado | null
  onSave: (linea: LineaEstado) => void
}

export function LineaCompraForm({
  productos,
  stats,
  linea,
  onSave,
}: Props) {
  const [productoId, setProductoId] = useState(linea?.product_id ?? '')
  const [busqueda, setBusqueda] = useState('')
  const [cantidad, setCantidad] = useState(
    linea ? String(linea.cantidad) : '1',
  )
  const [costo, setCosto] = useState(
    linea ? String(linea.costo_unitario) : '',
  )
  const [error, setError] = useState<string | null>(null)

  const activos = productos.filter((p) => p.deleted_at === null)
  const producto = productos.find((p) => p.id === productoId)

  const q = busqueda.trim().toLowerCase()

  const resultados = activos
    .filter(
      (p) =>
        q === '' ||
        [p.nombre, p.sku, p.codigo_barras].some((v) =>
          v?.toLowerCase().includes(q),
        ),
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .slice(0, 20)

  const ultimo = productoId
    ? (stats?.get(productoId)?.ultimoCosto ?? null)
    : null

  const cantidadN = parseCantidad(cantidad)
  const costoN = parseCosto(costo)

  const total =
    cantidadN !== null && costoN !== null
      ? totalLinea(cantidadN, costoN)
      : null

  function elegir(p: LocalProduct) {
    setProductoId(p.id)
    setError(null)

    const ultimoCosto = stats?.get(p.id)?.ultimoCosto ?? null

    if (costo === '' && ultimoCosto !== null) {
      setCosto(String(ultimoCosto))
    }
  }

  function guardar() {
    if (!productoId) {
      setError('Elige un producto.')
      return
    }

    if (cantidadN === null) {
      setError('La cantidad debe ser un entero mayor a 0.')
      return
    }

    if (costoN === null) {
      setError('Revisa el costo: máximo 4 decimales.')
      return
    }

    onSave({
      key: linea?.key ?? crypto.randomUUID(),
      id: linea?.id,
      product_id: productoId,
      cantidad: cantidadN,
      costo_unitario: costoN,
    })
  }

  return (
    <div className="w-full min-w-0 max-h-[90dvh] overflow-y-auto bg-[#171923] text-[#E9ECF4]">
      {/* Encabezado */}
      <DrawerHeader className="w-full border-b border-white/[0.08] bg-[#202432] px-5 py-5 text-left sm:px-7">
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl border border-violet-400/10 bg-violet-500/10 text-violet-400">
          <ShoppingBasket className="size-5" />
        </div>

        <DrawerTitle className="text-xl font-bold tracking-tight text-[#E9ECF4]">
          {linea ? 'Editar producto' : 'Agregar producto'}
        </DrawerTitle>

        <DrawerDescription className="mt-1 text-sm leading-relaxed text-slate-400">
          Registra los productos que compraste y cuánto pagaste por cada pieza.
        </DrawerDescription>
      </DrawerHeader>

      <div className="w-full space-y-5 px-5 pb-7 pt-5 sm:px-7 sm:pb-8">
        {!producto ? (
          <>
            {/* Selección de producto */}
            <section className="w-full space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#E9ECF4]">
                  Seleccionar producto
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Busca en tu catálogo de inventario.
                </p>
              </div>

              {/* Buscador */}
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

                <Input
                  value={busqueda}
                  placeholder="Nombre, SKU o código de barras..."
                  className="h-12 w-full rounded-xl border-white/[0.08] bg-[#202432] pl-11 text-sm text-[#E9ECF4] placeholder:text-slate-500 focus-visible:border-violet-400/40 focus-visible:ring-violet-500/20"
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>

              {activos.length === 0 ? (
                <div className="flex min-h-52 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.10] bg-[#202432] px-5 py-8 text-center">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-white/[0.04] text-slate-500">
                    <Package className="size-7" />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-[#E9ECF4]">
                    No tienes productos todavía
                  </p>

                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                    Primero crea tus productos en la sección de Inventario.
                  </p>
                </div>
              ) : resultados.length === 0 ? (
                <div className="flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-[#202432] px-4 py-6 text-center">
                  <Search className="size-7 text-slate-500" />
                  <p className="mt-3 text-sm font-medium text-slate-300">
                    No encontramos coincidencias.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Intenta con otro nombre, SKU o código.
                  </p>
                </div>
              ) : (
                <div className="w-full space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">
                      Productos disponibles
                    </span>
                    <span className="text-xs tabular-nums text-slate-500">
                      {resultados.length} resultados
                    </span>
                  </div>

                  <div className="max-h-[45dvh] w-full space-y-2 overflow-y-auto pr-1">
                    {resultados.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => elegir(p)}
                        className="group flex min-h-[76px] w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-[#202432] px-3.5 py-3 text-left transition hover:border-violet-400/30 hover:bg-[#252a3b] sm:px-4"
                      >
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.04] text-slate-400 transition group-hover:border-violet-400/20 group-hover:bg-violet-500/10 group-hover:text-violet-400">
                          <Package className="size-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#E9ECF4]">
                            {p.nombre}
                          </p>

                          <p className="mt-1 truncate text-xs text-slate-500">
                            {p.sku ? `SKU: ${p.sku}` : 'Sin SKU'}
                            {p.categoria ? ` · ${p.categoria}` : ''}
                          </p>
                        </div>

                        <ChevronRight className="size-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-violet-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {resultados.length === 20 && (
                <p className="text-center text-[11px] text-slate-500">
                  Se muestran los primeros 20 resultados. Refina tu búsqueda
                  para encontrar otro producto.
                </p>
              )}
            </section>
          </>
        ) : (
          <>
            {/* Producto seleccionado */}
            <section className="w-full rounded-2xl border border-violet-400/20 bg-violet-500/[0.07] p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10 text-violet-400">
                  <Package className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-violet-400">
                    Producto seleccionado
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-[#E9ECF4]">
                    {producto.nombre}
                  </p>

                  {producto.sku && (
                    <p className="mt-1 text-xs text-slate-400">
                      SKU: {producto.sku}
                    </p>
                  )}
                </div>

                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                  <Check className="size-4" />
                </div>
              </div>

              <button
                type="button"
                className="mt-4 w-full border-t border-violet-400/15 pt-3 text-left text-xs font-semibold text-violet-400 transition hover:text-violet-300"
                onClick={() => {
                  setProductoId('')
                  setError(null)
                }}
              >
                Cambiar producto
              </button>
            </section>

            {/* Detalles de compra */}
            <section className="w-full space-y-4 rounded-2xl border border-white/[0.07] bg-[#202432] p-4 sm:p-5">
              <div>
                <h3 className="text-sm font-bold text-[#E9ECF4]">
                  Detalles de compra
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Captura la cantidad y el costo real por unidad.
                </p>
              </div>

              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <Campo
                    id="cantidad"
                    label="Cantidad"
                    value={cantidad}
                    onChange={(v) => {
                      setCantidad(v)
                      setError(null)
                    }}
                    maxLength={6}
                    inputMode="numeric"
                  />
                </div>

                <div className="min-w-0">
                  <Campo
                    id="costo"
                    label="Costo unitario (MXN)"
                    value={costo}
                    onChange={(v) => {
                      setCosto(v)
                      setError(null)
                    }}
                    maxLength={13}
                    inputMode="decimal"
                  />
                </div>
              </div>

              {ultimo !== null && (
                <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">
                      <Wallet className="size-4 text-slate-400" />
                    </div>
                    <span className="text-xs text-slate-400">
                      Último costo registrado
                    </span>
                  </div>

                  <span className="shrink-0 text-sm font-semibold tabular-nums text-[#E9ECF4]">
                    {formatMXN(ultimo)}
                  </span>
                </div>
              )}
            </section>

            {/* Total */}
            {total !== null && (
              <section className="w-full overflow-hidden rounded-2xl border border-violet-400/15 bg-gradient-to-br from-[#172554] via-[#202f69] to-[#6336a9] p-5 shadow-lg shadow-violet-950/10 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-white/65">
                      Total de esta línea
                    </p>
                    <p className="mt-1 text-[11px] text-white/45">
                      Importe de la compra
                    </p>
                  </div>

                  <div className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                    <Wallet className="size-5 text-white/80" />
                  </div>
                </div>

                <p className="mt-4 text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                  {formatMXN(total)}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 text-xs text-white/65">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1.5 font-semibold text-white">
                    {cantidadN} {cantidadN === 1 ? 'pieza' : 'piezas'}
                  </span>
                  <span>×</span>
                  <span>{formatMXN(costoN!)} por unidad</span>
                </div>
              </section>
            )}

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="w-full rounded-xl border border-rose-400/20 bg-rose-500/10 p-3.5 text-sm text-rose-300"
              >
                {error}
              </div>
            )}

            {/* Acción principal */}
            <div className="w-full border-t border-white/[0.07] pt-4">
              <Button
                type="button"
                onClick={guardar}
                className="h-12 w-full rounded-xl bg-gradient-to-r from-[#172554] via-[#202f69] to-[#6336a9] font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:brightness-110"
              >
                <Check className="mr-2 size-4" />
                {linea ? 'Guardar cambios' : 'Agregar a la compra'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
