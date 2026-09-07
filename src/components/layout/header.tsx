import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { getSession } from "@/lib/auth/dal";
import { CartButton } from "@/components/cart/cart-button";
import { MobileMenu, ServicesMenu } from "@/components/layout/header-nav";

export async function Header() {
  const session = await getSession();
  const isCollector = !session || session.role === "collector";

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-background/60 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/45 shadow-elevated">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center">
          <div className="mr-6 md:mr-8 flex items-center">
            <Logo />
          </div>
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href="/"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              Inicio
            </Link>
            <ServicesMenu />
            <Link
              href="/pricing"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              Precios
            </Link>
            <Link
              href="/verify"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              Verificar
            </Link>
            <Link
              href="/population"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              Población
            </Link>
            <Link
              href="/contact"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              Contacto
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {isCollector && <CartButton />}
          {session ? (
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center whitespace-nowrap rounded-full border border-gold/70 bg-white/2 px-4.5 text-sm font-semibold text-white shadow-lg shadow-elevated backdrop-blur-md transition-all duration-200 hover:border-gold hover:bg-gold/15 hover:shadow-gold/15 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              Mi Panel
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center whitespace-nowrap rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
              >
                Iniciar sesión
              </Link>
              <div className="hidden h-4 w-px bg-white/15 mx-0.5 sm:block" />
              <Link
                href="/signup"
                className="hidden h-9 items-center whitespace-nowrap rounded-full border border-gold/70 bg-white/2 px-4.5 text-sm font-semibold text-white shadow-lg shadow-elevated backdrop-blur-md transition-all duration-200 hover:border-gold hover:bg-gold/15 hover:shadow-gold/15 hover:-translate-y-0.5 active:scale-[0.98] sm:inline-flex"
              >
                Crear cuenta
              </Link>
            </>
          )}
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
