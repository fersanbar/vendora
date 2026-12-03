import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Archive,
  ChevronLeft,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  Tag,
  CheckCircle2,
  AlertCircle,
  ReceiptText,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { LocalExpenseCategory } from "@/lib/db";
import { useSync } from "@/features/sync/useSync";
import {
  createCategory,
  deleteCategory,
  setCategoryActive,
} from "./expenses.repo";

export function ExpenseCategoriesPage() {
  const { db, syncNow } = useSync();

  const [nuevo, setNuevo] = useState("");
  const [agregando, setAgregando] = useState(false);
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [procesando, setProcesando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const categorias = useLiveQuery(
    async () =>
      (await db.expense_categories.toArray())
        .filter((c) => c.deleted_at === null)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    [db],
  );

  async function agregar(e: FormEvent) {
    e.preventDefault();

    const nombre = nuevo.trim();
    if (!nombre || agregando) return;

    setAgregando(true);
    setError(null);

    try {
      await createCategory(db, nombre);
      setNuevo("");
      void syncNow();
    } catch (err) {
      setError(
        err instanceof Error && err.message === "NOMBRE_DUPLICADO"
          ? "Ya tienes una categoría con ese nombre."
          : "No se pudo agregar la categoría.",
      );
    } finally {
      setAgregando(false);
    }
  }

  async function alternar(c: LocalExpenseCategory) {
    if (procesando) return;

    setError(null);
    setProcesando(c.id);

    try {
      await setCategoryActive(db, c.id, !c.activo);
      void syncNow();
    } catch {
      setError("No se pudo actualizar la categoría.");
    } finally {
      setProcesando(null);
    }
  }

  async function eliminar(c: LocalExpenseCategory) {
    if (procesando) return;

    setError(null);
    setProcesando(c.id);

    try {
      await deleteCategory(db, c.id);
      setConfirmando(null);
      void syncNow();
    } catch (err) {
      setError(
        err instanceof Error && err.message === "CATEGORIA_EN_USO"
          ? "Esta categoría ya tiene gastos. Déjala archivada para conservar tu historial."
          : "No se pudo eliminar la categoría.",
      );
    } finally {
      setProcesando(null);
    }
  }

  const activas = categorias?.filter((c) => c.activo) ?? [];
  const archivadas = categorias?.filter((c) => !c.activo) ?? [];

  function FilaCategoria({ categoria }: { categoria: LocalExpenseCategory }) {
    const estaConfirmando = confirmando === categoria.id;
    const estaProcesando = procesando === categoria.id;

    return (
      <li className="list-none">
        {estaConfirmando ? (
          <div className="flex flex-col gap-3 rounded-xl border border-rose-400/20 bg-rose-500/[0.08] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
                <Trash2 className="size-4" />
              </div>

              <div>
                <p className="text-sm font-semibold text-rose-300">
                  ¿Eliminar {categoria.nombre}?
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Si tiene gastos asociados, no podrás eliminarla.
                </p>
              </div>
            </div>

            <div className="flex gap-2 sm:shrink-0">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={estaProcesando}
                className="h-9 flex-1 rounded-lg border-white/[0.12] bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white sm:flex-none"
                onClick={() => setConfirmando(null)}
              >
                Cancelar
              </Button>

              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={estaProcesando}
                className="h-9 flex-1 rounded-lg sm:flex-none"
                onClick={() => void eliminar(categoria)}
              >
                {estaProcesando ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  "Eliminar"
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div
            className={`flex min-h-[76px] items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-white/[0.035] sm:px-4 ${
              categoria.activo ? "" : "opacity-75"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                  categoria.activo
                    ? "bg-violet-500/10 text-violet-400"
                    : "bg-white/[0.05] text-slate-500"
                }`}
              >
                <Tag className="size-5" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#E9ECF4]">
                  {categoria.nombre}
                </p>

                <div className="mt-1 flex items-center gap-1.5">
                  <span
                    className={`size-1.5 rounded-full ${
                      categoria.activo ? "bg-emerald-400" : "bg-slate-500"
                    }`}
                  />
                  <span className="text-xs text-slate-400">
                    {categoria.activo ? "Activa" : "Archivada"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {estaProcesando ? (
                <div className="flex size-9 items-center justify-center">
                  <Loader2 className="size-4 animate-spin text-violet-400" />
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void alternar(categoria)}
                    className={`flex size-9 items-center justify-center rounded-lg transition ${
                      categoria.activo
                        ? "text-slate-500 hover:bg-amber-500/10 hover:text-amber-400"
                        : "text-slate-500 hover:bg-emerald-500/10 hover:text-emerald-400"
                    }`}
                    aria-label={`${
                      categoria.activo ? "Archivar" : "Restaurar"
                    } ${categoria.nombre}`}
                    title={categoria.activo ? "Archivar" : "Restaurar"}
                  >
                    {categoria.activo ? (
                      <Archive className="size-4" />
                    ) : (
                      <RotateCcw className="size-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmando(categoria.id)}
                    className="flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
                    aria-label={`Eliminar ${categoria.nombre}`}
                    title="Eliminar categoría"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </li>
    );
  }

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-8 pt-4 text-[#E9ECF4] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Navegación */}
        <Link
          to="/finanzas/gastos"
          className="mb-5 inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-violet-400"
        >
          <ChevronLeft className="size-4" />
          Gastos
        </Link>

        {/* Encabezado */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
            <Tag className="size-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#E9ECF4]">
              Categorías de gasto
            </h1>
          </div>
        </div>

        {/* Resumen */}
        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm shadow-black/10">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400">
                Categorías activas
              </p>
              <CheckCircle2 className="size-4 text-emerald-400" />
            </div>

            <p className="mt-2 text-2xl font-bold tabular-nums text-[#E9ECF4]">
              {categorias === undefined ? "—" : activas.length}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Disponibles para registrar gastos
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm shadow-black/10">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400">Archivadas</p>
              <Archive className="size-4 text-slate-500" />
            </div>

            <p className="mt-2 text-2xl font-bold tabular-nums text-[#E9ECF4]">
              {categorias === undefined ? "—" : archivadas.length}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Conservan su historial
            </p>
          </div>
        </div>

        {/* Agregar categoría */}
        <section className="mb-6 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm shadow-black/10 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
              <Plus className="size-4" />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#E9ECF4]">
                Agregar categoría
              </h2>
              <p className="text-xs text-slate-400">
                Crea una categoría para clasificar tus gastos.
              </p>
            </div>
          </div>

          <form onSubmit={agregar} className="flex gap-2">
            <Input
              value={nuevo}
              maxLength={60}
              placeholder="Ej. Papelería, publicidad, servicios..."
              className="h-11 min-w-0 rounded-xl border-white/[0.10] bg-[#171923] text-[#E9ECF4] shadow-none placeholder:text-slate-500 focus-visible:border-violet-400 focus-visible:ring-violet-500/20"
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setNuevo(e.target.value)
              }
            />

            <Button
              type="submit"
              disabled={agregando || !nuevo.trim()}
              className="h-11 shrink-0 rounded-xl bg-violet-600 px-4 text-white shadow-sm transition hover:bg-violet-500"
            >
              {agregando ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <Plus className="size-4 sm:mr-1.5" />
                  <span className="hidden sm:inline">Agregar</span>
                </>
              )}
              <span className="sr-only">Agregar categoría</span>
            </Button>
          </form>
        </section>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-sm text-rose-300"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Cargando */}
        {categorias === undefined && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[#202432] py-12 text-sm text-slate-400">
            <Loader2 className="size-5 animate-spin text-violet-400" />
            Cargando categorías...
          </div>
        )}

        {/* Activas */}
        {categorias !== undefined && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#E9ECF4]">
                  Tus categorías
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Disponibles al registrar un gasto.
                </p>
              </div>

              <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-xs font-semibold text-violet-300">
                {activas.length} activas
              </span>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-2 shadow-sm shadow-black/10">
              {activas.length > 0 ? (
                <ul className="divide-y divide-white/[0.06]">
                  {activas.map((categoria) => (
                    <FilaCategoria key={categoria.id} categoria={categoria} />
                  ))}
                </ul>
              ) : (
                <div className="px-5 py-10 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                    <ReceiptText className="size-6" />
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-[#E9ECF4]">
                    No tienes categorías activas
                  </h3>

                  <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
                    Agrega una categoría o restaura una archivada para comenzar
                    a organizar tus gastos.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Archivadas */}
        {categorias !== undefined && archivadas.length > 0 && (
          <section className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-300">
                  Categorías archivadas
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Puedes restaurarlas cuando vuelvas a utilizarlas.
                </p>
              </div>

              <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-slate-400">
                {archivadas.length}
              </span>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-2 shadow-sm shadow-black/10">
              <ul className="divide-y divide-white/[0.06]">
                {archivadas.map((categoria) => (
                  <FilaCategoria key={categoria.id} categoria={categoria} />
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Nota */}
        <div className="mt-6 flex items-start gap-2 rounded-xl border border-white/[0.08] bg-[#202432] p-3">
          <Info className="mt-0.5 size-4 shrink-0 text-violet-400" />
          <p className="text-xs leading-relaxed text-slate-400">
            Si una categoría tiene gastos asociados, no podrás eliminarla.
            Puedes archivarla para conservar tu historial financiero.
          </p>
        </div>
      </div>
    </div>
  );
}
