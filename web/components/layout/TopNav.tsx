"use client";
// Menú superior fino: la marca a la izquierda y las pestañas a la derecha.
// En el celular las pestañas pasan a una segunda línea que se puede deslizar.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { MOSTRAR_ML } from "@/lib/config";
import { ThemeToggle } from "./ThemeToggle";

const PESTANAS = [
  { href: "/", texto: "Inicio" },
  { href: "/resumen", texto: "Resumen" },
  { href: "/evolucion", texto: "Evolución" },
  { href: "/empresas", texto: "Empresas" },
  { href: "/mapa", texto: "Mapa" },
  // Oculta hasta que el modelo esté listo (ver lib/config.ts)
  ...(MOSTRAR_ML ? [{ href: "/predicciones", texto: "Predicciones ML" }] : []),
];

export function TopNav({ ultimoDato }: { ultimoDato: string }) {
  const actual = usePathname();
  const activa = (href: string) => (href === "/" ? actual === "/" : actual.startsWith(href));

  // Escritorio: links finos arriba a la derecha
  const enlaces = PESTANAS.map((p) => (
    <Link
      key={p.href}
      href={p.href}
      className={cn(
        "shrink-0 border-b py-1 tabular text-[11px] uppercase tracking-wider transition-colors",
        activa(p.href) ? "border-oil text-fg" : "border-transparent text-dim hover:text-muted",
      )}
    >
      {p.texto}
    </Link>
  ));

  return (
    <>
    <header className="sticky top-0 z-20 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-12 max-w-[1400px] items-center justify-between gap-6 px-4 sm:px-8">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="font-serif text-base font-semibold tracking-tight text-fg">Monitor Vaca Muerta</span>
          <span className="hidden tabular text-[11px] text-dim min-[420px]:inline">
            <span className="text-oil">●</span> datos a {ultimoDato}
          </span>
        </Link>
        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-6 md:flex" aria-label="Secciones">
            {enlaces}
          </nav>
          <a
            href="https://www.linkedin.com/in/nahuel-lautaro-mansilla-astudillo-818857375/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn de Nahuel Mansilla"
            title="LinkedIn"
            className="text-dim transition-colors hover:text-fg"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
            </svg>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
      {/* Celular: menú tipo "píldora" flotante. Va FUERA del header: el desenfoque del header
          (backdrop-blur) haría que "fixed" quede pegado al header y no a la pantalla. */}
      {/* Celular: menú tipo "píldora" flotante abajo, con botones grandes para el dedo */}
      <nav
        className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 flex justify-between border border-border bg-bg/95 p-1 backdrop-blur md:hidden"
        aria-label="Secciones"
      >
        {PESTANAS.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className={cn(
              "flex h-11 flex-1 items-center justify-center tabular text-[11px] uppercase tracking-wide",
              activa(p.href) ? "bg-oil text-bg" : "text-muted active:bg-panel-2",
            )}
          >
            {p.texto === "Predicciones ML" ? "ML" : p.texto}
          </Link>
        ))}
      </nav>
    </>
  );
}
