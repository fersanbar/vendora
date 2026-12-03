
import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  Megaphone,
  Package,
  Receipt,
  TrendingUp,
  WifiOff,
  Home,
  Wallet,
  Sparkles,
  Boxes,
  ShoppingCart,
  Activity,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { PLAN } from "@/config/plan";
import { calcularPedido, formatMXN } from "@/lib/money";
import { PublicLayout } from "./PublicLayout";
import logoIcon from "@/assets/vendora-icon.png";

const CTA = "/login?crear=1";

const PROBLEMAS = [
  {
    titulo: "Las comisiones se comen tu margen",
    texto: "Cada canal descuenta distinto. Sin el desglose de cada pedido no sabes qué producto te deja dinero y cuál te cuesta.",
  },
  {
    titulo: "Compras el mismo producto a precios distintos",
    texto: "Tu costo real cambia con cada compra. Si no lo llevas al día, tu utilidad es una suposición.",
  },
  {
    titulo: "Utilidad no es dinero disponible",
    texto: "Parte de lo que vendes sigue pendiente de liberación. Una cosa es lo que ganaste y otra lo que ya puedes usar.",
  },
  {
    titulo: "Tu negocio vive en Excel y en tu cabeza",
    texto: "Inventario, gastos y publicidad en lugares distintos, sin una sola cifra en la que puedas confiar.",
  },
];

const PASOS = [
  {
    numero: "01",
    titulo: "Registra tus compras",
    texto: "Cantidad y costo real por pieza, aunque pagues distinto por el mismo producto. Tus existencias se actualizan solas.",
    icono: ShoppingCart,
  },
  {
    numero: "02",
    titulo: "Captura cada venta",
    texto: "Con el desglose que te da tu canal: ingreso por productos, cargo por venta, envío e impuestos.",
    icono: Receipt,
  },
  {
    numero: "03",
    titulo: "Mira lo que de verdad ganas",
    texto: "Utilidad, margen y ROI por pedido, por producto y por canal, y cuánto dinero tienes pendiente de liberar.",
    icono: TrendingUp,
  },
];

const FUNCIONES: { icono: LucideIcon; titulo: string; texto: string }[] = [
  {
    icono: Receipt,
    titulo: "Desglose por pedido",
    texto: "Varios productos en un pedido, con el envío y los impuestos del pedido completo.",
  },
  {
    icono: TrendingUp,
    titulo: "Utilidad y ROI reales",
    texto: "Con el costo promedio de tus compras, por producto y por canal.",
  },
  {
    icono: Calculator,
    titulo: "Calcula antes de comprar",
    texto: "Pon un costo de referencia y ve la ganancia posible sin tener el producto.",
  },
  {
    icono: Package,
    titulo: "Inventario con costo",
    texto: "Compras, ajustes y existencias al día, con alerta si vendes más de lo que registraste.",
  },
  {
    icono: ArrowLeftRight,
    titulo: "Flujo de efectivo",
    texto: "Lo que realmente entra y sale, separado de la utilidad y del dinero pendiente de liberar.",
  },
  {
    icono: Megaphone,
    titulo: "Gastos y publicidad",
    texto: "Registra tus gastos y tu inversión en anuncios, con ROAS cuando sepas las ventas atribuidas.",
  },
  {
    icono: WifiOff,
    titulo: "Funciona sin internet",
    texto: "Registra en una bodega o una tienda sin señal. Se sincroniza cuando regresa la conexión.",
  },
];

const INCLUYE = [
  "Todas las funciones, sin límites escondidos",
  "Inventario, compras, ventas, gastos y publicidad",
  "Utilidad, margen, ROI y flujo de efectivo",
  "App instalable en iPhone y Android",
  "Funciona sin internet",
  "Pago seguro con Mercado Pago",
];

