"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Crosshair,
  DollarSign,
  UploadCloud,
  X,
  Sparkles,
  ShieldCheck,
  Crown,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { GradingRequest, ImperfectionMarker } from "@/lib/data/types";
import type { Card as CatalogCard } from "@/lib/data/catalog";
import { fetchMarketValue } from "@/lib/data/market-api";
import {
  ROYAL_ANOMALIES,
  getCrownLabelDetails,
  levelForGrade,
  type CrownLabelType,
} from "@/lib/data/scale";
import { AcrylicShowcase } from "@/components/grading/acrylic-showcase";
import { sets, games } from "@/lib/data/catalog";
import { formatGrade } from "@/lib/data/format";

interface GraderFormProps {
  request: GradingRequest;
  items: Array<{
    id: string;
    cardId: number;
    quantity: number;
    card?: CatalogCard;
  }>;
}

type MarkerDraft = Pick<
  ImperfectionMarker,
  "side" | "title" | "description" | "x" | "y" | "category"
>;

const SUBGRADES = [
  { key: "centering", label: "Centrado" },
  { key: "corners", label: "Esquinas" },
  { key: "edges", label: "Bordes" },
  { key: "surface", label: "Superficie" },
  { key: "ink", label: "Tinta" },
] as const;

const SCALE_OPTIONS = [
  "1.0",
  "1.5",
  "2.0",
  "2.5",
  "3.0",
  "3.5",
  "4.0",
  "4.5",
  "5.0",
  "5.5",
  "6.0",
  "6.5",
  "7.0",
  "7.5",
  "8.0",
  "8.5",
  "9.0",
  "9.5",
  "10.0",
  "N/A",
];

