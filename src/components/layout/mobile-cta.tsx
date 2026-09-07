import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Session } from "@/lib/auth/session";

export function MobileCta({ session }: { session: Session | null }) {
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 shadow-md backdrop-blur sm:hidden">
      <Link
        href={session ? "/dashboard/new" : "/signup"}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-accent text-sm font-bold text-accent-foreground shadow-xs"
      >
        {session ? "Nueva solicitud" : "Comenzar mi solicitud"}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}
