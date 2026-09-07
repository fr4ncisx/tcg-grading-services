import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Iniciar Sesión" };

interface Props {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const { next } = await searchParams;

  return (
    <div className="w-full max-w-md mx-auto px-4 py-8 sm:py-12 flex flex-col items-center">
      <Suspense
        fallback={
          <div className="h-120 w-full animate-pulse rounded-3xl bg-card/60" />
        }
      >
        <LoginForm initialNext={next ?? null} />
      </Suspense>
    </div>
  );
}