export function GraderForm({ request, items }: GraderFormProps) {
  const router = useRouter();
  const firstCard = items[0]?.card;

  const [subgrades, setSubgrades] = useState<Record<string, string>>({
    centering: "",
    corners: "",
    edges: "",
    surface: "",
    ink: "",
  });
  const [notes, setNotes] = useState("");
  const [selectedAnomaly, setSelectedAnomaly] = useState<string>("");
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [canvasSide, setCanvasSide] = useState<"front" | "back">("front");
  const [markers, setMarkers] = useState<MarkerDraft[]>([]);
  const [draftPoint, setDraftPoint] = useState<MarkerDraft | null>(null);
  const [marketValue, setMarketValue] = useState<{ average: number } | null>(
    null,
  );
  const canvasRef = useRef<HTMLDivElement>(null);

  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);

  const allSubgradesFilled = Object.values(subgrades).every((v) => v !== "");
  const isFormComplete = Boolean(
    frontImage && backImage && notes.trim().length >= 10 && allSubgradesFilled,
  );

  function readFileAsWebP(file: File, side: "front" | "back") {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("La imagen excede el límite de 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          setSideImage(side, canvas.toDataURL("image/webp", 0.8));
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  function setSideImage(side: "front" | "back", value: string | null) {
    if (side === "front") setFrontImage(value);
    else setBackImage(value);
  }

  function handleCanvasClick(event: React.MouseEvent<HTMLDivElement>) {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setDraftPoint({
      side: canvasSide,
      title: "",
      description: "",
      x,
      y,
      category: "scratch",
    });
  }

  async function handleMarket() {
    const name = firstCard?.name ?? "Carta";
    const result = await fetchMarketValue(name);
    setMarketValue(result);
  }

  async function handleReject() {
    try {
      await fetch(`/api/grader/${request.id}/reject`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "authentication_failed" }),
      });
      toast.error("Carta rechazada por autenticación fallida");
      router.push("/dashboard/grader");
    } catch {
      toast.error("No se pudo registrar el rechazo");
    }
  }

  async function requestOtp() {
    if (!isFormComplete) return;
    setOtpLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_grader_otp" }),
      });
      const data = await res.json();
      if (data.success) {
        toast.info(`OTP Enviado a tu correo. (Dev: ${data.devOtp})`);
        setOtpModalOpen(true);
      } else {
        toast.error("Error al solicitar OTP");
      }
    } catch {
      toast.error("Error de red");
    } finally {
      setOtpLoading(false);
    }
  }

  async function verifyOtpAndEmit() {
    if (!otpCode) return;
    setOtpLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify_grader_otp", otpCode }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(
          "Carta gradeada exitosamente bajo estándar Royal Mint Certification",
        );
        setOtpModalOpen(false);
        router.push("/dashboard/grader");
      } else {
        toast.error(data.error || "Código inválido");
      }
    } catch {
      toast.error("Error de red");
    } finally {
      setOtpLoading(false);
    }
  }

  const calculateGrade = () => {
    const values = Object.values(subgrades)
      .filter((v) => v !== "" && v !== "N/A")
      .map((v) => parseFloat(v));
    if (values.length === 0) return 0;
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const integer = Math.floor(avg);
    const decimal = avg - integer;
    let finalDec = 0;
    if (decimal <= 0.5) {
      finalDec = decimal === 0.5 ? 0.5 : 0.0;
    } else {
      finalDec = 1.0;
    }
    return integer + finalDec;
  };

  const currentGrade = calculateGrade();
  const crownDetails =
    currentGrade > 0
      ? getCrownLabelDetails(currentGrade, {
          anomalyCode: selectedAnomaly || undefined,
        })
      : null;
  const gradeLevel = currentGrade > 0 ? levelForGrade(currentGrade) : null;
  const currentImage = canvasSide === "front" ? frontImage : backImage;
  const currentMarkers = markers.filter((m) => m.side === canvasSide);

  const cardSet = sets.find((s) => s.id === firstCard?.setId);
  const cardGame = games.find((g) => g.id === cardSet?.gameId);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border/80 bg-background/80 p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <h2 className="font-heading text-base font-bold text-foreground">
            Piezas en esta orden
          </h2>
          <button
            type="button"
            onClick={handleMarket}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <DollarSign className="h-3.5 w-3.5 text-emerald" aria-hidden />
            <span>Consultar Mercado</span>
          </button>
        </div>
        {marketValue && (
          <p className="rounded-xl border border-emerald/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald">
            Valor de mercado promedio: ARS $
            {marketValue.average.toLocaleString("es-AR")}
          </p>
        )}
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-border/40 bg-card/60 px-4 py-2.5 text-sm "
            >
              <span className="font-bold text-foreground">
                {item.card?.name} #{item.card?.number}
              </span>
              <span className="text-xs text-muted-foreground">
                × {item.quantity} ejemplar(es)
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-border/80 bg-background/80 p-6 space-y-4 shadow-sm">
        <h2 className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
          <Camera className="h-4 w-4 text-gold" aria-hidden />
          <span>Evidencia Fotográfica de Laboratorio (Fotos Raw)</span>
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["front", "back"] as const).map((side) => {
            const value = side === "front" ? frontImage : backImage;
            const label = side === "front" ? "Frente" : "Reverso";
            return (
              <div key={side} className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Subir {label}
                </p>
                <label
                  htmlFor={`upload-${side}`}
                  className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-card/40 p-4 text-center transition-colors hover:border-gold/40 hover:bg-card/80"
                >
                  <UploadCloud className="h-6 w-6 text-gold" aria-hidden />
                  <span className="text-xs font-semibold text-foreground">
                    Subir fotografía de {label}
                  </span>
                  <input
                    id={`upload-${side}`}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) readFileAsWebP(file, side);
                    }}
                  />
                </label>
                {value ? (
                  <img
                    src={value}
                    alt={label}
                    className="max-h-48 w-full rounded-xl border border-border/80 object-contain bg-card p-2"
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-border/80 bg-background/80 p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <Crosshair className="h-4 w-4 text-gold" aria-hidden />
            <h2 className="font-heading text-base font-bold text-foreground">
              Lienzo de Registro de Defectos e Imperfecciones
            </h2>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-border/80 bg-card p-1">
            <button
              type="button"
              onClick={() => setCanvasSide("front")}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                canvasSide === "front"
                  ? "bg-gold text-gold-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Frente
            </button>
            <button
              type="button"
              onClick={() => setCanvasSide("back")}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                canvasSide === "back"
                  ? "bg-gold text-gold-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Reverso
            </button>
          </div>
        </div>

        <div
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="relative flex h-64 cursor-crosshair items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border/80 bg-card/50"
        >
          {currentImage ? (
            <img
              src={currentImage}
              alt=""
              className="max-h-full object-contain opacity-90 p-2"
            />
          ) : (
            <p className="px-6 text-center text-xs text-muted-foreground ">
              Subí la foto del {canvasSide === "front" ? "frente" : "reverso"} y
              hacé clic en el área del defecto para colocar un marcador.
            </p>
          )}
          {currentMarkers.map((m, idx) => (
            <span
              key={`${m.title}-${idx}`}
              data-marker-id={m.title}
              style={{ left: `${m.x}%`, top: `${m.y}%` }}
              className="marker-pin group absolute -translate-x-1/2 -translate-y-1/2"
            >
              <span className="flex h-6 items-center gap-1 rounded-full bg-gold px-2 text-[10px] font-black text-gold-foreground shadow-md">
                <span>#{idx + 1}</span>
                <span>{m.title || "Ding"}</span>
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMarkers((prev) => prev.filter((item) => item !== m));
                }}
                className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-background text-white"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
        </div>

        {draftPoint && (
          <div className="rounded-2xl border border-gold/40 bg-card/90 p-4 space-y-3">
            <span className=" text-xs font-bold text-gold">
              Nuevo Marcador en{" "}
              {draftPoint.side === "front" ? "Frente" : "Reverso"}
            </span>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Título del defecto"
                value={draftPoint.title}
                onChange={(e) =>
                  setDraftPoint({ ...draftPoint, title: e.target.value })
                }
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground "
              />
              <select
                value={draftPoint.category}
                onChange={(e) =>
                  setDraftPoint({
                    ...draftPoint,
                    category: e.target.value as ImperfectionMarker["category"],
                  })
                }
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground "
              >
                <option value="scratch">Micro-raya</option>
                <option value="whitening">Desgaste blanco</option>
                <option value="print_line">Línea de impresión</option>
                <option value="dent">Marcación de presión</option>
                <option value="crimp">Crimp mecánico</option>
                <option value="foil">Desprendimiento de Foil</option>
                <option value="other">Otro defecto</option>
              </select>
            </div>
            <textarea
              placeholder="Descripción técnica del hallazgo..."
              value={draftPoint.description}
              onChange={(e) =>
                setDraftPoint({ ...draftPoint, description: e.target.value })
              }
              rows={2}
              className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDraftPoint(null)}
                className="h-8 text-xs rounded-xl"
              >
                Cancelar
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  if (!draftPoint.title.trim()) {
                    toast.error("Ingresa un título para el marcador");
                    return;
                  }
                  setMarkers((prev) => [...prev, draftPoint]);
                  setDraftPoint(null);
                }}
                className="h-8 text-xs rounded-xl bg-gold text-gold-foreground font-bold hover:bg-gold/90"
              >
                Guardar Marcador
              </Button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-border/80 bg-background/80 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-orange-400" />
          <h2 className="font-heading text-base font-bold text-foreground">
            Errores de Manufactura e Imprenta (Factory Errors)
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Si la pieza presenta un defecto legítimo de acuñación de imprenta,
          asigna el código correspondiente. Recibirá la etiqueta{" "}
          <strong>Crown Amber ERR</strong> conservando su nota de condición.
        </p>
        <select
          value={selectedAnomaly}
          onChange={(e) => setSelectedAnomaly(e.target.value)}
          className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground "
        >
          <option value="">Sin anomalía de fábrica (Ejemplar Estándar)</option>
          {ROYAL_ANOMALIES.map((a) => (
            <option key={a.code} value={a.code}>
              {a.code} — {a.name} ({a.description})
            </option>
          ))}
        </select>
      </section>

      <section className="rounded-2xl border border-border/80 bg-background/80 p-6 space-y-4 shadow-sm">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="font-heading text-base font-bold text-foreground">
              Calificación de los 5 Subgrados Analíticos (1 a 10)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {SUBGRADES.map((sub) => (
                <div key={sub.key} className="space-y-1">
                  <label
                    htmlFor={`sub-${sub.key}`}
                    className="text-xs font-bold text-muted-foreground"
                  >
                    {sub.label}
                  </label>
                  <select
                    id={`sub-${sub.key}`}
                    value={subgrades[sub.key]}
                    onChange={(e) =>
                      setSubgrades({ ...subgrades, [sub.key]: e.target.value })
                    }
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-bold text-foreground"
                  >
                    <option value="" disabled>
                      Seleccionar grado...
                    </option>
                    {SCALE_OPTIONS.map((val) => (
                      <option key={val} value={val}>
                        {val}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 pt-2">
              <label
                htmlFor="grader-notes"
                className="text-xs font-bold text-muted-foreground"
              >
                Reporte Técnico de Graduación y Observaciones
              </label>
              <textarea
                id="grader-notes"
                rows={4}
                placeholder="Redacta las observaciones ópticas de centrado, superficie y esquinas..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground"
              />
            </div>
          </div>

          <div className="flex flex-col items-center justify-start rounded-2xl border border-border/50 bg-card/40 p-6 space-y-4">
            <h3 className="font-heading text-sm font-bold text-foreground w-full text-center">
              Previsualización del Encapsulado
            </h3>
            {crownDetails && gradeLevel ? (
              <div className="w-full max-w-70">
                <AcrylicShowcase
                  cardName={firstCard?.name || "Carta"}
                  cardDetails={`${cardSet?.year || ""} ${cardGame?.name || ""}`.trim()}
                  rarityDetails={`#${firstCard?.number} — ${firstCard?.rarity}`}
                  gradeValue={formatGrade(currentGrade)}
                  gradeLetter={gradeLevel.letter}
                  gradeName={gradeLevel.name}
                  serialNumber="XXXXXXXX"
                  imageSrc={frontImage || "/placeholder.webp"}
                  theme={crownDetails.labelType as CrownLabelType}
                  subgrades={{
                    centering: subgrades.centering || "-",
                    corners: subgrades.corners || "-",
                    edges: subgrades.edges || "-",
                    surface: subgrades.surface || "-",
                    ink: subgrades.ink || "-",
                  }}
                />
              </div>
            ) : (
              <div className="flex h-100 w-full max-w-70 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background text-center p-6 text-muted-foreground text-xs">
                <Crown className="mb-4 h-8 w-8 opacity-20" />
                <p>
                  Completá los subgrados para previsualizar el grado algorítmico
                  y el Crown Label asignado.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/80 pt-6">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              className="h-10 rounded-xl px-5 text-xs font-bold"
            >
              Rechazar Falsificación (Fallo de Autenticidad)
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-2xl border-border bg-background">
            <AlertDialogHeader>
              <AlertDialogTitle>
                ¿Confirmar rechazo por autenticidad?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción registrará un fallo de autenticidad no encapsulable
                y finalizará la orden en estado `authentication_failed`.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleReject}
                className="rounded-xl bg-destructive text-white"
              >
                Confirmar Rechazo
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button
          onClick={requestOtp}
          disabled={!isFormComplete || otpLoading}
          className="h-10 rounded-xl bg-gold px-6 text-xs font-bold text-gold-foreground hover:scale-[1.02] transition-all hover:bg-gold/90 shadow-md"
        >
          {otpLoading ? "Procesando..." : "Sellar Cápsula y Emitir Certificado"}
        </Button>
      </div>

      <AlertDialog open={otpModalOpen} onOpenChange={setOtpModalOpen}>
        <AlertDialogContent className="rounded-2xl border-border bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald" />
              Firma de Emisión (OTP)
            </AlertDialogTitle>
            <AlertDialogDescription>
              Hemos enviado un código de 6 dígitos a tu correo electrónico de
              especialista. Ingresalo para firmar criptográficamente el reporte
              técnico de graduación.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <input
              type="text"
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              className="w-full text-center tracking-[0.5em] h-12 rounded-xl border border-border bg-card text-lg font-bold text-foreground focus:border-emerald/50 focus:ring-1 focus:ring-emerald/50"
              maxLength={6}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="rounded-xl"
              onClick={() => setOtpModalOpen(false)}
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={verifyOtpAndEmit}
              disabled={otpCode.length !== 6 || otpLoading}
              className="rounded-xl bg-emerald text-emerald-950 font-bold hover:bg-emerald/90"
            >
              {otpLoading ? "Verificando..." : "Firmar e Insertar Reporte"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
