import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

export function Pagination({
  currentPage,
  totalPages,
  createPageUrl,
}: {
  currentPage: number;
  totalPages: number;
  createPageUrl: (p: number) => string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="Paginación"
      className="flex items-center justify-center gap-2 mt-6"
    >
      <Button asChild variant="outline" size="sm" disabled={currentPage <= 1}>
        <Link href={createPageUrl(Math.max(1, currentPage - 1))}>
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </Link>
      </Button>
      <span className="text-sm text-muted-foreground">
        Página {currentPage} de {totalPages}
      </span>
      <Button
        asChild
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
      >
        <Link href={createPageUrl(Math.min(totalPages, currentPage + 1))}>
          Siguiente
          <ChevronRight className="h-4 w-4" />
        </Link>
      </Button>
    </nav>
  );
}