const PREGUNTAS = [
  {
    p: "¿Necesito tarjeta para la prueba?",
    r: `Sí. La prueba de ${PLAN.diasPrueba} días se activa registrando tu medio de pago en Mercado Pago. Durante la prueba no se te cobra la mensualidad y puedes cancelar antes de que termine.`,
  },
  {
    p: "¿Qué pasa cuando termina la prueba?",
    r: `Se cobra $${PLAN.precioMxn} MXN al mes de forma automática, hasta que cancelas. Puedes cancelar cuando quieras desde la app.`,
  },
  {
    p: "¿Funciona sin internet?",
    r: "Sí. Puedes registrar compras, ventas y gastos sin conexión; se sincronizan cuando vuelve la señal.",
  },
  {
    p: "¿Se conecta con Mercado Libre y Amazon?",
    r: "Todavía no: hoy capturas tus datos manualmente. Cuando existan integraciones usarán únicamente las APIs oficiales de cada plataforma.",
  },
  {
    p: "¿Mis datos están seguros?",
    r: "Cada cuenta solo puede ver sus propios datos. No pedimos ni guardamos las contraseñas de tus marketplaces.",
  },
  {
    p: "¿Hay app en la App Store o Google Play?",
    r: "Hoy se instala desde el navegador: en iPhone abre VENDORA en Safari y elige Compartir → Agregar a pantalla de inicio.",
  },
];

const ejemplo = calcularPedido({
  lineas: [
    {
      cantidad: 1,
      precio_unitario: 386.1,
      comision: 42.47,
      cargo_fijo: 0,
      costo_unitario: 250,
    },
    {
      cantidad: 1,
      precio_unitario: 318,
      comision: 34.98,
      cargo_fijo: 0,
      costo_unitario: 200,
    },
  ],
  costo_envio: 119.2,
  impuestos: 35.2,
});

function Fila({
  etiqueta,
  valor,
  clase = "text-neutral-400",
}: {
  etiqueta: string;
  valor: string;
  clase?: string;
}) {
  return (
    <div className={`flex justify-between gap-4 text-sm ${clase}`}>
      <span>{etiqueta}</span>
      <span className="shrink-0 tabular-nums">{valor}</span>
    </div>
  );
}

function FloatingActivity() {
  return (
    <>
      <div className="floating-card floating-card-one absolute -left-8 top-[12%] z-20 hidden w-[205px] rounded-2xl border border-white/10 bg-[#202432]/95 p-4 shadow-2xl backdrop-blur-xl lg:block">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10">
            <TrendingUp className="size-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500">Nueva venta</p>
            <p className="text-xs font-semibold text-white">Mercado Libre</p>
          </div>
          <span className="ml-auto size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
        </div>
        <p className="mt-4 text-lg font-bold text-white">$704.10</p>
        <p className="mt-1 text-[10px] text-emerald-400">Venta registrada</p>
      </div>

      <div className="floating-card floating-card-two absolute -right-5 top-[35%] z-20 hidden w-[190px] rounded-2xl border border-white/10 bg-[#202432]/95 p-4 shadow-2xl backdrop-blur-xl lg:block">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10">
            <Package className="size-4 text-violet-300" />
          </div>
          <p className="text-xs font-semibold text-white">Inventario</p>
        </div>
        <p className="mt-4 text-xl font-bold text-white">248 unidades</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="inventory-progress h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400" />
        </div>
        <p className="mt-2 text-[10px] text-slate-500">Existencias actualizadas</p>
      </div>

      <div className="floating-card floating-card-three absolute -bottom-8 left-[5%] z-20 hidden w-[190px] rounded-2xl border border-emerald-400/15 bg-[#202432]/95 p-4 shadow-2xl backdrop-blur-xl lg:block">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10">
            <Wallet className="size-4 text-emerald-400" />
          </div>
          <p className="text-xs font-semibold text-white">Utilidad del periodo</p>
        </div>
        <p className="mt-3 text-xl font-bold text-emerald-400">
          {formatMXN(ejemplo.utilidad ?? 0)}
        </p>
        <p className="mt-1 text-[10px] text-slate-500">Después de costos y cargos</p>
      </div>
    </>
  );
}

