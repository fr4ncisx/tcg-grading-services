"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Lock,
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { EvaluatorBadge } from "@/components/grading/evaluator-badge";
import { generateCertificateSha512 } from "@/lib/data/crypto-hash";

interface ChainOfCustodyProps {
  certificateNumber: string;
  issuedAt: string;
  graderName?: string;
  grade: number | string;
  isElite?: boolean;
}

export function ChainOfCustody({
  certificateNumber,
  issuedAt,
  graderName = "Evaluador Oficial #01",
  grade,
}: ChainOfCustodyProps) {
  const [isOpen, setIsOpen] = useState(false);

  const cryptoHash = generateCertificateSha512(
    certificateNumber,
    issuedAt,
    grade,
    graderName,
  );

  return (
    <div className="rounded-2xl border border-border/80 bg-card/80 p-5 sm:p-6 backdrop-blur-md space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald/10 border border-emerald/30 text-emerald">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-heading text-sm sm:text-base font-bold text-foreground">
              Cadena de Custodia e Integridad Criptográfica
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Registro inmutable de certificación y protocolo criptográfico
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald/40 bg-emerald/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald uppercase tracking-wider">
            <Lock className="h-3 w-3" />
            Certificado Inmutable
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-border/60 bg-background/50 p-3 space-y-1">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Hash de Integridad Criptográfica
          </span>
          <code className="font-mono text-[11px] text-gold break-all select-all">
            {cryptoHash}
          </code>
        </div>
        <div className="rounded-xl border border-border/60 bg-background/50 p-3 space-y-1">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Especialista Responsable de Certificación
          </span>
          <EvaluatorBadge
            rawName={graderName}
            seedModifier={certificateNumber}
            size="sm"
          />
        </div>
      </div>

      <div className="space-y-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
          Hitos Verificados de Custodia:
        </span>
        <div className="grid gap-2 sm:grid-cols-4 text-xs">
          <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-background/40 p-2 text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald shrink-0" />
            <span>1. Ingreso y Registro</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-background/40 p-2 text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald shrink-0" />
            <span>2. Microscopía 10x-100x</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-background/40 p-2 text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald shrink-0" />
            <span>3. Sellado </span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-background/40 p-2 text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald shrink-0" />
            <span>4. Certificación y Despacho</span>
          </div>
        </div>
      </div>

      <div className="border-t border-border/60 pt-3">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex w-full items-center justify-between text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-gold" />
            <span>
              Garantías del Servicio, Plazos de Pago y Deslinde Postal
            </span>
          </span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {isOpen && (
          <div className="mt-3 space-y-3 rounded-xl border border-gold/30 bg-gold/5 p-4 text-xs text-muted-foreground leading-relaxed">
            <div className="space-y-1">
              <strong className="text-foreground flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-gold" />
                Deslinde Postal Irrevocable (Ida y Retorno):
              </strong>
              <p>
                Royal Mint Certification no asume responsabilidad patrimonial ni
                legal por extravíos, hurtos, siniestros, roturas o demoras
                imputables a empresas transportistas o de correo postal (Correo
                Argentino, etc.) durante el trayecto de envío hacia el
                laboratorio ni durante el despacho de retorno hacia el cliente.
                El seguro de transporte corre por exclusiva cuenta y orden del
                cliente.
              </p>
            </div>

            <div className="space-y-1 border-t border-border/40 pt-2">
              <strong className="text-foreground flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-gold" />
                Plazo Límite de Pago y Cancelación:
              </strong>
              <p>
                Toda orden creada debe abonarse dentro de las 48 a 72 horas
                hábiles posteriores a su emisión. Excedido dicho plazo sin
                acreditación o envío de comprobante oficial, la solicitud se
                cancela automáticamente liberando la capacidad operativa del
                laboratorio.
              </p>
            </div>

            <div className="space-y-1 border-t border-border/40 pt-2">
              <strong className="text-foreground">
                Garantía Mecánica de Sellado :
              </strong>
              <p>
                El sellado molecular por ultrasonido cuenta con 30 días de
                garantía contra defectos atribuibles exclusivamente al
                ensamblado de fábrica. Cualquier evidencia de forcejeo,
                exposición térmica indebida o solventes químicos anula la
                garantía de inmediato.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
