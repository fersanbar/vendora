import { useState, type FormEvent } from "react";
import {
  Loader2,
  ArrowRight,
} from "lucide-react";

import logoIcon from "@/assets/vendora-icon.png";
import { supabase } from "@/lib/supabase";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { useAuth } from "./useAuth";
import { Link, Navigate, useSearchParams } from "react-router-dom";

import { PLAN } from "@/config/plan";
function traducirError(msg: string): string {
  if (msg.includes("Invalid login credentials"))
    return "Correo o contraseña incorrectos.";
  if (msg.includes("already registered"))
    return "Ese correo ya tiene una cuenta.";
  if (msg.includes("at least"))
    return "La contraseña debe tener al menos 8 caracteres.";

  return "No se pudo completar la operación. Intenta de nuevo.";
}

export function LoginPage() {
  const { session, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [params] = useSearchParams();

  const [modo, setModo] = useState<"entrar" | "crear">(
    params.get("crear") === "1" ? "crear" : "entrar",
  );

  if (!loading && session) return <Navigate to="/inicio" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setAviso(null);

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setEnviando(true);

    try {
      if (modo === "entrar") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) setError(traducirError(error.message));
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) {
          setError(traducirError(error.message));
        } else if (!data.session) {
          setAviso("Cuenta creada. Revisa tu correo para confirmarla.");
        }
      }
    } catch {
      setError("Ocurrió un problema de conexión. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-[#171923] text-[#E9ECF4]">
      {/* HEADER - MISMAS PROPORCIONES QUE PUBLICHEADER */}
      <header className="relative z-10 border-b border-white/[0.07]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src={logoIcon}
              alt="VENDORA"
              className="size-9 rounded-xl object-cover"
            />
            <span className="text-lg font-bold tracking-[0.04em] text-white">
              VENDORA
            </span>
          </Link>

          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-slate-400 sm:inline">
              {modo === "entrar" ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}
            </span>
            <button
              type="button"
              onClick={() => {
                setModo(modo === "entrar" ? "crear" : "entrar");
                setError(null);
                setAviso(null);
              }}
              className="font-semibold text-blue-400 transition hover:text-blue-300"
            >
              {modo === "entrar" ? "Sign up" : "Sign in"}
            </button>
          </div>
        </div>
      </header>

      {/* FONDO */}
      <section className="relative flex flex-1 items-center justify-center px-5 py-16">
        <div className="pointer-events-none absolute left-1/2 top-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/[0.07] blur-[120px]" />

        {/* CARD */}
        <div className="relative w-full max-w-[440px] rounded-2xl border border-white/[0.09] bg-[#202432] p-7 shadow-2xl shadow-black/20 sm:p-9">
          {/* DETALLE SUPERIOR */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {modo === "entrar"
                ? "Bienvenido de nuevo"
                : "Comienza tu prueba gratuita de 7 días"}
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {modo === "entrar"
                ? "Inicia sesión para continuar."
                : "Gratis durante 7 días, después $129 MXN al mes. Cancela cuando quieras."}
            </p>
          </div>

          {modo === "crear" && (
            <p className="text-xs text-neutral-500">
              Después de crear tu cuenta activas tu prueba gratis de{" "}
              {PLAN.diasPrueba} días con Mercado Pago.
            </p>
          )}

          {/* FORMULARIO */}
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-sm font-medium text-slate-300"
              >
                Correo electrónico
              </Label>

              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nombre@correo.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 rounded-xl border-white/10 bg-[#171923] px-4 text-sm text-white placeholder:text-slate-500 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/20"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-medium text-slate-300"
              >
                Contraseña
              </Label>

              <Input
                id="password"
                type="password"
                autoComplete={
                  modo === "entrar" ? "current-password" : "new-password"
                }
                placeholder="Ingresa tu contraseña"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-xl border-white/10 bg-[#171923] px-4 text-sm text-white placeholder:text-slate-500 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/20"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300"
              >
                {error}
              </p>
            )}

            {aviso && (
              <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                {aviso}
              </p>
            )}

            <Button
              type="submit"
              disabled={enviando}
              className="h-12 w-full rounded-xl bg-blue-600 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              {enviando ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  {modo === "entrar" ? "Iniciar sesión" : "Crear cuenta"}
                  <ArrowRight className="ml-2 size-4" />
                </>
              )}
            </Button>
          </form>

          {/* FOOTER DEL CARD */}
          <div className="mt-7 border-t border-white/[0.07] pt-6">
            <p className="text-center text-xs leading-5 text-slate-500">
              Al continuar, aceptas nuestros{" "}
              <Link to="/terminos" className="text-slate-300 hover:text-white">
                términos de servicio
              </Link>{" "}
              y{" "}
              <Link
                to="/privacidad"
                className="text-slate-300 hover:text-white"
              >
                política de privacidad
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
