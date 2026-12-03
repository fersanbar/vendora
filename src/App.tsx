import { BrowserRouter, Link, Route, Routes, Navigate } from "react-router-dom";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { LoginPage } from "@/features/auth/LoginPage";
import { ProtectedRoute } from "@/features/auth/ProtectedRoute";
import { useAuth } from "@/features/auth/useAuth";
import { ChannelsPage } from "@/features/channels/ChannelsPage";
import { AppShell } from "@/components/layout/AppShell";
import { ProductsPage } from "@/features/products/ProductsPage";
import { ProductDetailPage } from "@/features/products/ProductDetailPage";
import {
  CreditCard,
  ChevronRight,
  Landmark,
  LogOut,
  Store,
  UserRound,
  Settings2,
} from "lucide-react";
import { SuscripcionPage } from "@/features/billing/SuscripcionPage";
import { ResultadoPage } from "@/features/billing/ResultadoPage";
import { InicioPage } from "@/features/home/InicioPage";
import { TaxTypesPage } from "@/features/taxes/TaxTypesPage";
import { PurchasesPage } from "@/features/purchases/PurchasesPage";
import { PurchaseFormPage } from "@/features/purchases/PurchaseFormPage";
import { SalesPage } from "@/features/sales/SalesPage";
import { SaleFormPage } from "@/features/sales/SaleFormPage";
import { FinanzasPage } from "@/features/finance/FinanzasPage";
import { ExpensesPage } from "@/features/expenses/ExpensesPage";
import { ExpenseCategoriesPage } from "@/features/expenses/ExpenseCategoriesPage";
import { AdsPage } from "@/features/ads/AdsPage";
import { FlujoPage } from "@/features/finance/FlujoPage";
import { RentabilidadPage } from "@/features/finance/RentabilidadPage";
import { LandingPage } from "@/features/landing/LandingPage";
import { PrivacyPage, TermsPage } from "@/features/landing/LegalPages";
import { useParams } from "react-router-dom";

function LegacyPurchaseRedirect() {
  const { id } = useParams();
  return <Navigate to={id ? `/compras/${id}` : "/compras"} replace />;
}

function MorePage() {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-full bg-[#171923] px-4 pb-8 pt-5 text-[#E9ECF4] sm:px-6">
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10 text-violet-300">
            <Settings2 size={19} />
          </div>

          <span className="text-xs font-bold uppercase tracking-[0.16em] text-violet-300">
            Configuración
          </span>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#202432] p-4 shadow-sm">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#172554] to-[#6336a9] text-white shadow-sm">
          <UserRound size={22} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#E9ECF4]">Tu cuenta</p>

          <p className="truncate text-xs text-slate-400">{user?.email}</p>
        </div>
      </div>

      <div>
        <p className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-slate-500">
          Administración
        </p>

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#202432] shadow-sm">
          <Link
            to="/mas/canales"
            className="group flex min-h-[76px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-white/[0.035]"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-300 transition-colors group-hover:bg-blue-500/15">
                <Store size={20} />
              </span>

              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#E9ECF4]">
                  Canales de venta
                </span>

                <span className="mt-0.5 block text-xs text-slate-400">
                  Administra tus canales y plataformas
                </span>
              </span>
            </span>

            <ChevronRight className="size-5 shrink-0 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:text-violet-300" />
          </Link>

          <div className="mx-4 border-t border-white/[0.06]" />

          <Link
            to="/mas/impuestos"
            className="group flex min-h-[76px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-white/[0.035]"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300 transition-colors group-hover:bg-violet-500/15">
                <Landmark size={20} />
              </span>

              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#E9ECF4]">
                  Impuestos
                </span>

                <span className="mt-0.5 block text-xs text-slate-400">
                  Configura tasas y tipos de impuestos
                </span>
              </span>
            </span>

            <ChevronRight className="size-5 shrink-0 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:text-violet-300" />
          </Link>

          <div className="mx-4 border-t border-white/[0.06]" />

          <Link
            to="/suscripcion"
            className="group flex min-h-[76px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-white/[0.035]"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300 transition-colors group-hover:bg-emerald-500/15">
                <CreditCard size={20} />
              </span>

              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#E9ECF4]">
                  Suscripción
                </span>

                <span className="mt-0.5 block text-xs text-slate-400">
                  Administra tu plan y facturación
                </span>
              </span>
            </span>

            <ChevronRight className="size-5 shrink-0 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:text-violet-300" />
          </Link>
        </div>
      </div>

      <div className="mt-7">
        <p className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-slate-500">
          Cuenta
        </p>

        <button
          type="button"
          onClick={signOut}
          className="flex min-h-[58px] w-full items-center gap-3 rounded-2xl border border-rose-400/10 bg-[#202432] px-4 text-left text-sm font-semibold text-rose-300 shadow-sm transition-colors hover:border-rose-400/20 hover:bg-rose-500/[0.07]"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-rose-500/10">
            <LogOut size={18} />
          </span>
          Cerrar sesión
        </button>
      </div>

      <p className="mt-8 text-center text-[11px] font-medium tracking-wide text-slate-500">
        VENDORA
      </p>
    </div>
  );
}

function Raiz() {
  const { session, loading } = useAuth();

  if (loading) {
    return <div className="min-h-dvh bg-[#171923]" />;
  }

  return session ? <Navigate to="/inicio" replace /> : <LandingPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Raiz />} />
          <Route path="terminos" element={<TermsPage />} />
          <Route path="privacidad" element={<PrivacyPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="suscripcion/resultado" element={<ResultadoPage />} />

            <Route element={<AppShell />}>
              <Route path="inicio" element={<InicioPage />} />
              <Route path="suscripcion" element={<SuscripcionPage />} />

              {/* Inventario */}
              <Route path="inventario" element={<ProductsPage />} />
              <Route path="inventario/:id" element={<ProductDetailPage />} />

              {/* Compras */}
              <Route path="compras" element={<PurchasesPage />} />
              <Route path="compras/nueva" element={<PurchaseFormPage />} />
              <Route path="compras/:id" element={<PurchaseFormPage />} />

              {/* Redirecciones de rutas anteriores */}
              <Route
                path="inventario/compras/:id"
                element={<LegacyPurchaseRedirect />}
              />
              <Route
                path="inventario/compras/nueva"
                element={<Navigate to="/compras/nueva" replace />}
              />
              <Route
                path="inventario/compras/:id"
                element={<Navigate to="/compras/:id" replace />}
              />

              <Route path="ventas" element={<SalesPage />} />
              <Route path="ventas/nueva" element={<SaleFormPage />} />
              <Route path="ventas/:id" element={<SaleFormPage />} />

              <Route path="finanzas" element={<FinanzasPage />} />
              <Route path="finanzas/flujo" element={<FlujoPage />} />
              <Route
                path="finanzas/rentabilidad"
                element={<RentabilidadPage />}
              />
              <Route path="finanzas/gastos" element={<ExpensesPage />} />
              <Route
                path="finanzas/gastos/categorias"
                element={<ExpenseCategoriesPage />}
              />
              <Route path="finanzas/publicidad" element={<AdsPage />} />

              <Route path="mas" element={<MorePage />} />
              <Route path="mas/canales" element={<ChannelsPage />} />
              <Route path="mas/impuestos" element={<TaxTypesPage />} />

              <Route path="*" element={<Navigate to="/inicio" replace />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
