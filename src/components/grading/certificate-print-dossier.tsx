import type { Certificate, GradingReport } from "@/lib/data/types";
import { formatDate } from "@/lib/data/format";
import { formatEvaluatorIdentity } from "@/lib/data/evaluator";
import { SecurityBarcode } from "@/components/grading/security-barcode";
import { SecurityQr } from "@/components/grading/security-qr";
import { generateCertificateSha512 } from "@/lib/data/crypto-hash";
import {
  SITE_DOMAIN,
  SITE_NAME,
  SITE_URL,
  SUPPORT_EMAIL,
} from "@/lib/data/site-config";
import { CheckCircle2 } from "lucide-react";

interface CertificatePrintDossierProps {
  certificate: Certificate;
  report: GradingReport;
  cardName: string;
  cardNumber: string;
  cardRarity?: string;
  gameLabel?: string;
  setName?: string;
  frontImage: string;
  backImage: string;
  crownLabelTitle: string;
  crownBadgeBg: string;
  crownBadgeBorder: string;
  crownBadgeText: string;
  isElite?: boolean;
}

export function CertificatePrintDossier({
  certificate,
  report,
  cardName,
  cardNumber,
  cardRarity = "Rare",
  gameLabel = "Coleccionables",
  setName = "Edición Oficial",
  frontImage,
  backImage,
  crownLabelTitle,
  crownBadgeBg,
  crownBadgeBorder,
  crownBadgeText,
  isElite = false,
}: CertificatePrintDossierProps) {
  const { maskedName, securityHash } = formatEvaluatorIdentity(
    report.graderName,
    certificate.number,
  );
  const cryptoHash = generateCertificateSha512(
    certificate.number,
    certificate.issuedAt,
    report.grade,
    maskedName,
  );

  return (
    <div className="hidden print:block w-full max-w-[194mm] mx-auto font-sans bg-[#fcfbf7] text-slate-900 print:color-adjust-exact select-none">
      <div className="min-h-[275mm] p-6 flex flex-col justify-between border-2 border-slate-900 relative page-break">
        <div className="absolute inset-2 border border-amber-600/40 pointer-events-none" />

        <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-xl border border-amber-500/50 shadow-sm">
              R★
            </div>
            <div>
              <div className="text-xl font-black tracking-widest uppercase font-heading text-slate-950">
                {SITE_NAME}
              </div>
              <p className="text-[8pt] font-extrabold text-slate-600 uppercase tracking-widest">
                Servicio Oficial de Autenticación y Graduación de Cartas
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[7.5pt] uppercase font-bold text-slate-500 block tracking-wider">
              Folio de Certificación
            </span>
            <span className="text-lg font-mono font-black text-slate-950 tracking-wider">
              #{certificate.number}
            </span>
          </div>
        </div>

        <div className="my-4 grid grid-cols-12 gap-6 items-center flex-1">
          <div className="col-span-5 flex flex-col items-center justify-center p-3 bg-slate-100/70 border border-slate-300 rounded-2xl relative shadow-inner">
            <div className="w-31 h-49 rounded-xl border-4 border-slate-800 bg-slate-950 p-1.5 flex flex-col justify-between shadow-xl relative overflow-hidden">
              <div className="rounded-t-md p-1.5 text-center bg-slate-900 border-b border-amber-500/40">
                <div className="text-[7pt] font-black tracking-widest text-amber-400 uppercase font-heading">
                  ROYAL MINT
                </div>
                <div className="text-[6pt] font-bold text-slate-300 truncate">
                  {cardName}
                </div>
                <div className="mt-0.5 flex items-center justify-between text-[6pt] font-mono font-bold text-slate-300 px-0.5">
                  <span className="text-amber-400">
                    {report.grade} {report.letter}
                  </span>
                  <span>#{cardNumber}</span>
                </div>
              </div>

              <div className="flex-1 my-1 rounded-sm overflow-hidden bg-slate-900 flex items-center justify-center border border-white/10 relative">
                {frontImage ? (
                  <img
                    src={frontImage}
                    alt={cardName}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-[8pt] text-slate-500 font-mono">
                    ROYAL SLAB
                  </span>
                )}
              </div>

              <div className="rounded-b-md p-1 text-center bg-slate-900 flex items-center justify-between px-1 text-[5.5pt] font-mono text-slate-400 border-t border-slate-800">
                <span>R-SCORE {report.zScore}</span>
                <span className="text-amber-400">
                  CERT #{certificate.number}
                </span>
              </div>
            </div>

            <div className="mt-3 text-center">
              <span
                className={`inline-block rounded-md px-2.5 py-0.5 text-[8pt] font-black uppercase tracking-wider border ${crownBadgeBg} ${crownBadgeBorder} ${crownBadgeText}`}
              >
                {crownLabelTitle}
              </span>
              <p className="text-[7.5pt] text-slate-600 mt-1 font-medium">
                Graded Case Sellado por Ultrasonido · Filtro UV 99.8%
              </p>
            </div>
          </div>

          <div className="col-span-7 space-y-3.5">
            <div className="p-3 bg-white border border-slate-300 rounded-xl space-y-1">
              <span className="text-[7pt] font-extrabold text-slate-500 uppercase tracking-widest block">
                Especificaciones de la Pieza
              </span>
              <h2 className="text-base font-black font-heading text-slate-950 leading-tight">
                {cardName}
              </h2>
              <p className="text-[8.5pt] text-slate-700 font-semibold">
                {gameLabel} · {setName} · Carta #{cardNumber}
              </p>
              <div className="pt-1 flex flex-wrap gap-x-4 text-[7.5pt] text-slate-600 font-medium">
                <span>
                  <strong>Rareza:</strong> {cardRarity}
                </span>
                <span>
                  <strong>Emisión:</strong> {formatDate(certificate.issuedAt)}
                </span>
                <span>
                  <strong>Estado:</strong> Inviolable
                </span>
              </div>
            </div>

            <div className="p-3 bg-white border-2 border-slate-900 rounded-xl flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[7pt] font-extrabold uppercase text-slate-500 tracking-widest block">
                  Grado Numismático Oficial
                </span>
                <div className="text-sm font-black text-slate-950 uppercase tracking-wider">
                  {report.gradeName} · {report.letter}
                </div>
                <div className="text-[8pt] text-slate-600 font-medium">
                  Índice R-Score:{" "}
                  <strong className="text-slate-950 font-mono">
                    {report.zScore} / 1000 pts
                  </strong>
                </div>
              </div>

              <div className="text-center px-4 py-1 bg-slate-900 text-amber-400 rounded-lg border border-amber-500/50">
                <span className="text-4xl font-black font-heading leading-none block">
                  {report.grade === 10 ? "10" : report.grade}
                </span>
                <span className="text-[6.5pt] font-mono font-bold tracking-widest block uppercase mt-0.5">
                  {isElite ? "ROYAL ELITE" : "CANONICAL GRADE"}
                </span>
              </div>
            </div>

            <div className="p-3 bg-white border border-slate-300 rounded-xl space-y-1.5">
              <span className="text-[7pt] font-extrabold uppercase text-slate-500 tracking-widest block">
                Desglose Técnico de los 5 Subgrados
              </span>
              <div className="grid grid-cols-5 gap-1.5 text-center">
                <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="block text-[7pt] text-slate-500 font-bold uppercase">
                    Centrado
                  </span>
                  <span className="text-base font-black text-slate-950 font-mono">
                    {report.subgrades.centering}
                  </span>
                </div>
                <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="block text-[7pt] text-slate-500 font-bold uppercase">
                    Esquinas
                  </span>
                  <span className="text-base font-black text-slate-950 font-mono">
                    {report.subgrades.corners}
                  </span>
                </div>
                <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="block text-[7pt] text-slate-500 font-bold uppercase">
                    Bordes
                  </span>
                  <span className="text-base font-black text-slate-950 font-mono">
                    {report.subgrades.edges}
                  </span>
                </div>
                <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="block text-[7pt] text-slate-500 font-bold uppercase">
                    Superficie
                  </span>
                  <span className="text-base font-black text-slate-950 font-mono">
                    {report.subgrades.surface}
                  </span>
                </div>
                <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="block text-[7pt] text-slate-500 font-bold uppercase">
                    Tinta
                  </span>
                  <span className="text-base font-black text-slate-950 font-mono">
                    {report.subgrades.ink}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t-2 border-slate-900 grid grid-cols-12 items-center gap-3">
          <div className="col-span-4 space-y-1">
            <SecurityBarcode serial={certificate.number} className="h-6" />
            <span className="font-mono text-[7pt] text-slate-600 block">
              SERIAL: #{certificate.number}
            </span>
          </div>

          <div className="col-span-5 text-center space-y-0.5">
            <div className="h-7 border-b border-slate-400 mx-auto w-36" />
            <span className="text-[7.5pt] uppercase font-bold text-slate-800 block mt-1">
              {maskedName}
            </span>
            <span className="font-mono text-[6.5pt] text-slate-500 font-semibold block uppercase tracking-wider">
              {securityHash}
            </span>
          </div>

          <div className="col-span-3 flex justify-end items-center gap-2">
            <div className="text-right text-[6.5pt] text-slate-600 font-medium">
              <span className="block font-bold text-slate-900">
                VERIFICACIÓN QR
              </span>
              <span>Escanear para ledger</span>
            </div>
            <SecurityQr value={certificate.number} size={50} />
          </div>
        </div>

        <div className="pt-2 text-center text-[6pt] text-slate-500 tracking-wider uppercase border-t border-slate-200 mt-2">
          PÁGINA 1 DE 2 · CERTIFICADO OFICIAL INMUTABLE · {SITE_DOMAIN}
        </div>
      </div>

      <div className="min-h-[275mm] p-6 flex flex-col justify-between border-2 border-slate-900 relative">
        <div className="absolute inset-2 border border-amber-600/40 pointer-events-none" />

        <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between">
          <div>
            <span className="text-[7.5pt] font-black uppercase text-amber-700 tracking-widest block">
              Dossier Técnico Oficial — Anexo de Inspección
            </span>
            <h3 className="text-base font-black font-heading text-slate-950 uppercase">
              Reporte Técnico de Graduación y Cadena de Custodia
            </h3>
          </div>
          <div className="text-right font-mono text-[8pt] text-slate-600 font-bold">
            CERTIFICADO #{certificate.number}
          </div>
        </div>

        <div className="my-3 space-y-1.5">
          <span className="text-[7pt] font-extrabold uppercase text-slate-500 tracking-widest block">
            Registro Fotográfico Perimetral de Alta Resolución
          </span>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-2 bg-white border border-slate-300 rounded-xl flex flex-col items-center">
              <div className="h-44 w-full flex items-center justify-center bg-slate-900/5 rounded-lg overflow-hidden relative">
                {frontImage ? (
                  <img
                    src={frontImage}
                    alt="Anverso"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs font-mono text-slate-400">
                    Anverso no disponible
                  </span>
                )}
              </div>
              <span className="mt-1 text-[7.5pt] font-bold text-slate-700 uppercase">
                Anverso · Cuadrícula de Centrado Óptico
              </span>
            </div>

            <div className="p-2 bg-white border border-slate-300 rounded-xl flex flex-col items-center">
              <div className="h-44 w-full flex items-center justify-center bg-slate-900/5 rounded-lg overflow-hidden relative">
                {backImage ? (
                  <img
                    src={backImage}
                    alt="Reverso"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs font-mono text-slate-400">
                    Reverso no disponible
                  </span>
                )}
              </div>
              <span className="mt-1 text-[7.5pt] font-bold text-slate-700 uppercase">
                Reverso · Matriz de Impresión y Bordes
              </span>
            </div>
          </div>
        </div>

        <div className="my-2 p-3 bg-white border border-slate-300 rounded-xl space-y-1">
          <span className="text-[7pt] font-extrabold uppercase text-slate-500 tracking-widest block">
            Reporte Técnico de Graduación y Observaciones del Evaluador
          </span>
          <p className="text-[8pt] text-slate-700 leading-relaxed">
            {report.graderNotes ||
              "Ejemplar evaluado bajo magnificación óptica e iluminación multi-espectral. Los valores centesimales asignados corresponden estrictamente a la matriz analítica de los 5 subgrados oficiales."}
          </p>
          {report.anomalyCode && (
            <div className="mt-2 p-2 bg-amber-50 border border-amber-300 rounded-lg text-[7.5pt] text-amber-900">
              <strong>
                Anomalía de Imprenta Catalogada {report.anomalyCode}:
              </strong>{" "}
              {report.anomalyName ||
                "Anomalía de manufactura verificada en matriz de imprenta oficial."}
            </div>
          )}
        </div>

        <div className="my-2 p-3 bg-white border border-slate-300 rounded-xl space-y-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1">
            <span className="text-[7pt] font-extrabold uppercase text-slate-500 tracking-widest block">
              Cadena de Custodia e Integridad Criptográfica
            </span>
            <span className="text-[7pt] font-bold text-emerald-700 uppercase flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Trazabilidad Inmutable Verificada
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-[7pt]">
            <div className="p-1.5 bg-slate-50 border border-slate-200 rounded">
              <span className="text-slate-500 block font-semibold">
                1. Mesa de Entrada
              </span>
              <span className="font-bold text-slate-800">Recepción Física</span>
              <span className="text-slate-500 block">
                {formatDate(certificate.issuedAt)}
              </span>
            </div>
            <div className="p-1.5 bg-slate-50 border border-slate-200 rounded">
              <span className="text-slate-500 block font-semibold">
                2. Sala Limpia
              </span>
              <span className="font-bold text-slate-800">
                Inspección Óptica
              </span>
              <span className="text-slate-500 block">Magnificación 100x</span>
            </div>
            <div className="p-1.5 bg-slate-50 border border-slate-200 rounded">
              <span className="text-slate-500 block font-semibold">
                3. Termosellado
              </span>
              <span className="font-bold text-slate-800">Graded Case UV</span>
              <span className="text-slate-500 block">Ultrasonido Sellado</span>
            </div>
            <div className="p-1.5 bg-slate-50 border border-slate-200 rounded">
              <span className="text-slate-500 block font-semibold">
                4. Certificación
              </span>
              <span className="font-bold text-slate-800">Ledger Oficial</span>
              <span className="text-slate-500 block font-mono">
                #{certificate.number}
              </span>
            </div>
          </div>

          <div className="pt-1 text-[6.5pt] font-mono text-slate-500 break-all">
            Hash de Integridad Criptográfica: {cryptoHash}
          </div>
        </div>

        <div className="pt-2 border-t-2 border-slate-900 flex items-center justify-between text-[7pt] text-slate-600">
          <div>
            <span className="font-bold text-slate-900">{SITE_NAME}</span> ·{" "}
            {SITE_URL}
          </div>
          <div>Soporte Oficial: {SUPPORT_EMAIL}</div>
          <div className="font-bold uppercase tracking-wider text-slate-800">
            PÁGINA 2 DE 2 · DOSSIER TÉCNICO
          </div>
        </div>
      </div>
    </div>
  );
}