function DashboardPreview() {
  const metricas = [
    {
      label: "Ingresos",
      value: formatMXN(ejemplo.ingreso),
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      icon: Receipt,
      change: "Venta registrada",
    },
    {
      label: "Utilidad",
      value: formatMXN(ejemplo.utilidad ?? 0),
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      icon: TrendingUp,
      change: "Ganancia real",
    },
    {
      label: "Neto a recibir",
      value: formatMXN(ejemplo.neto),
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      icon: Wallet,
      change: "Después de cargos",
    },
    {
      label: "ROI",
      value: `${ejemplo.roiPct ?? 0}%`,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      icon: Calculator,
      change: "Retorno de inversión",
    },
  ];

  const barras = [32, 48, 40, 65, 52, 78, 60, 88, 70, 95, 75, 100];

  return (
    <div className="dashboard-scene relative mx-auto w-full max-w-[700px]">
      <div className="dashboard-glow pointer-events-none absolute -inset-10 rounded-full" />

      <div className="dashboard-window relative overflow-hidden rounded-2xl border border-white/15 bg-[#191D28] shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
        <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-4 sm:px-5">
          <div className="flex items-center gap-3">
            <img src={logoIcon} alt="VENDORA" className="size-9 rounded-xl object-cover" />
            <span className="text-lg font-bold tracking-[0.04em] text-white">VENDORA</span>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span className="hidden text-xs sm:block">Vista general</span>
            <div className="size-7 rounded-full border border-white/10 bg-[#30384A]" />
          </div>
        </div>

        <div className="flex min-w-0">
          <aside className="hidden w-14 shrink-0 flex-col items-center gap-6 border-r border-white/[0.07] py-6 sm:flex">
            {[Home, Package, Receipt, Wallet, TrendingUp].map((Icon, i) => (
              <div
                key={i}
                className={`flex size-9 items-center justify-center rounded-xl transition ${
                  i === 0
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-600/30"
                    : "text-slate-500"
                }`}
              >
                <Icon className="size-4" />
              </div>
            ))}
          </aside>

          <div className="min-w-0 flex-1 p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-wider text-slate-500">RESUMEN GENERAL</p>
                <h3 className="mt-1 text-lg font-semibold text-white">Tu negocio</h3>
              </div>
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[10px] text-slate-400">
                Este periodo
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {metricas.map((m, i) => (
                <div
                  key={m.label}
                  className={`metric-card rounded-xl border border-white/[0.07] bg-[#202532] p-3 sm:p-4 metric-delay-${i + 1}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-slate-400 sm:text-xs">{m.label}</p>
                    <div className={`flex size-7 items-center justify-center rounded-lg ${m.bg}`}>
                      <m.icon className={`size-3.5 ${m.color}`} />
                    </div>
                  </div>
                  <p className="mt-3 truncate text-base font-semibold text-white sm:text-xl">
                    {m.value}
                  </p>
                  <p className={`mt-1 text-[9px] ${m.color}`}>{m.change}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#202532] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-white">Actividad del negocio</p>
                  <p className="mt-1 text-[10px] text-slate-500">Visualización ilustrativa</p>
                </div>
                <Activity className="size-4 text-violet-400" />
              </div>

              <div className="relative mt-5 flex h-28 items-end gap-1.5">
                <div className="absolute inset-0 flex flex-col justify-between">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="border-t border-dashed border-white/[0.07]" />
                  ))}
                </div>
                {barras.map((height, i) => (
                  <div
                    key={i}
                    className="chart-bar relative flex-1 rounded-t-sm bg-gradient-to-t from-violet-700 to-blue-400"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${i * 65}ms`,
                    }}
                  />
                ))}
              </div>
              <div className="mt-3 flex justify-between text-[9px] text-slate-500">
                <span>Semana 1</span>
                <span>Semana 2</span>
                <span>Semana 3</span>
                <span>Semana 4</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
              <div>
                <p className="text-[10px] text-slate-400">Utilidad de esta venta</p>
                <p className="mt-1 text-sm font-semibold text-emerald-400">
                  {formatMXN(ejemplo.utilidad ?? 0)}
                </p>
              </div>
              <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10">
                <TrendingUp className="size-4 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.07] px-4 py-2 text-center text-[9px] text-slate-600">
          VENDORA · Vista ilustrativa del producto
        </div>
      </div>

      <FloatingActivity />

      <div className="absolute -bottom-9 -right-3 hidden w-36 rounded-2xl border border-white/20 bg-[#191D28] p-3 shadow-2xl sm:block md:-right-8 md:w-40">
        <div className="flex items-center justify-between">
          <div className="flex size-7 items-center justify-center rounded-lg bg-violet-600">
            <Wallet className="size-3.5 text-white" />
          </div>
          <span className="text-[9px] text-emerald-400">Activo</span>
        </div>
        <p className="mt-4 text-[10px] text-slate-400">Utilidad registrada</p>
        <p className="mt-1 text-base font-semibold text-white">
          {formatMXN(ejemplo.utilidad ?? 0)}
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="inventory-progress h-full rounded-full bg-violet-500" />
        </div>
        <p className="mt-2 text-[9px] text-slate-500">Tu negocio, bajo control.</p>
      </div>
    </div>
  );
}

