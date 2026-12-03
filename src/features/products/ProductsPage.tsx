
import { useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  AlertTriangle,
  ArrowDownAZ,
  ArrowDownZA,
  ArrowRight,
  Boxes,
  Package,
  PackagePlus,
  Plus,
  Search,
  ShoppingCart,
  Wallet,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SyncStatus } from "@/features/sync/SyncStatus";
import { useSync } from "@/features/sync/useSync";
import { ProductForm } from "./ProductForm";
import { formatMXN } from "@/lib/money";
import { useProductStats } from "@/features/purchases/useProductStats";
import { resolverCosto } from "@/features/purchases/costo";

const LIMITE_STOCK_BAJO = 3;

export function ProductsPage() {
  const { db } = useSync();

  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState<"asc" | "desc">("asc");
  const [abierto, setAbierto] = useState(false);

  const stats = useProductStats();

  const productos = useLiveQuery(
    async () =>
      (await db.products.toArray()).filter((p) => p.deleted_at === null),
    [db],
  );

  const q = busqueda.trim().toLowerCase();

  const visibles = (productos ?? [])
    .filter(
      (p) =>
        q === "" ||
        [p.nombre, p.sku, p.codigo_barras, p.categoria].some((v) =>
          v?.toLowerCase().includes(q),
        ),
    )
    .sort((a, b) =>
      orden === "asc"
        ? a.nombre.localeCompare(b.nombre, "es")
        : b.nombre.localeCompare(a.nombre, "es"),
    );

  const totalProductos = productos?.length ?? 0;

  const datos = (productos ?? []).map((p) => {
    const s = stats?.get(p.id);
    const costo = resolverCosto(s?.costoPromedio, p.costo_referencia);
    const stock = s?.stock ?? 0;
    const unidadesVendidas = s?.unidadesVendidas ?? 0;
    const ventasTotales = s?.ventasTotales ?? 0;

    return {
      producto: p,
      stock,
      costo,
      unidadesVendidas,
      ventasTotales,
      valorInventario: costo.valor === null ? null : stock * costo.valor,
    };
  });

  const totalUnidades = datos.reduce((total, p) => total + p.stock, 0);

  const totalVendidas = datos.reduce(
    (total, p) => total + p.unidadesVendidas,
    0,
  );

  const ventasTotales = datos.reduce((total, p) => total + p.ventasTotales, 0);

  const valorInventario = datos.reduce(
    (total, p) => total + (p.valorInventario ?? 0),
    0,
  );

  const conCosto = datos.filter((p) => p.costo.valor !== null).length;

  const stockBajo = datos.filter(
    (p) => p.stock > 0 && p.stock <= LIMITE_STOCK_BAJO,
  ).length;

  const sinExistencias = datos.filter((p) => p.stock <= 0).length;

  const cargando = productos === undefined || stats === undefined;

  const indicadores = [
    {
      titulo: "Productos",
      valor: cargando ? "—" : totalProductos.toLocaleString("es-MX"),
      descripcion: "En tu catálogo",
      icono: Package,
      color: "text-violet-400",
      fondo: "bg-violet-500/10",
    },
    {
      titulo: "Unidades disponibles",
      valor: cargando ? "—" : totalUnidades.toLocaleString("es-MX"),
      descripcion: "Existencias actuales",
      icono: Boxes,
      color: "text-blue-400",
      fondo: "bg-blue-500/10",
    },
    {
      titulo: "Unidades vendidas",
      valor: cargando ? "—" : totalVendidas.toLocaleString("es-MX"),
      descripcion: "Acumulado histórico",
      icono: ShoppingCart,
      color: "text-emerald-400",
      fondo: "bg-emerald-500/10",
    },
    {
      titulo: "Valor del inventario",
      valor: cargando ? "—" : formatMXN(valorInventario),
      descripcion: `${conCosto} productos con costo`,
      icono: Wallet,
      color: "text-amber-400",
      fondo: "bg-amber-500/10",
    },
    {
      titulo: "Stock bajo",
      valor: cargando ? "—" : stockBajo.toLocaleString("es-MX"),
      descripcion: `${sinExistencias} sin existencias`,
      icono: AlertTriangle,
      color: "text-rose-400",
      fondo: "bg-rose-500/10",
    },
  ];

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-28 pt-5 text-[#E9ECF4] sm:px-6 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Encabezado */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Inventario
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Controla tus productos, existencias y ventas.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#202432] p-2">
            <SyncStatus />
          </div>
        </header>

        {/* Indicadores */}
        <section className="mt-7 grid grid-cols-2 gap-3 xl:grid-cols-5">
          {indicadores.map((item) => {
            const Icon = item.icono;

            return (
              <div
                key={item.titulo}
                className="group min-w-0 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/30 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-medium text-slate-400 sm:text-sm">
                    {item.titulo}
                  </p>

                  <div
                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${item.fondo} transition-colors group-hover:brightness-125`}
                  >
                    <Icon className={`size-[18px] ${item.color}`} />
                  </div>
                </div>

                <p className="mt-4 break-words text-xl font-bold tracking-tight tabular-nums text-[#E9ECF4] sm:text-2xl">
                  {item.valor}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {item.descripcion}
                </p>
              </div>
            );
          })}
        </section>

        {/* Catálogo y búsqueda */}
        <section className="mt-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#E9ECF4]">
                Catálogo de productos
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Selecciona un producto para consultar y administrar sus
                detalles.
              </p>
            </div>

            <span className="rounded-full border border-white/[0.08] bg-[#202432] px-3 py-1.5 text-xs font-semibold tabular-nums text-slate-400">
              {productos === undefined
                ? "..."
                : `${visibles.length} de ${totalProductos}`}
            </span>
          </div>

          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

              <Input
                value={busqueda}
                placeholder="Buscar por nombre, SKU, categoría..."
                className="h-11 rounded-xl border-white/[0.08] bg-[#202432] pl-10 pr-10 text-sm text-[#E9ECF4] shadow-sm placeholder:text-slate-500 focus-visible:border-violet-400/50 focus-visible:ring-2 focus-visible:ring-violet-400/10"
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setBusqueda(e.target.value)
                }
              />

              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/[0.08] hover:text-[#E9ECF4]"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setOrden((prev) => (prev === "asc" ? "desc" : "asc"))
              }
              className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#202432] px-3 text-sm font-semibold text-slate-300 shadow-sm transition hover:border-violet-400/30 hover:bg-white/[0.05]"
              aria-label={orden === "asc" ? "Ordenar Z-A" : "Ordenar A-Z"}
            >
              {orden === "asc" ? (
                <ArrowDownAZ className="size-4 text-violet-400" />
              ) : (
                <ArrowDownZA className="size-4 text-violet-400" />
              )}
              <span>{orden === "asc" ? "A-Z" : "Z-A"}</span>
            </button>
          </div>
        </section>

        {/* Estados de carga y catálogo vacío */}
        {productos === undefined && (
          <div className="mt-4 space-y-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl border border-white/[0.08] bg-[#202432]"
              />
            ))}
          </div>
        )}

        {productos && productos.length === 0 && (
          <div className="mt-4 rounded-2xl border border-dashed border-white/[0.12] bg-[#202432] px-6 py-10 text-center shadow-sm sm:py-12">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
              <PackagePlus className="size-7" />
            </div>

            <h3 className="mt-4 font-semibold text-[#E9ECF4]">
              Tu inventario está vacío
            </h3>

            <p className="mx-auto mt-1 max-w-[280px] text-sm leading-relaxed text-slate-400">
              Agrega tu primer producto para comenzar a controlar existencias,
              costos y ventas.
            </p>

            <Button
              onClick={() => setAbierto(true)}
              className="mt-5 h-11 rounded-xl bg-gradient-to-r from-[#172554] to-[#6336a9] px-5 font-semibold text-white transition hover:brightness-110"
            >
              <Plus className="mr-2 size-4" />
              Agregar producto
            </Button>
          </div>
        )}

        {productos && productos.length > 0 && visibles.length === 0 && (
          <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#202432] px-6 py-10 text-center shadow-sm">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-white/[0.05] text-slate-400">
              <Search className="size-5" />
            </div>

            <h3 className="mt-3 text-sm font-semibold text-[#E9ECF4]">
              No encontramos productos
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              No hay resultados para "{busqueda}".
            </p>

            <button
              type="button"
              onClick={() => setBusqueda("")}
              className="mt-3 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
            >
              Limpiar búsqueda
            </button>
          </div>
        )}

        {/* Tabla de escritorio */}
        {visibles.length > 0 && (
          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-white/[0.08] bg-[#202432] shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] border-collapse text-left">
                <thead className="bg-white/[0.02]">
                  <tr>
                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Producto
                    </th>
                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Stock
                    </th>
                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Vendidas
                    </th>
                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Ventas totales
                    </th>
                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Costo promedio
                    </th>
                    <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Valor del stock
                    </th>
                    <th className="px-5 py-4 text-center text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Detalle
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.06]">
                  {visibles.map((p) => {
                    const s = stats?.get(p.id);
                    const costo = resolverCosto(
                      s?.costoPromedio,
                      p.costo_referencia,
                    );
                    const stock = s?.stock ?? 0;
                    const unidadesVendidas = s?.unidadesVendidas ?? 0;
                    const ventasProducto = s?.ventasTotales ?? 0;
                    const valorStock =
                      costo.valor === null ? null : stock * costo.valor;

                    return (
                      <tr
                        key={p.id}
                        className="group transition hover:bg-white/[0.025]"
                      >
                        <td className="px-5 py-4 text-left">
                          <Link
                            to={`/inventario/${p.id}`}
                            className="flex min-w-0 items-center gap-3"
                          >
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-slate-400 transition group-hover:bg-violet-500/10 group-hover:text-violet-400">
                              <Package className="size-5" />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#E9ECF4] transition group-hover:text-violet-300">
                                {p.nombre}
                              </p>
                              <p className="mt-1 truncate text-xs text-slate-500">
                                {[p.sku, p.categoria]
                                  .filter(Boolean)
                                  .join(" · ") || "Sin SKU ni categoría"}
                              </p>
                            </div>
                          </Link>
                        </td>

                        <td className="px-4 py-4 text-left">
                          <span className="text-sm font-bold tabular-nums text-[#E9ECF4]">
                            {stock}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-left text-sm font-medium tabular-nums text-slate-300">
                          {unidadesVendidas.toLocaleString("es-MX")}
                        </td>

                        <td className="px-4 py-4 text-left text-sm font-semibold tabular-nums text-emerald-400">
                          {formatMXN(ventasProducto)}
                        </td>

                        <td className="px-4 py-4 text-left text-sm tabular-nums text-slate-300">
                          {costo.valor === null ? "—" : formatMXN(costo.valor)}
                        </td>

                        <td className="px-4 py-4 text-left text-sm font-semibold tabular-nums text-[#E9ECF4]">
                          {valorStock === null ? "—" : formatMXN(valorStock)}
                        </td>

                        <td className="px-5 py-4 text-center">
                          <Link
                            to={`/inventario/${p.id}`}
                            aria-label={`Ver ${p.nombre}`}
                            title="Ver producto"
                            className="inline-flex size-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-violet-400"
                          >
                            <ArrowRight className="size-4" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Lista compacta para móvil */}
        {visibles.length > 0 && (
          <section className="mt-4 space-y-3 md:hidden">
            {visibles.map((p) => {
              const s = stats?.get(p.id);
              const costo = resolverCosto(s?.costoPromedio, p.costo_referencia);
              const stock = s?.stock ?? 0;
              const unidadesVendidas = s?.unidadesVendidas ?? 0;
              const ventasProducto = s?.ventasTotales ?? 0;
              const valorStock =
                costo.valor === null ? null : stock * costo.valor;

              const bajo = stock > 0 && stock <= LIMITE_STOCK_BAJO;
              const agotado = stock <= 0;

              return (
                <Link
                  key={p.id}
                  to={`/inventario/${p.id}`}
                  className="group block rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm transition-all duration-200 hover:border-violet-400/30"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-slate-400 transition group-hover:bg-violet-500/10 group-hover:text-violet-400">
                      <Package className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-[#E9ECF4] transition group-hover:text-violet-300">
                            {p.nombre}
                          </h3>

                          <p className="mt-1 truncate text-xs text-slate-500">
                            {[p.sku, p.categoria].filter(Boolean).join(" · ") ||
                              "Sin SKU ni categoría"}
                          </p>
                        </div>

                        <ArrowRight className="mt-0.5 size-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-violet-400" />
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/[0.07] pt-3">
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                            Stock actual
                          </p>
                          <p
                            className={`mt-1 text-sm font-bold tabular-nums ${
                              agotado
                                ? "text-rose-400"
                                : bajo
                                  ? "text-amber-400"
                                  : "text-[#E9ECF4]"
                            }`}
                          >
                            {stock} unidades
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                            Unidades vendidas
                          </p>
                          <p className="mt-1 text-sm font-semibold tabular-nums text-[#E9ECF4]">
                            {unidadesVendidas.toLocaleString("es-MX")}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                            Ventas totales
                          </p>
                          <p className="mt-1 text-sm font-semibold tabular-nums text-emerald-400">
                            {formatMXN(ventasProducto)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                            Costo promedio
                          </p>
                          <p className="mt-1 text-sm font-semibold tabular-nums text-[#E9ECF4]">
                            {costo.valor === null
                              ? "Sin costo"
                              : formatMXN(costo.valor)}
                          </p>
                        </div>

                        <div className="col-span-2 flex items-center justify-between border-t border-white/[0.06] pt-2">
                          <span className="text-xs text-slate-400">
                            Valor actual del stock
                          </span>
                          <span className="text-sm font-bold tabular-nums text-[#E9ECF4]">
                            {valorStock === null ? "—" : formatMXN(valorStock)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3">
                        {agotado ? (
                          <span className="inline-flex rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-400">
                            Agotado
                          </span>
                        ) : bajo ? (
                          <span className="inline-flex rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-400">
                            Stock bajo
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                            Disponible
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </section>
        )}

        {/* Botón flotante */}
        {productos && productos.length > 0 && (
          <Button
            onClick={() => setAbierto(true)}
            className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-20 size-14 rounded-full bg-gradient-to-br from-[#172554] to-[#6336a9] text-white shadow-xl shadow-indigo-950/25 transition-all duration-200 hover:scale-105 hover:shadow-2xl active:scale-95"
            aria-label="Agregar producto"
          >
            <Plus className="size-6" />
          </Button>
        )}

        {/* Modal únicamente para crear productos */}
        <Dialog open={abierto} onOpenChange={setAbierto}>
          <DialogContent className="fixed left-1/2 top-1/2 flex max-h-[85dvh] w-[calc(100%-2.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-0 overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#202432] p-0 shadow-2xl shadow-black/50 sm:max-h-[90dvh] sm:w-[calc(100%-2rem)] sm:max-w-4xl sm:rounded-2xl">
            <ProductForm
              key="nuevo"
              producto={null}
              onDone={() => setAbierto(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
