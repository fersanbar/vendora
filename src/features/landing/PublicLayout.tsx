import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Menu } from "lucide-react";
import { EMPRESA } from "@/config/plan";
import logoIcon from "@/assets/vendora-icon.png";

const CTA = "/login?crear=1";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#171923]/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-3">
          <img
            src={logoIcon}
            alt="VENDORA"
            className="size-10 rounded-xl object-cover"
          />
          <span className="text-lg font-bold tracking-[0.04em] text-white">
            VENDORA
          </span>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden items-center gap-8 md:flex">
          {[
            { href: "/#como", label: "Cómo funciona" },
            { href: "/#funciones", label: "Funciones" },
            { href: "/#precio", label: "Precios" },
            { href: "/#preguntas", label: "Preguntas" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-slate-400 transition hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* ACTIONS */}
        <div className="hidden items-center gap-5 sm:flex">
          <Link
            to="/login"
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Iniciar sesión
          </Link>

          <Link
            to={CTA}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
          >
            Empezar gratis
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* MOBILE MENU */}
        <div className="relative sm:hidden">
          <details className="group">
            <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 [&::-webkit-details-marker]:hidden">
              <Menu className="size-5" />
            </summary>

            <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-white/10 bg-[#202432] p-3 shadow-2xl">
              <nav className="flex flex-col">
                {[
                  { href: "/#como", label: "Cómo funciona" },
                  { href: "/#funciones", label: "Funciones" },
                  { href: "/#precio", label: "Precios" },
                  { href: "/#preguntas", label: "Preguntas frecuentes" },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="my-2 border-t border-white/10" />

              <Link
                to="/login"
                className="block rounded-lg px-3 py-3 text-sm text-slate-300"
              >
                Iniciar sesión
              </Link>

              <Link
                to={CTA}
                className="mt-2 flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white"
              >
                Empezar gratis
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#11141D] pb-[env(safe-area-inset-bottom)] text-slate-400">
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          {/* BRAND */}
          <div>
            <Link to="/" className="flex items-center gap-3">
              <img
                src={logoIcon}
                alt="VENDORA"
                className="size-10 rounded-xl object-cover"
              />
              <span className="text-lg font-bold tracking-[0.04em] text-white">
                VENDORA
              </span>
            </Link>

            <p className="mt-3 text-xs text-slate-500">
              Control inteligente para tu negocio.
            </p>
          </div>

          {/* LINKS */}
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <Link to="/privacidad" className="transition hover:text-white">
              Privacidad
            </Link>
            <Link to="/terminos" className="transition hover:text-white">
              Términos
            </Link>
            <a
              href={`mailto:${EMPRESA.correo}`}
              className="transition hover:text-white"
            >
              Contacto
            </a>
          </nav>
        </div>

        <div className="mt-9 border-t border-white/[0.07] pt-6">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} VENDORA. Hecho en México.
          </p>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#171923] text-[#E9ECF4]">
      <PublicHeader />
      {children}
      <PublicFooter />
    </div>
  );
}
