import Link from "next/link";
import { ShieldCheck, Mail } from "lucide-react";
import { Logo } from "@/components/layout/logo";

const columns = [
  {
    title: "Servicios de Graduación",
    links: [
      { href: "/services", label: "Los 5 Pilares de Graduación" },
      {
        href: "/services/scale",
        label: "Escala Oficial y Errores de Imprenta",
      },
      { href: "/services/process", label: "Proceso de Laboratorio" },
      { href: "/services/packaging", label: "Guía de Embalaje Seguro" },
    ],
  },
  {
    title: "Plataforma",
    links: [
      { href: "/pricing", label: "Tarifas de Servicios" },
      { href: "/verify", label: "Verificador de Certificados" },
      { href: "/population", label: "Reporte de Población" },
      { href: "/signup", label: "Crear Cuenta" },
    ],
  },
  {
    title: "Marco Legal",
    links: [
      { href: "/terms", label: "Términos y Condiciones" },
      { href: "/privacy-policy", label: "Política de Privacidad" },
      { href: "/grading-policy", label: "Política de Calificación" },
      { href: "/refunds", label: "Política de Reembolsos" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-background/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="space-y-4">
            <Logo size="lg" />
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              Laboratorio oficial de certificación y encapsulado de cartas
              coleccionables. Estandarización técnica, encapsulado y
              trazabilidad inmutable para el coleccionismo de alta gama.
            </p>
            <ul className="space-y-2 text-xs text-muted-foreground pt-1">
              <li className="flex items-center gap-2">
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0 text-emerald"
                  aria-hidden="true"
                />
                <span>Certificación Oficial e Inviolable</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail
                  className="h-3.5 w-3.5 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <Link
                  href="/contact"
                  className="hover:text-gold transition-colors"
                >
                  Atención y Mesa de Entrada
                </Link>
              </li>
            </ul>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border/60 pt-6 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Royal Mint Certification. Todos los derechos reservados.</p>
          <p>
            Pokémon, Magic: The Gathering, Yu-Gi-Oh!, Panini y marcas citadas
            son propiedad de sus respectivos titulares. Royal Mint Certification
            es un laboratorio de autenticación y certificación independiente.
          </p>
        </div>
      </div>
    </footer>
  );
}
