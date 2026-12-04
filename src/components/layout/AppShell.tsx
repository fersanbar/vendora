import { NavLink, Outlet } from "react-router-dom";
import {
  Home,
  Package,
  ShoppingBasket,
  Receipt,
  Wallet,
  Menu,
  ChevronRight,
  LogOut,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/features/auth/useAuth";
import logo from "@/assets/vendora-icon.png";

const items = [
  { to: "/inicio", label: "Inicio", icon: Home, end: true },
  { to: "/inventario", label: "Inventario", icon: Package },
  { to: "/compras", label: "Compras", icon: ShoppingBasket },
  { to: "/ventas", label: "Ventas", icon: Receipt },
  { to: "/finanzas", label: "Finanzas", icon: Wallet },
  { to: "/mas", label: "Más", icon: Menu },
];

export function AppShell() {
  const { user, signOut } = useAuth();

  const nombreUsuario =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Usuario";

  const iniciales = nombreUsuario
    .split(" ")
    .slice(0, 2)
    .map((parte: string) => parte[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-dvh w-full bg-[#171923] text-[#E9ECF4]">
      {/* Sidebar para escritorio */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.07] bg-[#1C202D] lg:flex">
        {/* Logo */}
        <div className="flex h-20 items-center border-b border-white/[0.07] px-6">
          <NavLink to="/inicio" className="flex items-center gap-3">
            <img
              src={logo}
              alt="VENDORA"
              className="h-10 w-auto object-contain"
            />

            <div>
              <p className="text-lg font-bold tracking-tight text-[#E9ECF4]">
                VENDORA
              </p>
            </div>
          </NavLink>
        </div>

        {/* Navegación */}
        <div className="flex-1 px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Menú principal
          </p>

          <nav className="space-y-1">
            {items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `group flex min-h-11 items-center gap-3 rounded-xl px-3 transition-all duration-200 ${
                    isActive
                      ? "bg-violet-500/10 font-semibold text-violet-300 ring-1 ring-inset ring-violet-400/10"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-[#E9ECF4]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`size-[19px] shrink-0 ${
                        isActive ? "stroke-[2.3]" : "stroke-[1.8]"
                      }`}
                    />

                    <span className="flex-1 text-sm">{label}</span>

                    {isActive && (
                      <ChevronRight className="size-4 text-violet-400" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Sesión del usuario */}
        <div className="border-t border-white/[0.07] p-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#202432] p-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#172554] to-[#6336a9] text-sm font-bold text-white shadow-sm">
                {iniciales || <UserRound className="size-5" />}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#E9ECF4]">
                  {nombreUsuario}
                </p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void signOut()}
              className="mt-3 flex w-full items-center gap-2 rounded-lg border border-white/[0.08] bg-[#171923] px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:border-rose-400/20 hover:bg-rose-500/[0.08] hover:text-rose-300"
            >
              <LogOut className="size-4" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Contenido */}
      <main className="min-h-dvh min-w-0 bg-[#171923] pb-24 lg:ml-64 lg:pb-0">
        <Outlet />
      </main>

      {/* Navegación móvil */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.08] bg-[#1C202D]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="mx-auto flex w-full max-w-xl">
          {items.map(({ to, label, icon: Icon, end }) => (
            <li key={to} className="min-w-0 flex-1">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `relative flex min-h-14 flex-col items-center justify-center gap-1 transition-colors ${
                    isActive
                      ? "text-violet-300"
                      : "text-slate-500 hover:text-slate-300"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute top-0 h-0.5 w-8 rounded-full bg-violet-400" />
                    )}

                    <Icon
                      className={`size-5 ${
                        isActive ? "stroke-[2.5]" : "stroke-[1.8]"
                      }`}
                    />

                    <span
                      className={`text-[10px] ${
                        isActive ? "font-semibold" : "font-medium"
                      }`}
                    >
                      {label}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
