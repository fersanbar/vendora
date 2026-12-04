import { useState, type ChangeEvent } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  FileText,
  Loader2,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
  StickyNote,
  Store,
  Trash2,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Campo } from "@/components/Campo";
import type {
  LocalChannel,
  LocalListing,
  LocalListingTax,
  LocalProduct,
  LocalSale,
  LocalSaleItem,
  LocalTaxType,
} from "@/lib/db";
import { hoyLocal, sumarDias } from "@/lib/dates";
import {
  calcularPedido,
  formatMXN,
  parseMonto,
  sumar,
  totalLinea,
} from "@/lib/money";
import { useProductStats } from "@/features/purchases/useProductStats";
import { useSync } from "@/features/sync/useSync";
import { useIvaGeneral } from "@/features/taxes/useIvaGeneral";
import { LineaVentaForm, type LineaVentaEstado } from "./LineaVentaForm";
import { deleteSale, saveSale } from "./sales.repo";
import { contextoPublicacion, sugerirLinea } from "./sugerencia";

type CamposPedido = "envio" | "impuestos" | "liberacion";

interface Props {
  venta: LocalSale | null;
  items: LocalSaleItem[];
  productos: LocalProduct[];
  canales: LocalChannel[];
  listings: LocalListing[];
  listingTaxes: LocalListingTax[];
  tipos: LocalTaxType[];
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

const cardClass =
  "rounded-2xl border border-white/[0.08] bg-[#202432] p-4 sm:p-6";

const selectClass =
  "h-12 w-full rounded-xl border border-white/[0.08] bg-[#202432] px-3.5 text-sm text-[#E9ECF4] outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10 disabled:bg-white/[0.03] disabled:text-slate-500";

// Mismo encabezado de sección que usa la pantalla de compras
function Encabezado({
  icono: Icono,
  titulo,
  subtitulo,
}: {
  icono: LucideIcon;
  titulo: string;
  subtitulo: string;
}) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/10 text-blue-400">
        <Icono className="size-4" />
      </div>

      <div className="min-w-0">
        <h2 className="text-sm font-bold text-[#E9ECF4]">{titulo}</h2>
        <p className="mt-0.5 text-xs text-slate-500">{subtitulo}</p>
      </div>
    </div>
  );
}

function FilaResumen({
  etiqueta,
  valor,
  valorClase = "text-[#E9ECF4]",
}: {
  etiqueta: string;
  valor: string;
  valorClase?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-slate-400">{etiqueta}</span>
      <span
        className={`shrink-0 text-right text-sm font-semibold tabular-nums ${valorClase}`}
      >
        {valor}
      </span>
    </div>
  );
}

