import { CertificateVerifier } from "@/components/grading/verifier";
export const metadata = { title: "Verificar un Certificado" };
export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-display font-bold tracking-tight">
        Verificar un certificado
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Ingresa el número de 8 dígitos impreso en el certificado para consultar
        el reporte oficial de la carta: grado, letra, denominación, R-Score, 5
        subgrados y censo de población.
      </p>
      <div className="mt-8">
        <CertificateVerifier />
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        La verificación pública es gratuita y no requiere cuenta. Solo se
        muestran reportes con certificado activo.
      </p>
    </div>
  );
}
