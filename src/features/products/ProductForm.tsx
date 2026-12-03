
import { useState, type FormEvent } from "react";
import {
  Barcode,
  Boxes,
  Loader2,
  Package,
  Tag,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Campo } from "@/components/Campo";
import type { LocalProduct } from "@/lib/db";
import { useSync } from "@/features/sync/useSync";
import { saveProduct } from "./products.repo";
import { formatMXN, parseCosto } from "@/lib/money";

const vacioANull = (v: string) => (v.trim() === "" ? null : v.trim());

export function ProductForm({
  producto,
  onDone,
}: {
  producto: LocalProduct | null;
  onDone: () => void;
}) {
  const { db, syncNow } = useSync();

  const [nombre, setNombre] = useState(producto?.nombre ?? "");
  const [sku, setSku] = useState(producto?.sku ?? "");
  const [codigo, setCodigo] = useState(producto?.codigo_barras ?? "");
  const [categoria, setCategoria] = useState(producto?.categoria ?? "");
  const [notas, setNotas] = useState(producto?.notas ?? "");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [costoRef, setCostoRef] = useState(
    producto && producto.costo_referencia != null
      ? String(producto.costo_referencia)
      : "",
  );

  const costoRefN =
    costoRef.trim() === "" ? null : parseCosto(costoRef);

  async function guardar(e: FormEvent) {
    e.preventDefault();

    if (!nombre.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    if (costoRef.trim() !== "" && costoRefN === null) {
      setError("Revisa el costo de referencia: máximo 4 decimales.");
      return;
    }

    setGuardando(true);
    setError(null);

    try {
      await saveProduct(
        db,
        {
          nombre: nombre.trim(),
          sku: vacioANull(sku),
          codigo_barras: vacioANull(codigo),
          categoria: vacioANull(categoria),
          notas: vacioANull(notas),
          costo_referencia: costoRefN,
        },
        producto?.id,
      );

      onDone();
      void syncNow();
    } catch (err) {
      setError(
        err instanceof Error && err.message === "SKU_DUPLICADO"
          ? "Ya tienes un producto con ese SKU."
          : "No se pudo guardar el producto.",
      );
      setGuardando(false);
    }
  }

  return (
    <div className="bg-[#202432] text-[#E9ECF4]">
      <DialogHeader className="border-b border-white/[0.08] px-6 pb-5 pt-6 text-left">
        <div className="mb-3 flex size-11 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-500/10 text-violet-300">
          <Package className="size-5" />
        </div>

        <DialogTitle className="text-xl font-bold tracking-tight text-[#E9ECF4]">
          {producto ? "Editar producto" : "Nuevo producto"}
        </DialogTitle>

        <DialogDescription className="text-sm text-slate-400">
          {producto
            ? "Actualiza la información de este producto."
            : "Agrega un producto a tu catálogo de inventario."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={guardar} className="space-y-6 px-6 pb-7 pt-6">
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/10 text-blue-300">
              <Boxes className="size-4" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#E9ECF4]">
                Información general
              </h3>
              <p className="text-xs text-slate-500">
                Datos principales para identificar tu producto.
              </p>
            </div>
          </div>

          <Campo
            id="nombre"
            label="Nombre del producto"
            value={nombre}
            onChange={setNombre}
            maxLength={120}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Campo
              id="sku"
              label="SKU (automático si está vacío)"
              value={sku}
              onChange={setSku}
              maxLength={60}
            />

            <Campo
              id="categoria"
              label="Categoría"
              value={categoria}
              onChange={setCategoria}
              maxLength={60}
            />
          </div>

          <Campo
            id="codigo"
            label="Código de barras"
            value={codigo}
            onChange={setCodigo}
            maxLength={60}
            inputMode="numeric"
          />
        </section>

        <section className="rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.10] to-blue-500/[0.06] p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] text-violet-300">
              <Wallet className="size-4" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#E9ECF4]">
                Costo de referencia
              </h3>
              <p className="text-[11px] text-slate-400">
                Opcional · Por pieza
              </p>
            </div>
          </div>

          <Campo
            id="costo-ref"
            label="Costo estimado (MXN)"
            value={costoRef}
            onChange={setCostoRef}
            maxLength={13}
            inputMode="decimal"
          />

          {costoRefN !== null && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-violet-400/15 bg-[#171923]/70 px-3 py-3">
              <span className="text-xs text-slate-400">
                Costo capturado
              </span>

              <span className="text-sm font-bold tabular-nums text-violet-300">
                {formatMXN(costoRefN)}
              </span>
            </div>
          )}

          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Se utiliza para estimar utilidad y ROI mientras no tengas compras
            registradas. Cuando registres compras, VENDORA utilizará el costo
            promedio de tu inventario.
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-xl border border-slate-400/15 bg-white/[0.05] text-slate-300">
              <Tag className="size-4" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#E9ECF4]">
                Información adicional
              </h3>
              <p className="text-xs text-slate-500">
                Detalles internos del producto.
              </p>
            </div>
          </div>

          <Campo
            id="notas"
            label="Notas"
            value={notas}
            onChange={setNotas}
            maxLength={1000}
          />
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
          <Barcode className="mt-0.5 size-4 shrink-0 text-slate-400" />

          <p className="text-xs leading-relaxed text-slate-400">
            Tu producto se guarda primero en este dispositivo y se sincroniza
            automáticamente cuando haya conexión a internet.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-400/15 bg-rose-500/[0.08] p-3 text-sm text-rose-300"
          >
            <span className="font-semibold">!</span>
            {error}
          </div>
        )}

        <div className="border-t border-white/[0.08] pt-5">
          <Button
            type="submit"
            disabled={guardando}
            className="h-12 w-full rounded-xl bg-gradient-to-r from-[#172554] via-[#202f69] to-[#6336a9] font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:brightness-110 disabled:opacity-50"
          >
            {guardando ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Guardando producto...
              </>
            ) : producto ? (
              "Guardar cambios"
            ) : (
              "Crear producto"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