function SaleForm({
  venta,
  items,
  productos,
  canales,
  listings,
  listingTaxes,
  tipos,
}: Props) {
  const { db, syncNow } = useSync();
  const navigate = useNavigate();
  const stats = useProductStats();
  const ivaGeneral = useIvaGeneral();

  const canalesVisibles = canales
    .filter((c) => c.activo || c.id === venta?.channel_id)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const [canalId, setCanalId] = useState(
    venta?.channel_id ?? canalesVisibles[0]?.id ?? "",
  );
  const [fecha, setFecha] = useState(venta?.fecha ?? hoyLocal());

  const [lineas, setLineas] = useState<LineaVentaEstado[]>(() =>
    items.map((i) => {
      const ctx = contextoPublicacion(
        i.product_id,
        venta?.channel_id ?? "",
        listings,
        listingTaxes,
        tipos,
      );

      const s = sugerirLinea({
        ...ctx,
        ivaGeneral,
        cantidad: i.cantidad,
        precioUnitario: i.precio_unitario,
      });

      return {
        key: i.id,
        id: i.id,
        product_id: i.product_id,
        cantidad: i.cantidad,
        precio_unitario: i.precio_unitario,
        comision: i.comision,
        cargo_fijo: i.cargo_fijo,
        costo_unitario: i.costo_unitario,
        impuestoSugerido: s.impuestos,
        envioReferencia: s.envio,
        diasLiberacion: s.dias,
      };
    }),
  );

  const [ov, setOv] = useState<Partial<Record<CamposPedido, string>>>(() =>
    venta
      ? {
          envio: String(venta.costo_envio),
          impuestos: String(venta.impuestos),
          liberacion: venta.fecha_liberacion_estimada ?? "",
        }
      : {},
  );

  const [estado, setEstado] = useState<LocalSale["estado_cobro"]>(
    venta?.estado_cobro ?? "pendiente",
  );
  const [fechaReal, setFechaReal] = useState(
    venta?.fecha_liberacion_real ?? hoyLocal(),
  );
  const [idOrden, setIdOrden] = useState(venta?.id_orden ?? "");
  const [notas, setNotas] = useState(venta?.notas ?? "");
  const [lineaAbierta, setLineaAbierta] = useState(false);
  const [lineaSel, setLineaSel] = useState<LineaVentaEstado | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function poner(campo: CamposPedido, valor: string) {
    setOv((prev) => ({ ...prev, [campo]: valor }));
    setError(null);
  }

  function abrirLinea(l: LineaVentaEstado | null) {
    setLineaSel(l);
    setLineaAbierta(true);
    setError(null);
  }

  function guardarLinea(l: LineaVentaEstado) {
    setLineas((prev) =>
      prev.some((x) => x.key === l.key)
        ? prev.map((x) => (x.key === l.key ? l : x))
        : [...prev, l],
    );
    setLineaAbierta(false);
    setError(null);
  }

  // El envío se captura una sola vez por pedido.
  // Con varios productos se toma la referencia más alta.
  const envioTxt =
    ov.envio ??
    String(lineas.reduce((max, l) => Math.max(max, l.envioReferencia), 0));

  const impuestosTxt =
    ov.impuestos ?? String(sumar(lineas.map((l) => l.impuestoSugerido)));

  const dias = lineas.reduce((max, l) => Math.max(max, l.diasLiberacion), 0);

  const liberacionTxt =
    ov.liberacion ??
    (lineas.length > 0 && FECHA.test(fecha) ? sumarDias(fecha, dias) : "");

  const envioN = parseMonto(envioTxt);
  const impuestosN = parseMonto(impuestosTxt);

  const calculo =
    lineas.length > 0 && envioN !== null && impuestosN !== null
      ? calcularPedido({
          lineas,
          costo_envio: envioN,
          impuestos: impuestosN,
        })
      : null;

  const nombres = new Map(productos.map((p) => [p.id, p.nombre]));
  const unidades = lineas.reduce((acc, l) => acc + l.cantidad, 0);

  const pedido = new Map<string, number>();
  for (const l of lineas) {
    pedido.set(l.product_id, (pedido.get(l.product_id) ?? 0) + l.cantidad);
  }

  const propias = new Map<string, number>();
  for (const i of items) {
    propias.set(i.product_id, (propias.get(i.product_id) ?? 0) + i.cantidad);
  }

  const disponible = (productId: string) =>
    (stats?.get(productId)?.stock ?? 0) + (propias.get(productId) ?? 0);

  const productosExcedidos = lineas.filter(
    (l) => (pedido.get(l.product_id) ?? 0) > disponible(l.product_id),
  ).length;

  async function guardar() {
    if (!canalId) return setError("Elige un canal.");
    if (!FECHA.test(fecha)) return setError("Elige la fecha de la venta.");
    if (lineas.length === 0) return setError("Agrega al menos un producto.");
    if (envioN === null || impuestosN === null)
      return setError("Revisa los montos: máximo 2 decimales.");

    setGuardando(true);
    setError(null);

    try {
      await saveSale(
        db,
        {
          channel_id: canalId,
          fecha,
          costo_envio: envioN,
          impuestos: impuestosN,
          estado_cobro: estado,
          fecha_liberacion_estimada: FECHA.test(liberacionTxt)
            ? liberacionTxt
            : null,
          fecha_liberacion_real:
            estado === "liberado" && FECHA.test(fechaReal) ? fechaReal : null,
          id_orden: idOrden.trim() === "" ? null : idOrden.trim(),
          notas: notas.trim() === "" ? null : notas.trim(),
        },
        lineas.map((l) => ({
          id: l.id,
          product_id: l.product_id,
          cantidad: l.cantidad,
          precio_unitario: l.precio_unitario,
          comision: l.comision,
          cargo_fijo: l.cargo_fijo,
          costo_unitario: l.costo_unitario,
        })),
        venta?.id,
      );

      void syncNow();
      navigate("/ventas");
    } catch (err) {
      setError(
        err instanceof Error && err.message === "ORDEN_DUPLICADA"
          ? "Esa orden ya está registrada en este canal."
          : "No se pudo guardar la venta.",
      );
      setGuardando(false);
    }
  }

  async function eliminar() {
    if (!venta || eliminando) return;

    setEliminando(true);
    setError(null);

    try {
      await deleteSale(db, venta.id);
      void syncNow();
      navigate("/ventas");
    } catch {
      setError("No se pudo eliminar la venta.");
      setEliminando(false);
      setConfirmando(false);
    }
  }

  const colorUtilidad =
    calculo && calculo.utilidad !== null && calculo.utilidad < 0
      ? "text-rose-400"
      : "text-emerald-400";

  return (
    <div className="flex min-h-full w-full flex-col bg-[#171923] px-4 pt-5 text-[#E9ECF4] sm:px-6 sm:pt-7 lg:px-8">
      <div className="w-full min-w-0 flex-1">
        {/* Encabezado */}
        <header className="w-full">
          <Link
            to="/ventas"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-violet-400"
          >
            <ChevronLeft className="size-4" />
            Regresar a ventas
          </Link>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#172554] to-[#6336a9] text-white shadow-lg shadow-indigo-950/20">
              <ShoppingBag className="size-5" />
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.18em] text-violet-400">
                VENDORA
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-[#E9ECF4] sm:text-3xl">
                {venta ? "Editar venta" : "Nueva venta"}
              </h1>
            </div>
          </div>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
            Registra los productos y revisa cuánto recibirás por este pedido.
          </p>
        </header>

        {/*
          En pantallas chicas los dos contenedores se "disuelven" (contents) y las
          tarjetas se ordenan con order-*: Información → Productos → Cargos → Cobro →
          Notas → Resumen → Eliminar. En pantallas grandes vuelven a ser dos columnas.
        */}
        <div className="mt-7 grid w-full grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.8fr)] xl:grid-cols-[minmax(0,1.1fr)_minmax(420px,0.9fr)] lg:items-start">
          {/* Columna izquierda */}
          <div className="contents lg:block lg:min-w-0 lg:space-y-6">
            {/* Información del pedido */}
            <section className={`${cardClass} order-1`}>
              <Encabezado
                icono={FileText}
                titulo="Información del pedido"
                subtitulo="Datos generales de la operación"
              />

              <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
                <Campo
                  id="fecha"
                  label="Fecha de venta"
                  type="date"
                  value={fecha}
                  onChange={(v) => {
                    setFecha(v);
                    setError(null);
                  }}
                  maxLength={10}
                />

                <div className="space-y-2">
                  <Label
                    htmlFor="canal"
                    className="text-sm font-semibold text-slate-300"
                  >
                    Canal de venta
                  </Label>

                  <div className="relative">
                    <Store className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />

                    <select
                      id="canal"
                      value={canalId}
                      disabled={lineas.length > 0}
                      onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                        setCanalId(e.target.value);
                        setError(null);
                      }}
                      className={`${selectClass} pl-10`}
                    >
                      {canalesVisibles.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {lineas.length > 0 && (
                    <p className="text-xs text-slate-500">
                      Para cambiar de canal, quita primero los productos.
                    </p>
                  )}

                  {canalesVisibles.length === 0 && (
                    <p className="text-xs text-slate-500">
                      Aún no hay canales. Agrégalos en Más → Canales de venta.
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <Campo
                    id="orden"
                    label="Número de orden"
                    value={idOrden}
                    onChange={setIdOrden}
                    maxLength={80}
                    placeholder="Opcional"
                  />
                </div>
              </div>
            </section>

            {lineas.length > 0 && (
              <>
                {/* Cargos del pedido */}
                <section className={`${cardClass} order-3`}>
                  <Encabezado
                    icono={Truck}
                    titulo="Cargos del pedido"
                    subtitulo="Costos adicionales de la operación"
                  />

                  <p className="mb-4 text-xs leading-relaxed text-slate-400">
                    Estos importes se registran una sola vez por pedido, no por
                    cada producto. Ajusta los valores según el cobro real del
                    canal.
                  </p>

                  <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
                    <Campo
                      id="envio"
                      label="Costo de envío"
                      value={envioTxt}
                      onChange={(v) => poner("envio", v)}
                      maxLength={13}
                      inputMode="decimal"
                    />
                    <Campo
                      id="impuestos"
                      label="Impuestos"
                      value={impuestosTxt}
                      onChange={(v) => poner("impuestos", v)}
                      maxLength={13}
                      inputMode="decimal"
                    />
                  </div>

                  <button
                    type="button"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400 transition hover:text-violet-300"
                    onClick={() => {
                      setOv((prev) => ({
                        ...prev,
                        envio: undefined,
                        impuestos: undefined,
                      }));
                      setError(null);
                    }}
                  >
                    <RotateCcw className="size-3.5" />
                    Restablecer sugerencias
                  </button>
                </section>

                {/* Estado del cobro */}
                <section className={`${cardClass} order-4`}>
                  <Encabezado
                    icono={CircleDollarSign}
                    titulo="Estado del cobro"
                    subtitulo="Seguimiento del dinero de la venta"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEstado("pendiente")}
                      className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                        estado === "pendiente"
                          ? "border-amber-400/30 bg-amber-500/10 text-amber-300"
                          : "border-white/[0.08] bg-[#171923] text-slate-400 hover:border-white/[0.14] hover:text-slate-200"
                      }`}
                    >
                      <Clock3 className="size-4" />
                      Pendiente
                    </button>

                    <button
                      type="button"
                      onClick={() => setEstado("liberado")}
                      className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                        estado === "liberado"
                          ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                          : "border-white/[0.08] bg-[#171923] text-slate-400 hover:border-white/[0.14] hover:text-slate-200"
                      }`}
                    >
                      <Check className="size-4" />
                      Liberado
                    </button>
                  </div>

                  <div className="mt-4">
                    {estado === "pendiente" ? (
                      <Campo
                        id="liberacion"
                        label="Fecha estimada de liberación"
                        type="date"
                        value={liberacionTxt}
                        onChange={(v) => poner("liberacion", v)}
                        maxLength={10}
                      />
                    ) : (
                      <Campo
                        id="real"
                        label="Fecha en que se liberó"
                        type="date"
                        value={fechaReal}
                        onChange={setFechaReal}
                        maxLength={10}
                      />
                    )}
                  </div>
                </section>

                {/* Notas */}
                <section className={`${cardClass} order-5`}>
                  <Encabezado
                    icono={StickyNote}
                    titulo="Notas del pedido"
                    subtitulo="Información adicional"
                  />

                  <Campo
                    id="notas"
                    label="Notas"
                    value={notas}
                    onChange={setNotas}
                    maxLength={1000}
                    placeholder="Opcional"
                  />
                </section>
              </>
            )}

            {/* Eliminar venta */}
            {venta && (
              <div className="order-7">
                {confirmando ? (
                  <div className="rounded-2xl border border-rose-400/15 bg-rose-500/[0.07] p-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-400" />
                      <div>
                        <p className="text-sm font-bold text-rose-300">
                          ¿Eliminar esta venta?
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-rose-300/70">
                          Esta acción eliminará el registro de la venta.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={eliminando}
                        className="h-10 flex-1 rounded-xl border-white/[0.1] bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                        onClick={() => setConfirmando(false)}
                      >
                        Cancelar
                      </Button>

                      <Button
                        type="button"
                        variant="destructive"
                        disabled={eliminando}
                        className="h-10 flex-1 rounded-xl"
                        onClick={() => void eliminar()}
                      >
                        {eliminando ? (
                          <Loader2 className="mr-2 size-4 animate-spin" />
                        ) : (
                          <Trash2 className="mr-2 size-4" />
                        )}
                        Sí, eliminar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-11 w-full rounded-xl text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
                    onClick={() => setConfirmando(true)}
                  >
                    <Trash2 className="mr-2 size-4" />
                    Eliminar venta
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Columna derecha */}
          <div className="contents lg:block lg:min-w-0 lg:space-y-5">
            {/* Productos */}
            <section className={`${cardClass} order-2`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#E9ECF4]">
                    Productos
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {lineas.length}{" "}
                    {lineas.length === 1 ? "producto" : "productos"} ·{" "}
                    {unidades} {unidades === 1 ? "unidad" : "unidades"}
                  </p>
                </div>

                <Button
                  size="sm"
                  disabled={!canalId}
                  onClick={() => abrirLinea(null)}
                  className="h-10 rounded-xl bg-violet-500/10 px-3 font-semibold text-violet-400 transition hover:bg-violet-500/20 disabled:opacity-40"
                >
                  <Plus className="mr-1.5 size-4" />
                  Agregar
                </Button>
              </div>

              <div className="mt-4 space-y-3">
                {lineas.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-white/[0.12] px-5 py-9 text-center">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-violet-400/10 bg-violet-500/10 text-violet-400">
                      <Package className="size-6" />
                    </div>

                    <p className="mt-3 text-sm font-bold text-[#E9ECF4]">
                      Aún no agregas productos
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Agrega los productos que forman parte de esta venta.
                    </p>

                    <Button
                      type="button"
                      variant="outline"
                      disabled={!canalId}
                      onClick={() => abrirLinea(null)}
                      className="mt-4 h-10 rounded-xl border-violet-400/20 bg-violet-500/[0.06] text-violet-400 hover:bg-violet-500/10 disabled:opacity-40"
                    >
                      <Plus className="mr-2 size-4" />
                      Agregar producto
                    </Button>
                  </div>
                )}

                {lineas.map((l) => {
                  const excede =
                    (pedido.get(l.product_id) ?? 0) > disponible(l.product_id);

                  return (
                    <div
                      key={l.key}
                      className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#252a39] transition hover:border-violet-400/20"
                    >
                      <div className="flex items-center gap-2 p-3 sm:gap-3 sm:p-3.5">
                        <button
                          type="button"
                          onClick={() => abrirLinea(l)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-slate-400">
                            <Package className="size-5" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#E9ECF4]">
                              {nombres.get(l.product_id) ?? "Producto eliminado"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {l.cantidad} × {formatMXN(l.precio_unitario)} ·
                              cargo {formatMXN(l.comision + l.cargo_fijo)}
                            </p>
                          </div>

                          <ChevronRight className="size-4 shrink-0 text-slate-600" />
                        </button>

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-bold tabular-nums text-[#E9ECF4]">
                            {formatMXN(
                              totalLinea(l.cantidad, l.precio_unitario),
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label="Quitar producto"
                          onClick={() =>
                            setLineas((prev) =>
                              prev.filter((x) => x.key !== l.key),
                            )
                          }
                          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
                        >
                          <X className="size-4" />
                        </button>
                      </div>

                      {excede && (
                        <div className="flex items-start gap-2 border-t border-rose-400/10 bg-rose-500/[0.07] px-3.5 py-2.5 text-xs text-rose-300">
                          <AlertCircle className="mt-0.5 size-4 shrink-0" />
                          <span>
                            Solo tienes {disponible(l.product_id)} en
                            existencias de este producto.
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {productosExcedidos > 0 && (
                <p className="mt-3 text-xs text-rose-300">
                  Revisa las existencias antes de registrar esta venta.
                </p>
              )}
            </section>

            {/* Resumen */}
            {lineas.length > 0 && (
              <section className="order-6 rounded-2xl border border-violet-400/15 bg-gradient-to-br from-[#202a46] to-[#29233d] p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Resumen de venta
                </p>

                {calculo ? (
                  <>
                    <div className="mt-4 space-y-2">
                      <FilaResumen
                        etiqueta="Productos"
                        valor={String(lineas.length)}
                      />
                      <FilaResumen
                        etiqueta="Unidades"
                        valor={String(unidades)}
                      />
                    </div>

                    <div className="my-4 border-t border-white/[0.08]" />

                    <div className="space-y-2">
                      <FilaResumen
                        etiqueta="Ingreso por productos"
                        valor={formatMXN(calculo.ingreso)}
                      />
                      <FilaResumen
                        etiqueta="Comisiones y cargos"
                        valor={`−${formatMXN(calculo.cargos)}`}
                      />
                      <FilaResumen
                        etiqueta="Costo por envío"
                        valor={`−${formatMXN(envioN ?? 0)}`}
                      />
                      <FilaResumen
                        etiqueta="Impuestos"
                        valor={`−${formatMXN(impuestosN ?? 0)}`}
                      />
                    </div>

                    <div className="my-4 border-t border-white/[0.08]" />

                    <p className="text-xs font-medium text-slate-400">
                      Neto a depositar
                    </p>
                    <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-white">
                      {formatMXN(calculo.neto)}
                    </p>

                    {calculo.costo !== null && calculo.utilidad !== null ? (
                      <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#171923]/60 p-4">
                        <FilaResumen
                          etiqueta="Costo de los productos"
                          valor={`−${formatMXN(calculo.costo)}`}
                        />

                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
                          <span className="text-sm font-medium text-slate-300">
                            Utilidad estimada
                          </span>
                          <span
                            className={`text-base font-bold tabular-nums ${colorUtilidad}`}
                          >
                            {formatMXN(calculo.utilidad)}
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-3">
                          <div>
                            <p className="text-xs text-slate-500">
                              Margen sobre ingreso
                            </p>
                            <p className="mt-1 font-bold text-[#E9ECF4]">
                              {calculo.margenPct === null
                                ? "—"
                                : `${calculo.margenPct}%`}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">ROI</p>
                            <p className={`mt-1 font-bold ${colorUtilidad}`}>
                              {calculo.roiPct === null
                                ? "—"
                                : `${calculo.roiPct}%`}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-500/[0.07] p-3 text-xs leading-relaxed text-amber-300">
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <p>
                          Falta el costo de {calculo.lineasSinCosto}{" "}
                          {calculo.lineasSinCosto === 1
                            ? "producto"
                            : "productos"}
                          . Sin ese dato no se puede calcular la utilidad.
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="mt-4 text-sm text-slate-400">
                    Revisa los montos para ver el desglose financiero.
                  </p>
                )}
              </section>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-rose-400/15 bg-rose-500/10 p-3 text-sm text-rose-300"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}
      </div>

      {/* Barra inferior fija */}
      <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 -mx-4 mt-6 border-t border-white/[0.08] bg-[#171923] px-4 py-3 shadow-[0_-10px_30px_rgba(0,0,0,0.22)] sm:-mx-6 sm:px-6 md:bottom-0 lg:-mx-8 lg:px-8">
        <div className="flex w-full items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              Neto a depositar
            </p>
            <p className="truncate text-xl font-bold tabular-nums tracking-tight text-[#E9ECF4]">
              {calculo ? formatMXN(calculo.neto) : "—"}
            </p>
          </div>

          <Button
            onClick={() => void guardar()}
            disabled={guardando || eliminando || lineas.length === 0}
            className="h-12 shrink-0 rounded-xl bg-gradient-to-r from-[#172554] via-[#202f69] to-[#6336a9] px-5 font-semibold text-white shadow-lg shadow-indigo-950/20 transition hover:brightness-110 disabled:opacity-40 sm:px-7"
          >
            {guardando ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Check className="mr-2 size-4" />
                Guardar venta
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Modal de producto */}
      <Dialog open={lineaAbierta} onOpenChange={setLineaAbierta}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-3xl overflow-hidden border border-white/[0.08] bg-[#171923] p-0 text-[#E9ECF4] shadow-2xl shadow-black/40 sm:rounded-2xl">
          <LineaVentaForm
            key={lineaSel?.key ?? "nueva"}
            productos={productos}
            stats={stats}
            canalId={canalId}
            listings={listings}
            listingTaxes={listingTaxes}
            tipos={tipos}
            ivaGeneral={ivaGeneral}
            linea={lineaSel}
            onSave={guardarLinea}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SaleFormPage() {
  const { id } = useParams<{ id: string }>();
  const { db } = useSync();

  const datos = useLiveQuery(async () => {
    const productos = await db.products.toArray();
    const canales = await db.channels.toArray();
    const listings = (await db.listings.toArray()).filter(
      (l) => l.deleted_at === null,
    );
    const listingTaxes = (await db.listing_taxes.toArray()).filter(
      (t) => t.deleted_at === null,
    );
    const tipos = await db.tax_types.toArray();
    const venta = id ? ((await db.sales.get(id)) ?? null) : null;

    const items = id
      ? (await db.sale_items.where("sale_id").equals(id).toArray()).filter(
          (i) => i.deleted_at === null,
        )
      : [];

    return {
      productos,
      canales,
      listings,
      listingTaxes,
      tipos,
      venta,
      items,
    };
  }, [db, id]);

  if (datos === undefined) {
    return (
      <div className="min-h-full w-full bg-[#171923] p-4 sm:p-6">
        <div className="w-full">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-[#202432]" />
          <div className="mt-5 h-48 animate-pulse rounded-2xl bg-[#202432]" />
          <div className="mt-4 h-32 animate-pulse rounded-2xl bg-[#202432]" />
        </div>
      </div>
    );
  }

  if (id && (!datos.venta || datos.venta.deleted_at !== null)) {
    return <Navigate to="/ventas" replace />;
  }

  return <SaleForm key={id ?? "nueva"} {...datos} />;}