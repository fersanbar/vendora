
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  TriangleAlert,
  Wallet,
  TrendingUp,
  Clock3,
  Package,
  ArrowUpRight,
  Plus,
  ShoppingCart,
  Receipt,
  CalendarRange,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { NavegadorMes } from "@/components/NavegadorMes";
import { hoyLocal, periodoActual } from "@/lib/dates";
import { valorInventario } from "@/lib/inventario";
import { formatMXN } from "@/lib/money";
import { CalendarioFinanciero } from "@/features/finance/components/CalendarioFinanciero";
import { flujoEnRango, resumenEnRango } from "@/features/finance/calculos";
import type { RangoFechas } from "@/lib/flujo";
import { useDatosFinancieros } from "@/features/finance/useDatosFinancieros";
import { useProductStats } from "@/features/purchases/useProductStats";
import { SyncStatus } from "@/features/sync/SyncStatus";
import { GraficaUtilidad } from "./GraficaUtilidad";

type TipoPeriodo = "semana" | "mes" | "personalizado";

const dos = (numero: number) => String(numero).padStart(2, "0");

function fechaISO(fecha: Date): string {
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(
    fecha.getDate(),
  )}`;
}

function convertirFecha(fecha: string): Date {
  return new Date(`${fecha.slice(0, 10)}T12:00:00`);
}

function sumarDias(fecha: string, cantidad: number): string {
  const resultado = convertirFecha(fecha);
  resultado.setDate(resultado.getDate() + cantidad);
  return fechaISO(resultado);
}

function obtenerRangoSemana(fecha: string): RangoFechas {
  const dia = convertirFecha(fecha);
  const diaSemana = dia.getDay();
  const diferenciaLunes = diaSemana === 0 ? -6 : 1 - diaSemana;
  const desde = sumarDias(fecha, diferenciaLunes);

  return {
    desde,
    hasta: sumarDias(desde, 6),
  };
}

function obtenerRangoMes(fecha: string): RangoFechas {
  const [anio, mes] = fecha.split("-").map(Number);
  const ultimoDia = new Date(anio, mes, 0).getDate();

  return {
    desde: `${anio}-${dos(mes)}-01`,
    hasta: `${anio}-${dos(mes)}-${dos(ultimoDia)}`,
  };
}

function etiquetaFecha(fecha: string): string {
  return convertirFecha(fecha).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
  });
}

function etiquetaRango(rango: RangoFechas): string {
  if (rango.desde === rango.hasta) {
    return convertirFecha(rango.desde).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return `${etiquetaFecha(rango.desde)} – ${convertirFecha(
    rango.hasta,
  ).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

function construirSerie(
  datos: NonNullable<ReturnType<typeof useDatosFinancieros>>,
  rango: RangoFechas,
) {
  const totalDias =
    Math.round(
      (convertirFecha(rango.hasta).getTime() -
        convertirFecha(rango.desde).getTime()) /
        86400000,
    ) + 1;

  const diasPorGrupo = totalDias <= 31 ? 1 : 7;
  const serie: { mes: string; utilidad: number }[] = [];

  for (
    let inicio = rango.desde;
    inicio <= rango.hasta;
    inicio = sumarDias(inicio, diasPorGrupo)
  ) {
    const finGrupo = sumarDias(inicio, diasPorGrupo - 1);
    const hasta = finGrupo > rango.hasta ? rango.hasta : finGrupo;

    const resumen = resumenEnRango(datos, {
      desde: inicio,
      hasta,
    });

    serie.push({
      mes:
        diasPorGrupo === 1
          ? dos(convertirFecha(inicio).getDate())
          : etiquetaFecha(inicio),
      utilidad: resumen.utilidadNeta,
    });
  }

  return serie;
}

function Tarjeta({
  etiqueta,
  valor,
  nota,
  icono: Icono,
  negativo = false,
}: {
  etiqueta: string;
  valor: string;
  nota?: string;
  icono: typeof Wallet;
  negativo?: boolean;
}) {
  return (
    <div className="group min-w-0 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/30 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-400 sm:text-sm">
          {etiqueta}
        </p>

        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 transition-colors group-hover:bg-violet-500/20">
          <Icono className="size-[18px]" />
        </div>
      </div>

      <p
        className={`mt-4 break-words text-xl font-bold tracking-tight sm:text-2xl ${
          negativo ? "text-rose-400" : "text-[#E9ECF4]"
        }`}
      >
        {valor}
      </p>

      {nota && <p className="mt-1 text-xs text-slate-500">{nota}</p>}
    </div>
  );
}

export function InicioPage() {
  const datos = useDatosFinancieros();
  const stats = useProductStats();

  const [tipoPeriodo, setTipoPeriodo] = useState<TipoPeriodo>("mes");
  const [fechaReferencia, setFechaReferencia] = useState(hoyLocal());
  const [desdePersonalizado, setDesdePersonalizado] = useState(
    `${periodoActual()}-01`,
  );
  const [hastaPersonalizado, setHastaPersonalizado] = useState(hoyLocal());
  const [accionesAbiertas, setAccionesAbiertas] = useState(false);

  if (datos === undefined) {
    return (
      <div className="min-h-full bg-[#171923] px-4 py-6 text-[#E9ECF4] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1600px] space-y-5">
          <div className="h-10 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-28 animate-pulse rounded-2xl bg-[#202432]" />

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, indice) => (
              <div
                key={indice}
                className="h-32 animate-pulse rounded-2xl bg-[#202432]"
              />
            ))}
          </div>

          <div className="h-72 animate-pulse rounded-2xl bg-[#202432]" />
        </div>
      </div>
    );
  }

  const rango: RangoFechas =
    tipoPeriodo === "semana"
      ? obtenerRangoSemana(fechaReferencia)
      : tipoPeriodo === "mes"
        ? obtenerRangoMes(fechaReferencia)
        : {
            desde: desdePersonalizado,
            hasta: hastaPersonalizado,
          };

  const rangoValido = rango.desde <= rango.hasta;

  const rangoAplicado = rangoValido
    ? rango
    : {
        desde: desdePersonalizado,
        hasta: desdePersonalizado,
      };

  const resumen = resumenEnRango(datos, rangoAplicado);
  const flujo = flujoEnRango(datos, rangoAplicado);

  const valores = stats ? Array.from(stats.values()) : [];
  const capital = valorInventario(valores);
  const negativas = valores.filter((s) => s.stock < 0).length;
  const hoy = hoyLocal();

  const vencidas = datos.ventas.filter(
    (venta) =>
      venta.estado_cobro === "pendiente" &&
      venta.fecha_liberacion_estimada !== null &&
      venta.fecha_liberacion_estimada < hoy,
  ).length;

  const serie = construirSerie(datos, rangoAplicado);

  const hayDatos =
    datos.ventas.length +
      datos.compras.length +
      datos.gastos.length +
      datos.anuncios.length >
    0;

  const utilidadNegativa = resumen.utilidadNeta < 0;
  const flujoNegativo = flujo.flujoNeto < 0;
  const totalAlertas = vencidas + negativas;

  function cambiarPeriodo(tipo: TipoPeriodo) {
    setTipoPeriodo(tipo);

    if (tipo === "personalizado") {
      setDesdePersonalizado((actual) => actual || `${periodoActual()}-01`);
      setHastaPersonalizado((actual) => actual || hoyLocal());
    }
  }

  function navegarPeriodo(direccion: number) {
    if (tipoPeriodo === "semana") {
      setFechaReferencia((actual) => sumarDias(actual, direccion * 7));
      return;
    }

    if (tipoPeriodo === "mes") {
      const fecha = convertirFecha(fechaReferencia);
      fecha.setDate(1);
      fecha.setMonth(fecha.getMonth() + direccion);
      setFechaReferencia(fechaISO(fecha));
    }
  }

  const puedeAvanzar =
    tipoPeriodo === "semana"
      ? obtenerRangoSemana(fechaReferencia).hasta >= hoy
      : tipoPeriodo === "mes"
        ? fechaReferencia.slice(0, 7) >= periodoActual()
        : false;

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-10 pt-5 text-[#E9ECF4] sm:px-6 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Encabezado */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Resumen del negocio
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Consulta el rendimiento de tu negocio.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#202432] p-2">
            <SyncStatus />
          </div>
        </header>

        {/* Estado vacío */}
        {!hayDatos && (
          <div className="mt-6 rounded-2xl border border-dashed border-white/[0.12] bg-[#202432] p-6 text-center shadow-sm sm:p-8">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
              <Package className="size-6" />
            </div>

            <p className="mt-3 font-semibold text-[#E9ECF4]">
              Tu negocio está listo para comenzar
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Registra tu primera compra o venta para ver tus resultados aquí.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                to="/inventario/compras/nueva"
                className="rounded-xl bg-gradient-to-r from-[#172554] to-[#6336a9] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Nueva compra
              </Link>

              <Link
                to="/ventas/nueva"
                className="rounded-xl border border-white/[0.1] bg-[#171923] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-violet-400/30 hover:bg-white/[0.04]"
              >
                Nueva venta
              </Link>
            </div>
          </div>
        )}

        {/* Selector de periodo */}
        <section className="mt-6 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <CalendarRange className="size-[18px]" />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#E9ECF4]">
                    Periodo de análisis
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Consulta el rendimiento de tu negocio.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 rounded-xl border border-white/[0.06] bg-[#171923] p-1 xl:min-w-[360px]">
              {(
                [
                  ["semana", "Semana"],
                  ["mes", "Mes"],
                  ["personalizado", "Personalizado"],
                ] as [TipoPeriodo, string][]
              ).map(([tipo, etiqueta]) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => cambiarPeriodo(tipo)}
                  className={`rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    tipoPeriodo === tipo
                      ? "bg-violet-500/15 text-violet-300 shadow-sm ring-1 ring-violet-400/20"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                  }`}
                >
                  {etiqueta}
                </button>
              ))}
            </div>
          </div>

          {tipoPeriodo === "semana" && (
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => navegarPeriodo(-1)}
                aria-label="Semana anterior"
                className="flex size-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#171923] text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.05] hover:text-violet-300"
              >
                <ChevronLeft className="size-4" />
              </button>

              <div className="text-center">
                <p className="text-sm font-semibold capitalize text-[#E9ECF4]">
                  {etiquetaRango(rango)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Semana de lunes a domingo
                </p>
              </div>

              <button
                type="button"
                onClick={() => navegarPeriodo(1)}
                disabled={puedeAvanzar}
                aria-label="Semana siguiente"
                className="flex size-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#171923] text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.05] hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}

          {tipoPeriodo === "mes" && (
            <div className="mt-4 border-t border-white/[0.07] pt-4">
              <div className="mx-auto max-w-xs">
                <NavegadorMes
                  periodo={fechaReferencia.slice(0, 7)}
                  onChange={(nuevoPeriodo) =>
                    setFechaReferencia(`${nuevoPeriodo}-01`)
                  }
                />
              </div>
            </div>
          )}

          {tipoPeriodo === "personalizado" && (
            <div className="mt-4 grid gap-3 border-t border-white/[0.07] pt-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_auto] xl:items-end">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Desde
                </span>
                <input
                  type="date"
                  value={desdePersonalizado}
                  max={hoy}
                  onChange={(evento) => {
                    const nuevaFecha = evento.target.value;
                    setDesdePersonalizado(nuevaFecha);

                    if (nuevaFecha > hastaPersonalizado) {
                      setHastaPersonalizado(nuevaFecha);
                    }
                  }}
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#171923] px-3 text-sm text-[#E9ECF4] outline-none transition [color-scheme:dark] focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/10"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  Hasta
                </span>
                <input
                  type="date"
                  value={hastaPersonalizado}
                  min={desdePersonalizado}
                  max={hoy}
                  onChange={(evento) =>
                    setHastaPersonalizado(evento.target.value)
                  }
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#171923] px-3 text-sm text-[#E9ECF4] outline-none transition [color-scheme:dark] focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/10"
                />
              </label>

              <div className="hidden xl:block">
                <p className="pb-3 text-xs text-slate-500">
                  Selecciona el intervalo que deseas consultar.
                </p>
              </div>
            </div>
          )}

          {!rangoValido && (
            <p className="mt-3 text-xs font-medium text-rose-400">
              La fecha inicial no puede ser posterior a la fecha final.
            </p>
          )}

          {rangoValido && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
              <p className="text-xs text-slate-500">
                Resultados del periodo seleccionado
              </p>
              <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
                {etiquetaRango(rango)}
              </span>
            </div>
          )}
        </section>

        {/* Indicadores principales */}
        <section className="mt-7">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Tarjeta
              etiqueta="Ventas"
              valor={formatMXN(resumen.ingresos)}
              nota="Ingresos del periodo"
              icono={Wallet}
            />

            <Tarjeta
              etiqueta="Utilidad neta"
              valor={formatMXN(resumen.utilidadNeta)}
              nota={etiquetaRango(rangoAplicado)}
              icono={TrendingUp}
              negativo={utilidadNegativa}
            />

            <Tarjeta
              etiqueta="Capital en inventario"
              valor={formatMXN(capital)}
              nota="Valor de tus existencias"
              icono={Package}
            />

            <Tarjeta
              etiqueta="Pendiente de liberar"
              valor={formatMXN(flujo.pendiente)}
              nota="Ventas pendientes del periodo"
              icono={Clock3}
            />
          </div>

          {resumen.ventasSinCosto > 0 && (
            <p className="mt-3 text-xs text-amber-400">
              {resumen.ventasSinCosto} ventas con costo incompleto no entran en
              el cálculo de utilidad.
            </p>
          )}
        </section>

        {/* Análisis principal y estado del negocio */}
        <section className="mt-6 grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          {/* Gráfica */}
          <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm sm:p-5 lg:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#E9ECF4]">
                  Evolución de utilidad
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {tipoPeriodo === "personalizado" || tipoPeriodo === "semana"
                    ? "Utilidad por día o intervalo"
                    : "Utilidad diaria del mes"}
                </p>
              </div>

              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <TrendingUp className="size-[19px]" />
              </div>
            </div>

            <div className="mt-5 min-h-[220px]">
              <GraficaUtilidad datos={serie} />
            </div>
          </div>

          {/* Estado actual del negocio */}
          <div className="flex min-w-0 flex-col gap-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-5">
              <p className="text-sm font-medium text-slate-400">
                Flujo neto del periodo
              </p>

              <p
                className={`mt-3 text-2xl font-bold ${
                  flujoNegativo ? "text-rose-400" : "text-[#E9ECF4]"
                }`}
              >
                {formatMXN(flujo.flujoNeto)}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Entradas menos salidas de dinero
              </p>

              <Link
                to="/finanzas/flujo"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Ver flujo de efectivo
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm sm:p-5 lg:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[#E9ECF4]">
                    Estado del negocio
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Alertas que requieren atención
                  </p>
                </div>

                <div
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                    totalAlertas > 0
                      ? "bg-rose-500/10 text-rose-400"
                      : "bg-emerald-500/10 text-emerald-400"
                  }`}
                >
                  {totalAlertas > 0 ? (
                    <AlertCircle className="size-5" />
                  ) : (
                    <CheckCircle2 className="size-5" />
                  )}
                </div>
              </div>

              {totalAlertas > 0 ? (
                <div className="mt-4 space-y-3">
                  {vencidas > 0 && (
                    <Link
                      to="/ventas"
                      className="flex items-center justify-between gap-3 rounded-xl border border-rose-400/15 bg-rose-500/[0.08] px-3 py-3 transition hover:bg-rose-500/[0.13]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <TriangleAlert className="size-4 shrink-0 text-rose-400" />
                        <span className="text-xs font-medium text-rose-300">
                          Ventas pendientes vencidas
                        </span>
                      </div>
                      <span className="rounded-lg bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-300">
                        {vencidas}
                      </span>
                    </Link>
                  )}

                  {negativas > 0 && (
                    <Link
                      to="/inventario"
                      className="flex items-center justify-between gap-3 rounded-xl border border-rose-400/15 bg-rose-500/[0.08] px-3 py-3 transition hover:bg-rose-500/[0.13]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <TriangleAlert className="size-4 shrink-0 text-rose-400" />
                        <span className="text-xs font-medium text-rose-300">
                          Productos con stock negativo
                        </span>
                      </div>
                      <span className="rounded-lg bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-300">
                        {negativas}
                      </span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-400/15 bg-emerald-500/[0.08] p-3">
                  <CheckCircle2 className="size-5 shrink-0 text-emerald-400" />
                  <p className="text-xs font-medium text-emerald-300">
                    Todo está en orden. No tienes alertas pendientes.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Calendario financiero */}
        <section className="mt-7">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#E9ECF4]">
              Calendario financiero
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Ventas, compras y movimientos de dinero por día.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#202432] p-3 sm:p-5">
            <CalendarioFinanciero datos={datos} />
          </div>
        </section>

        {/* Accesos financieros */}
        <section className="mt-7">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[#E9ECF4]">
              Análisis financiero
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Explora más información sobre tu negocio.
            </p>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <Link
              to="/finanzas/flujo"
              className="group flex min-h-[82px] items-center justify-between rounded-2xl border border-white/[0.08] bg-[#202432] px-4 py-4 shadow-sm transition-all hover:border-violet-400/30 hover:bg-[#252a3a] sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <Wallet className="size-[19px]" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#E9ECF4]">
                    Flujo de efectivo
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Entradas y salidas de dinero
                  </p>
                </div>
              </div>

              <ChevronRight className="size-5 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-violet-400" />
            </Link>

            <Link
              to="/finanzas/rentabilidad"
              className="group flex min-h-[82px] items-center justify-between rounded-2xl border border-white/[0.08] bg-[#202432] px-4 py-4 shadow-sm transition-all hover:border-violet-400/30 hover:bg-[#252a3a] sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <ArrowUpRight className="size-[19px]" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#E9ECF4]">
                    Rentabilidad por producto y canal
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Descubre qué productos generan más utilidad
                  </p>
                </div>
              </div>

              <ChevronRight className="size-5 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-violet-400" />
            </Link>
          </div>
        </section>
      </div>

      {/* Capa para cerrar acciones rápidas */}
      {accionesAbiertas && (
        <button
          type="button"
          aria-label="Cerrar menú de acciones"
          onClick={() => setAccionesAbiertas(false)}
          className="fixed inset-0 z-40 cursor-default bg-black/40 backdrop-blur-[1px]"
        />
      )}

      {/* Acciones rápidas */}
      <div className="fixed bottom-24 right-4 z-50 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
        <div
          className={`flex flex-col items-end gap-2 transition-all duration-200 ${
            accionesAbiertas
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-3 scale-95 opacity-0"
          }`}
        >
          <Link
            to="/ventas/nueva"
            onClick={() => setAccionesAbiertas(false)}
            tabIndex={accionesAbiertas ? 0 : -1}
            className="flex h-11 w-28 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#202432] text-sm font-semibold text-[#E9ECF4] shadow-xl transition hover:border-violet-400/30 hover:bg-[#292e40]"
          >
            <Receipt className="size-4 text-violet-400" />
            Venta
          </Link>

          <Link
            to="/inventario/compras/nueva"
            onClick={() => setAccionesAbiertas(false)}
            tabIndex={accionesAbiertas ? 0 : -1}
            className="flex h-11 w-28 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#202432] text-sm font-semibold text-[#E9ECF4] shadow-xl transition hover:border-blue-400/30 hover:bg-[#292e40]"
          >
            <ShoppingCart className="size-4 text-blue-400" />
            Compra
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setAccionesAbiertas((abierto) => !abierto)}
          aria-label={
            accionesAbiertas ? "Cerrar acciones" : "Agregar compra o venta"
          }
          aria-expanded={accionesAbiertas}
          className={`flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-[#172554] to-[#6336a9] text-white shadow-xl shadow-indigo-950/25 transition-all duration-200 hover:scale-105 hover:shadow-2xl active:scale-95 ${
            accionesAbiertas ? "rotate-45" : "rotate-0"
          }`}
        >
          <Plus className="size-7" />
        </button>
      </div>
    </div>
  );
}
