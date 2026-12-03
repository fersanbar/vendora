
import { useState, type ChangeEvent } from "react";
import {
  Loader2,
  Trash2,
  Megaphone,
  TrendingUp,
  Target,
  CalendarDays,
  Wallet,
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
import type { LocalAdSpend, LocalChannel, LocalProduct } from "@/lib/db";
import { hoyLocal } from "@/lib/dates";
import { calcularRoas } from "@/lib/finanzas";
import { formatMXN, parseMonto } from "@/lib/money";
import { useSync } from "@/features/sync/useSync";
import { deleteAd, saveAd } from "./ads.repo";
import { PLATAFORMAS } from "./plataformas";

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

interface Props {
  anuncio: LocalAdSpend | null;
  canales: LocalChannel[];
  productos: LocalProduct[];
  onDone: () => void;
}

const selectClass =
  "h-12 w-full rounded-xl border border-white/[0.08] bg-[#171923] px-3 text-sm text-[#E9ECF4] shadow-sm outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/10";

export function AdForm({ anuncio, canales, productos, onDone }: Props) {
  const { db, syncNow } = useSync();

  const [fecha, setFecha] = useState(anuncio?.fecha ?? hoyLocal());
  const [plataforma, setPlataforma] = useState<LocalAdSpend["plataforma"]>(
    anuncio?.plataforma ?? "meta",
  );
  const [monto, setMonto] = useState(anuncio ? String(anuncio.monto) : "");
  const [atribuidas, setAtribuidas] = useState(
    anuncio && anuncio.ventas_atribuidas !== null
      ? String(anuncio.ventas_atribuidas)
      : "",
  );
  const [canalId, setCanalId] = useState(anuncio?.channel_id ?? "");
  const [productoId, setProductoId] = useState(anuncio?.product_id ?? "");
  const [notas, setNotas] = useState(anuncio?.notas ?? "");
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canalesOpc = canales
    .filter((c) => c.activo || c.id === anuncio?.channel_id)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const productosOpc = productos
    .filter((p) => p.deleted_at === null || p.id === anuncio?.product_id)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const montoN = parseMonto(monto);
  const atribuidasN = atribuidas.trim() === "" ? null : parseMonto(atribuidas);

  const roas =
    montoN !== null && montoN > 0 && atribuidasN !== null
      ? calcularRoas(atribuidasN, montoN)
      : null;

  async function guardar() {
    if (!FECHA.test(fecha)) {
      setError("Elige una fecha válida.");
      return;
    }

    if (montoN === null || montoN <= 0) {
      setError("Captura un gasto mayor a 0, con máximo 2 decimales.");
      return;
    }

    if (atribuidas.trim() !== "" && atribuidasN === null) {
      setError("Revisa las ventas atribuidas: máximo 2 decimales.");
      return;
    }

    setGuardando(true);
    setError(null);

    try {
      await saveAd(
        db,
        {
          fecha,
          plataforma,
          monto: montoN,
          ventas_atribuidas: atribuidasN,
          channel_id: canalId === "" ? null : canalId,
          product_id: productoId === "" ? null : productoId,
          notas: notas.trim() === "" ? null : notas.trim(),
        },
        anuncio?.id,
      );

      onDone();
      void syncNow();
    } catch {
      setError("No se pudo guardar el registro.");
      setGuardando(false);
    }
  }

  async function eliminar() {
    if (!anuncio || eliminando) return;

    setEliminando(true);
    setError(null);

    try {
      await deleteAd(db, anuncio.id);
      onDone();
      void syncNow();
    } catch {
      setError("No se pudo eliminar el registro.");
      setEliminando(false);
    }
  }

  return (
    <div className="bg-[#202432]">
      {/* Encabezado */}
      <DialogHeader className="border-b border-white/[0.08] bg-[#202432] px-7 pb-5 pt-6 text-left">
        <div className="mb-2 flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
            <Megaphone className="size-5" />
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-300">
              VENDORA
            </p>
            <p className="text-xs text-slate-400">
              Gestión de publicidad
            </p>
          </div>
        </div>

        <DialogTitle className="text-xl font-bold tracking-tight text-[#E9ECF4]">
          {anuncio ? "Editar publicidad" : "Nuevo gasto en publicidad"}
        </DialogTitle>

        <DialogDescription className="text-sm leading-relaxed text-slate-400">
          Registra tu inversión y mide los resultados que genera.
        </DialogDescription>
      </DialogHeader>

      {/* Contenido en dos columnas */}
      <div className="grid grid-cols-1 gap-8 px-7 py-6 lg:grid-cols-2">

        {/* Columna izquierda */}
        <div className="space-y-7">

          {/* Información del gasto */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Wallet className="size-4 text-violet-300" />
              <h3 className="text-sm font-bold text-[#E9ECF4]">
                Información del gasto
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Campo
                id="fecha"
                label="Fecha"
                type="date"
                value={fecha}
                onChange={setFecha}
                maxLength={10}
              />

              <Campo
                id="monto"
                label="Gasto (MXN)"
                value={monto}
                onChange={setMonto}
                maxLength={13}
                inputMode="decimal"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="plataforma"
                className="text-sm font-semibold text-slate-300"
              >
                Plataforma
              </Label>

              <select
                id="plataforma"
                value={plataforma}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setPlataforma(e.target.value as LocalAdSpend["plataforma"])
                }
                className={selectClass}
              >
                {PLATAFORMAS.map((p) => (
                  <option key={p.valor} value={p.valor}>
                    {p.etiqueta}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Rendimiento */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Target className="size-4 text-violet-300" />
              <h3 className="text-sm font-bold text-[#E9ECF4]">
                Rendimiento de campaña
              </h3>
            </div>

            <Campo
              id="atribuidas"
              label="Ventas atribuidas (MXN, opcional)"
              value={atribuidas}
              onChange={setAtribuidas}
              maxLength={13}
              inputMode="decimal"
            />

            {roas !== null ? (
              <div className="overflow-hidden rounded-2xl border border-violet-400/15 bg-gradient-to-br from-[#202b50] to-[#38265f] p-4 shadow-lg shadow-black/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-violet-200">
                      Retorno de inversión publicitaria
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-white">
                      {roas}x
                    </p>
                  </div>

                  <div className="flex size-11 items-center justify-center rounded-xl bg-white/10">
                    <TrendingUp className="size-6 text-violet-200" />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/15 pt-3">
                  <div>
                    <p className="text-[11px] text-violet-200">Inversión</p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {formatMXN(montoN ?? 0)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-violet-200">
                      Ventas atribuidas
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {formatMXN(atribuidasN ?? 0)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-xl border border-white/[0.08] bg-[#171923] p-3">
                <Info className="mt-0.5 size-4 shrink-0 text-slate-400" />
                <p className="text-xs leading-relaxed text-slate-400">
                  Agrega las ventas que generó tu publicidad para calcular
                  automáticamente el ROAS.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha */}
        <div className="space-y-7">

          {/* Destino de publicidad */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-violet-300" />
              <h3 className="text-sm font-bold text-[#E9ECF4]">
                Destino de la publicidad
              </h3>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="canal"
                className="text-sm font-semibold text-slate-300"
              >
                Canal al que apunta (opcional)
              </Label>

              <select
                id="canal"
                value={canalId}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setCanalId(e.target.value)
                }
                className={selectClass}
              >
                <option value="">Ninguno</option>
                {canalesOpc.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="producto"
                className="text-sm font-semibold text-slate-300"
              >
                Producto (opcional)
              </Label>

              <select
                id="producto"
                value={productoId}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setProductoId(e.target.value)
                }
                className={selectClass}
              >
                <option value="">Ninguno</option>
                {productosOpc.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Notas */}
          <section className="space-y-3">
            <Label
              htmlFor="notas"
              className="text-sm font-semibold text-slate-300"
            >
              Notas (opcional)
            </Label>

            <Campo
              id="notas"
              label=""
              value={notas}
              onChange={setNotas}
              maxLength={1000}
            />
          </section>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="px-7">
          <p
            role="alert"
            className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            {error}
          </p>
        </div>
      )}

      {/* Acciones */}
      <div className="space-y-3 border-t border-white/[0.08] bg-[#171923] px-7 py-5">
        <Button
          type="button"
          onClick={() => void guardar()}
          disabled={guardando || eliminando}
          className="h-12 w-full rounded-xl bg-violet-600 text-sm font-semibold text-white shadow-md shadow-violet-950/20 transition hover:bg-violet-500"
        >
          {guardando ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Guardando...
            </>
          ) : anuncio ? (
            "Guardar cambios"
          ) : (
            "Registrar gasto"
          )}
        </Button>

        {anuncio &&
          (confirmando ? (
            <div className="space-y-2 rounded-xl border border-rose-400/20 bg-rose-500/10 p-3">
              <p className="text-sm font-semibold text-rose-200">
                ¿Eliminar este registro?
              </p>
              <p className="text-xs text-rose-300">
                Esta acción eliminará el gasto de publicidad.
              </p>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 flex-1 rounded-xl border-white/[0.1] bg-[#202432] text-slate-300 hover:bg-white/[0.05] hover:text-white"
                  disabled={eliminando}
                  onClick={() => setConfirmando(false)}
                >
                  Cancelar
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  className="h-10 flex-1 rounded-xl"
                  disabled={eliminando}
                  onClick={() => void eliminar()}
                >
                  {eliminando ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Sí, eliminar"
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="h-11 w-full rounded-xl text-sm font-semibold text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
              disabled={guardando}
              onClick={() => setConfirmando(true)}
            >
              <Trash2 className="mr-2 size-4" />
              Eliminar registro
            </Button>
          ))}
      </div>
    </div>
  );
}