export function LandingPage() {
  useEffect(() => {
    const elementos = document.querySelectorAll<HTMLElement>(".reveal");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elementos.forEach((elemento) => elemento.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      },
    );

    elementos.forEach((elemento) => observer.observe(elemento));

    return () => observer.disconnect();
  }, []);

  return (
    <PublicLayout>
      <main className="overflow-hidden bg-[#171923] text-[#E9ECF4]">
        {/* HERO */}
        <section className="hero-section relative isolate">
          <div className="hero-grid pointer-events-none absolute inset-0" />
          <div className="hero-aurora pointer-events-none absolute -right-40 -top-48 size-[650px] rounded-full" />
          <div className="hero-aurora hero-aurora-secondary pointer-events-none absolute -bottom-80 -left-40 size-[600px] rounded-full" />

          <div className="relative mx-auto grid max-w-[1500px] items-center gap-16 px-5 pb-28 pt-20 md:px-8 md:pt-28 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">
            <div className="hero-copy relative z-10">
              <div className="hero-pill inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-4 py-2 text-xs font-medium text-violet-300">
                <Sparkles className="size-3.5" />
                Control inteligente para tu negocio
                <span className="size-1.5 rounded-full bg-emerald-400" />
              </div>

              <h1 className="mt-8 text-5xl font-semibold leading-[1.08] tracking-tight md:text-6xl xl:text-7xl">
                Tu negocio.
                <span className="hero-gradient-text block">Tus números.</span>
                <span className="block text-slate-400">Todo bajo control.</span>
              </h1>

              <p className="mt-7 max-w-lg text-base leading-8 text-slate-400 md:text-lg">
                Controla inventario, compras, ventas y finanzas. Descubre cuánto
                ganas realmente en cada pedido y toma mejores decisiones para
                hacer crecer tu negocio.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={CTA}
                  className="primary-cta inline-flex h-14 items-center justify-center gap-3 rounded-xl px-7 font-semibold text-white"
                >
                  Comenzar gratis
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href="#funciones"
                  className="secondary-cta inline-flex h-14 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-7 text-sm font-medium text-slate-300 transition"
                >
                  Explorar funciones
                  <ArrowRight className="size-4" />
                </a>
              </div>

              <p className="mt-5 text-xs text-slate-500">
                {PLAN.diasPrueba} días de prueba · Después ${PLAN.precioMxn} MXN/mes · Cancela cuando quieras.
              </p>

              <div className="mt-12 flex flex-wrap gap-x-6 gap-y-3 text-xs text-slate-400">
                <span className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-400" />
                  Sin límites escondidos
                </span>
                <span className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-400" />
                  Funciona sin internet
                </span>
              </div>

              <div className="mt-10 flex items-center gap-3 border-t border-white/[0.08] pt-6">
                <div className="flex -space-x-2">
                  <div className="flex size-8 items-center justify-center rounded-full border-2 border-[#171923] bg-violet-500/20">
                    <Package className="size-3.5 text-violet-300" />
                  </div>
                  <div className="flex size-8 items-center justify-center rounded-full border-2 border-[#171923] bg-blue-500/20">
                    <Receipt className="size-3.5 text-blue-300" />
                  </div>
                  <div className="flex size-8 items-center justify-center rounded-full border-2 border-[#171923] bg-emerald-500/20">
                    <TrendingUp className="size-3.5 text-emerald-300" />
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Todo tu negocio, en un solo lugar.
                </p>
              </div>
            </div>

            <div className="hero-dashboard relative z-10">
              <DashboardPreview />
            </div>
          </div>

          <div className="hero-bottom-line pointer-events-none absolute bottom-0 left-0 h-px w-full" />
        </section>

        {/* MARKETPLACES */}
        <section className="relative border-y border-white/[0.07] bg-[#1D2230] py-9">
          <div className="mx-auto max-w-5xl px-5 text-center reveal">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
              Diseñado para negocios que venden en
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 text-lg font-semibold text-slate-300 md:text-xl">
              <span className="marketplace-name">Amazon</span>
              <span className="marketplace-name">Mercado Libre</span>
              <span className="marketplace-name">Marketplace</span>
              <span className="marketplace-name">Instagram</span>
            </div>
          </div>
        </section>

        {/* PROBLEMA */}
        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="max-w-2xl reveal">
              <p className="section-eyebrow">EL PROBLEMA</p>
              <h2 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">
                Vender es solo una parte del negocio.
                <span className="text-slate-500"> Saber ganar es lo importante.</span>
              </h2>
              <p className="mt-5 leading-7 text-slate-400">
                Comisiones, envíos, inventario y gastos pueden convertir una
                venta aparentemente buena en una mala decisión.
              </p>
            </div>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROBLEMAS.map((p, i) => (
                <div
                  key={p.titulo}
                  className={`feature-card reveal reveal-delay-${i + 1} rounded-2xl border border-white/[0.07] bg-[#202432] p-6`}
                >
                  <span className="flex size-10 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10 text-sm font-semibold text-violet-400">
                    0{i + 1}
                  </span>
                  <h3 className="mt-7 font-semibold leading-snug text-white">{p.titulo}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{p.texto}</p>
                  <div className="card-bottom-line mt-6 h-px w-0 bg-gradient-to-r from-violet-500 to-transparent transition-all duration-500" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SOLUCIÓN */}
        <section className="relative overflow-hidden border-y border-white/[0.07] bg-[#1D2230] py-24 md:py-32">
          <div className="section-orb pointer-events-none absolute -right-48 top-0 size-[500px] rounded-full" />
          <div className="relative mx-auto max-w-7xl px-5 md:px-8">
            <div className="mx-auto max-w-3xl text-center reveal">
              <p className="section-eyebrow">CÓMO FUNCIONA</p>
              <h2 className="mt-5 text-4xl font-semibold md:text-5xl">
                Todo conectado.
                <span className="text-slate-500"> Todo más claro.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
                Desde que compras un producto hasta que recibes el dinero de su venta.
                VENDORA te ayuda a seguir cada movimiento.
              </p>
            </div>

            <div className="relative mt-16 grid gap-5 md:grid-cols-3">
              <div className="step-connector pointer-events-none absolute left-[16%] right-[16%] top-6 hidden h-px md:block" />
              {PASOS.map((p, i) => {
                const Icon = p.icono;
                return (
                  <div
                    key={p.titulo}
                    className={`step-card reveal reveal-delay-${i + 1} relative rounded-2xl border border-white/[0.07] bg-[#252B3A] p-8`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
                        <Icon className="size-5" />
                      </div>
                      <span className="text-sm font-semibold tracking-widest text-violet-400/70">
                        {p.numero}
                      </span>
                    </div>
                    <h3 className="mt-7 text-xl font-semibold text-white">{p.titulo}</h3>
                    <p className="mt-4 text-sm leading-7 text-slate-400">{p.texto}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FUNCIONES */}
        <section id="funciones" className="scroll-mt-20 py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="reveal">
              <p className="section-eyebrow">HERRAMIENTAS</p>
              <div className="mt-5 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <h2 className="max-w-2xl text-4xl font-semibold md:text-5xl">
                  Todo lo que necesitas para administrar tu negocio.
                </h2>
                <p className="max-w-sm text-sm leading-7 text-slate-400">
                  Una plataforma para dejar atrás las hojas de cálculo y tener tus
                  números en orden.
                </p>
              </div>
            </div>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FUNCIONES.map(({ icono: Icono, titulo, texto }, i) => {
                const colores = [
                  "text-blue-400 bg-blue-500/10",
                  "text-emerald-400 bg-emerald-500/10",
                  "text-amber-400 bg-amber-500/10",
                  "text-cyan-400 bg-cyan-500/10",
                  "text-pink-400 bg-pink-500/10",
                  "text-violet-400 bg-violet-500/10",
                  "text-blue-400 bg-blue-500/10",
                ];

                return (
                  <div
                    key={titulo}
                    className={`feature-card reveal reveal-delay-${(i % 3) + 1} rounded-2xl border border-white/[0.07] bg-[#202432] p-7`}
                  >
                    <div className={`flex size-12 items-center justify-center rounded-xl ${colores[i % colores.length]}`}>
                      <Icono className="size-5" />
                    </div>
                    <h3 className="mt-6 text-lg font-semibold text-white">{titulo}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-400">{texto}</p>
                    <div className="card-bottom-line mt-6 h-px w-0 bg-gradient-to-r from-violet-500 to-transparent transition-all duration-500" />
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* EJEMPLO DE UTILIDAD */}
        <section className="relative overflow-hidden border-y border-white/[0.07] bg-[#1D2230] py-24 md:py-32">
          <div className="section-orb pointer-events-none absolute -left-48 bottom-0 size-[550px] rounded-full" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
            <div className="reveal">
              <p className="section-eyebrow">RENTABILIDAD REAL</p>
              <h2 className="mt-5 text-4xl font-semibold md:text-5xl">
                No confundas ingresos con ganancias.
              </h2>
              <p className="mt-6 leading-8 text-slate-400">
                Cada pedido tiene sus propios costos. VENDORA te ayuda a
                identificar cuánto te queda después de comisiones, envíos,
                impuestos y costo de los productos.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  "Desglose de cada pedido.",
                  "Costo promedio de inventario.",
                  "Utilidad y ROI por producto.",
                  "Dinero pendiente de liberación.",
                ].map((t) => (
                  <div key={t} className="flex items-center gap-3 text-sm text-slate-300">
                    <div className="flex size-6 items-center justify-center rounded-full bg-emerald-500/10">
                      <Check className="size-3.5 text-emerald-400" />
                    </div>
                    {t}
                  </div>
                ))}
              </div>
            </div>

            <div className="profit-panel reveal reveal-delay-2 rounded-2xl border border-white/10 bg-[#202432] p-6 shadow-2xl sm:p-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs tracking-wider text-slate-500">ANÁLISIS DE PEDIDO</p>
                  <h3 className="mt-1 font-semibold text-white">Venta de ejemplo</h3>
                </div>
                <span className="rounded-lg border border-yellow-500/10 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-300">
                  Mercado Libre
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <Fila etiqueta="Ingreso por productos" valor={formatMXN(ejemplo.ingreso)} clase="text-white" />
                <Fila etiqueta="Cargo por venta" valor={`−${formatMXN(ejemplo.cargos)}`} />
                <Fila etiqueta="Costo por envío" valor={`−${formatMXN(119.2)}`} />
                <Fila etiqueta="Impuestos" valor={`−${formatMXN(35.2)}`} />
                <div className="border-t border-white/10 pt-4">
                  <Fila etiqueta="Neto a depositar" valor={formatMXN(ejemplo.neto)} clase="font-medium text-white" />
                </div>
                <Fila etiqueta="Costo de productos" valor={`−${formatMXN(ejemplo.costo ?? 0)}`} />

                <div className="profit-highlight rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-5">
                  <p className="text-xs text-slate-400">Utilidad de esta venta</p>
                  <p className="mt-2 text-3xl font-semibold text-emerald-400">
                    {formatMXN(ejemplo.utilidad ?? 0)}
                  </p>
                  <p className="mt-2 text-xs text-emerald-400">ROI: {ejemplo.roiPct ?? 0}%</p>
                </div>
              </div>
              <p className="mt-4 text-center text-xs text-slate-500">
                Ejemplo ilustrativo con costos de muestra.
              </p>
            </div>
          </div>
        </section>

        {/* PRECIO */}
        <section id="precio" className="scroll-mt-20 py-24 md:py-32">
          <div className="mx-auto max-w-3xl px-5 text-center">
            <div className="reveal">
              <p className="section-eyebrow">PLANES Y PRECIOS</p>
              <h2 className="mt-5 text-4xl font-semibold md:text-5xl">
                Un negocio.
                <span className="text-slate-500"> Una plataforma.</span>
              </h2>
              <p className="mt-5 text-slate-400">
                Todas las herramientas incluidas en un solo plan.
              </p>
            </div>

            <div className="pricing-card reveal mx-auto mt-12 max-w-md rounded-2xl border border-violet-500/30 bg-[#202432] p-8 text-left sm:p-10">
              <div className="flex items-center justify-between">
                <p className="font-semibold tracking-wider text-violet-400">VENDORA COMPLETO</p>
                <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-[10px] font-medium text-violet-300">
                  Todo incluido
                </span>
              </div>

              <p className="mt-6 flex items-baseline gap-2">
                <span className="text-6xl font-semibold text-white">${PLAN.precioMxn}</span>
                <span className="text-sm text-slate-400">MXN / mes</span>
              </p>
              <p className="mt-3 text-sm text-slate-400">{PLAN.diasPrueba} días de prueba gratis.</p>

              <div className="my-8 border-t border-white/10" />
              <ul className="space-y-4 text-sm text-slate-300">
                {INCLUYE.map((t) => (
                  <li key={t} className="flex items-center gap-3">
                    <Check className="size-4 shrink-0 text-emerald-400" />
                    {t}
                  </li>
                ))}
              </ul>

              <Link to={CTA} className="primary-cta mt-9 flex h-14 items-center justify-center gap-2 rounded-xl font-semibold text-white">
                Comenzar prueba gratis
                <ArrowRight className="size-4" />
              </Link>
              <p className="mt-4 text-center text-xs text-slate-500">Cancela cuando quieras.</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="preguntas" className="border-t border-white/[0.07] bg-[#1D2230] py-24">
          <div className="mx-auto max-w-3xl px-5">
            <div className="reveal">
              <p className="section-eyebrow">AYUDA</p>
              <h2 className="mt-5 text-4xl font-semibold">Preguntas frecuentes</h2>
            </div>

            <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {PREGUNTAS.map((q, i) => (
                <details key={q.p} className={`faq-item reveal reveal-delay-${(i % 3) + 1} group`}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 font-medium text-white [&::-webkit-details-marker]:hidden">
                    {q.p}
                    <ChevronDown className="size-4 shrink-0 text-slate-400 transition duration-300 group-open:rotate-180 group-open:text-violet-400" />
                  </summary>
                  <p className="max-w-2xl pb-6 text-sm leading-7 text-slate-400">{q.r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="final-cta relative overflow-hidden border-t border-white/10 py-28 text-center">
          <div className="final-cta-glow pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-3xl px-5 reveal">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10">
              <ShieldCheck className="size-6 text-violet-300" />
            </div>
            <p className="section-eyebrow mt-6">EMPIEZA HOY</p>
            <h2 className="mt-6 text-4xl font-semibold tracking-tight md:text-6xl">
              Tu negocio merece
              <span className="hero-gradient-text block">mejores decisiones.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl leading-7 text-slate-400">
              Ten el control de tus números y descubre el verdadero potencial de tu negocio.
            </p>
            <Link to={CTA} className="primary-cta mt-9 inline-flex h-14 items-center gap-3 rounded-xl px-8 font-semibold text-white">
              Comenzar {PLAN.diasPrueba} días gratis
              <ArrowRight className="size-4" />
            </Link>
            <p className="mt-5 text-xs text-slate-500">
              Sin límites escondidos. Cancela cuando quieras.
            </p>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
