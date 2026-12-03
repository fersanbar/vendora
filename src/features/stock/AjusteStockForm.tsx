import { useState, type ChangeEvent } from "react";
import {
  Loader2,
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  Scale,
  AlertCircle,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Campo } from "@/components/Campo";

import type { LocalProduct, LocalStockAdjustment } from "@/lib/db";
import { hoyLocal } from "@/lib/dates";
import { parseCantidad, parseCosto, parseExistencias } from "@/lib/money";
import { useSync } from "@/features/sync/useSync";
import { ETIQUETA_MOTIVO } from "./motivos";
import { saveAdjustment } from "./stock.repo";

type Modo = "agregar" | "quitar" | "fijar";
type Motivo = LocalStockAdjustment["motivo"];

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

const ETIQUETA_MODO: Record<Modo, string> = {
  agregar: "Agregar",
  quitar: "Quitar",
  fijar: "Fijar a",
};

const MOTIVOS_POR_MODO: Record<Modo, Motivo[]> = {
  agregar: ["inicial", "devolucion", "otro"],
  quitar: ["merma", "regalo", "otro"],
  fijar: ["conteo"],
};

interface Props {
  producto: LocalProduct;
  stockActual: number;
  costoSugerido: number | null;
  onDone: () => void;
}

export function AjusteStockForm({
  producto,
  stockActual,
  costoSugerido,
  onDone,
}: Props) {
  const { db, syncNow } = useSync();

  const [modo, setModo] = useState<Modo>("agregar");
  const [cantidad, setCantidad] = useState("");
  const [costo, setCosto] = useState(
    costoSugerido !== null ? String(costoSugerido) : "",
  );
  const [motivo, setMotivo] = useState<Motivo>("inicial");
  const [fecha, setFecha] = useState(hoyLocal());
  const [notas, setNotas] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function cambiarModo(m: Modo) {
    setModo(m);
    setMotivo(MOTIVOS_POR_MODO[m][0]);
    setError(null);
  }

  const n =
    modo === "fijar" ? parseExistencias(cantidad) : parseCantidad(cantidad);

  const delta =
    n === null
      ? null
      : modo === "agregar"
        ? n
        : modo === "quitar"
          ? -n
          : n - stockActual;

  const nuevoStock = delta === null ? null : stockActual + delta;
  const mostrarCosto = delta !== null && delta > 0;

  const costoN = costo.trim() === "" ? null : parseCosto(costo);
  const costoInvalido = mostrarCosto && costo.trim() !== "" && costoN === null;

  async function guardar() {
    if (n === null || delta === null) {
      return setError("Captura una cantidad entera.");
    }

    if (delta === 0) {
      return setError("Ya coincide con tus existencias.");
    }

    if (!FECHA.test(fecha)) {
      return setError("Elige la fecha del ajuste.");
    }

    if (costoInvalido) {
      return setError("Revisa el costo: máximo 4 decimales.");
    }

    setGuardando(true);
    setError(null);

    try {
      await saveAdjustment(db, {
        product_id: producto.id,
        fecha,
        cantidad: delta,
        costo_unitario: delta > 0 ? costoN : null,
        motivo,
        notas: notas.trim() === "" ? null : notas.trim(),
      });

      onDone();
      void syncNow();
    } catch {
      setError("No se pudo guardar el ajuste.");
      setGuardando(false);
    }
  }

  const modoActivo = {
    agregar: {
      icon: ArrowDownToLine,
      color: "text-emerald-400",
      fondo: "bg-emerald-500/10",
      borde: "border-emerald-400/30",
      etiqueta: "Entrada de inventario",
    },
    quitar: {
      icon: ArrowUpFromLine,
      color: "text-rose-400",
      fondo: "bg-rose-500/10",
      borde: "border-rose-400/30",
      etiqueta: "Salida de inventario",
    },
    fijar: {
      icon: Scale,
      color: "text-violet-400",
      fondo: "bg-violet-500/10",
      borde: "border-violet-400/30",
      etiqueta: "Corrección de existencias",
    },
  }[modo];

  const IconoModo = modoActivo.icon;

  return (
    <div className="bg-[#202432] text-[#E9ECF4]">
      {/* Encabezado */}
      <DialogHeader className="border-b border-white/[0.08] px-5 pb-5 pt-6 text-left">
        <div className="mb-2 flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#172554] to-[#6336a9] text-white shadow-md shadow-violet-950/20">
            <Package className="size-5" />
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400">
              VENDORA · INVENTARIO
            </p>
            <DialogTitle className="text-lg font-bold tracking-tight text-[#E9ECF4]">
              Ajustar existencias
            </DialogTitle>
          </div>
        </div>

        <DialogDescription className="text-xs leading-relaxed text-slate-400">
          {producto.nombre} · actualmente tienes {stockActual} piezas. El ajuste
          quedará registrado como un movimiento con fecha y motivo.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5 px-5 pb-6 pt-5">
        {/* Stock actual */}
        <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#171923]/70 p-3">
          <div>
            <p className="text-xs text-slate-500">Existencias actuales</p>
            <p className="mt-0.5 text-xl font-bold tabular-nums text-[#E9ECF4]">
              {stockActual}
              <span className="ml-1 text-xs font-medium text-slate-500">
                piezas
              </span>
            </p>
          </div>

          <div className="flex size-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
            <Package className="size-5" />
          </div>
        </div>

        {/* Tipo de ajuste */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-[#E9ECF4]">
            Tipo de ajuste
          </Label>

          <div className="grid grid-cols-3 gap-2">
            {(["agregar", "quitar", "fijar"] as const).map((m) => {
              const Icono =
                m === "agregar"
                  ? ArrowDownToLine
                  : m === "quitar"
                    ? ArrowUpFromLine
                    : Scale;

              const seleccionado = modo === m;

              return (
                <Button
                  key={m}
                  type="button"
                  variant="outline"
                  className={`h-12 rounded-xl border font-semibold transition ${
                    seleccionado
                      ? "border-violet-400/40 bg-violet-500/10 text-violet-300 hover:bg-violet-500/15 hover:text-violet-200"
                      : "border-white/[0.08] bg-[#171923] text-slate-400 hover:border-violet-400/30 hover:bg-white/[0.04] hover:text-[#E9ECF4]"
                  }`}
                  onClick={() => cambiarModo(m)}
                >
                  <Icono className="mr-1.5 size-4" />
                  {ETIQUETA_MODO[m]}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Cantidad */}
        <Campo
          id="cantidad"
          label={
            modo === "fijar" ? "Existencias contadas" : "Cantidad de piezas"
          }
          value={cantidad}
          onChange={setCantidad}
          maxLength={6}
          inputMode="numeric"
        />

        {/* Vista previa */}
        {nuevoStock !== null && delta !== 0 && (
          <div
            className={`rounded-2xl border p-4 ${
              nuevoStock < 0
                ? "border-rose-400/20 bg-rose-500/[0.07]"
                : modoActivo.borde + " " + modoActivo.fondo
            }`}
          >
            <div className="flex items-center gap-2">
              <IconoModo
                className={`size-4 ${
                  nuevoStock < 0 ? "text-rose-400" : modoActivo.color
                }`}
              />
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Resultado del ajuste
              </p>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">{modoActivo.etiqueta}</p>
                <p
                  className={`mt-1 text-2xl font-bold tabular-nums ${
                    nuevoStock < 0 ? "text-rose-400" : "text-[#E9ECF4]"
                  }`}
                >
                  {nuevoStock}
                  <span className="ml-1 text-xs font-medium text-slate-500">
                    piezas
                  </span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-500">Movimiento</p>
                <p
                  className={`mt-1 text-sm font-bold tabular-nums ${
                    delta !== null && delta > 0
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }`}
                >
                  {delta !== null && delta > 0 ? "+" : ""}
                  {delta ?? "—"}
                </p>
              </div>
            </div>

            {nuevoStock < 0 && (
              <p className="mt-3 text-xs text-rose-300">
                El resultado dejaría existencias negativas. Revisa la cantidad.
              </p>
            )}
          </div>
        )}

        {/* Costo */}
        {mostrarCosto && (
          <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#171923]/60 p-4">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                <Package className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#E9ECF4]">
                  Costo de las piezas
                </p>
                <p className="text-xs text-slate-500">
                  Opcional para entradas de inventario
                </p>
              </div>
            </div>

            <Campo
              id="costo"
              label="Costo por pieza (opcional)"
              value={costo}
              onChange={setCosto}
              maxLength={13}
              inputMode="decimal"
            />

            <p className="text-xs leading-relaxed text-slate-400">
              Con costo, estas piezas se mezclan en el costo promedio como una
              compra. Sin costo, entran al promedio actual sin moverlo.
            </p>
          </div>
        )}

        {/* Motivo */}
        <div className="space-y-2">
          <Label
            htmlFor="motivo"
            className="text-sm font-semibold text-[#E9ECF4]"
          >
            Motivo
          </Label>

          <select
            id="motivo"
            value={motivo}
            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
              setMotivo(e.target.value as Motivo)
            }
            className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#171923] px-3 text-sm text-[#E9ECF4] outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/10"
          >
            {MOTIVOS_POR_MODO[modo].map((m) => (
              <option key={m} value={m} className="bg-[#202432] text-[#E9ECF4]">
                {ETIQUETA_MOTIVO[m]}
              </option>
            ))}
          </select>
        </div>

        {/* Fecha y notas */}
        <div className="space-y-4">
          <Campo
            id="fecha"
            label="Fecha"
            type="date"
            value={fecha}
            onChange={setFecha}
            maxLength={10}
          />

          <Campo
            id="notas"
            label="Notas (opcional)"
            value={notas}
            onChange={setNotas}
            maxLength={1000}
          />
        </div>

        {/* Información */}
        <div className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
          <Info className="mt-0.5 size-4 shrink-0 text-slate-400" />
          <p className="text-xs leading-relaxed text-slate-400">
            Este movimiento quedará guardado en el historial del producto. No se
            modificará directamente el registro del producto.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-400/15 bg-rose-500/[0.08] p-3 text-sm text-rose-300"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Guardar */}
        <div className="border-t border-white/[0.08] pt-4">
          <Button
            type="button"
            onClick={() => void guardar()}
            disabled={guardando}
            className="h-12 w-full rounded-xl bg-gradient-to-r from-[#172554] via-[#202f69] to-[#6336a9] font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:brightness-110 disabled:opacity-50"
          >
            {guardando ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Guardando ajuste...
              </>
            ) : (
              "Guardar ajuste"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
