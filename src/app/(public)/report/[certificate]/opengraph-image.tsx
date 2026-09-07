import { ImageResponse } from "next/og";
import { certificates, gradingReports } from "@/lib/data/mocks";
import { cards } from "@/lib/data/catalog";
import { SITE_DOMAIN } from "@/lib/data/site-config";

export const runtime = "nodejs";
export const alt =
  "Certificado Oficial de Graduación | Royal Mint Certification";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface Props {
  params: Promise<{ certificate: string }>;
}

export default async function Image({ params }: Props) {
  const { certificate: certNumber } = await params;

  const certificate = certificates.find((c) => c.number === certNumber);
  const report = certificate
    ? gradingReports.find((r) => r.id === certificate.reportId)
    : undefined;
  const card = report ? cards.find((c) => c.id === report.cardId) : undefined;

  const cardTitle = card
    ? `${card.name} #${card.number}`
    : "Espécimen Numismático";
  const gradeDisplay = report
    ? report.isAuthenticOnly
      ? "AUTH"
      : report.isAltered
        ? "ALT"
        : `${report.grade}`
    : "10";
  const gradeName = report ? report.gradeName : "Royal Pristine";
  const rScore = report ? `${report.zScore}` : "995";

  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#0d0f14",
        color: "#f8fafc",
        padding: "48px 56px",
        fontFamily: "sans-serif",
        justifyContent: "space-between",
        backgroundImage:
          "radial-gradient(circle at 80% 20%, rgba(217, 119, 6, 0.15), transparent 50%)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: "0.15em",
              color: "#e2e8f0",
              textTransform: "uppercase",
            }}
          >
            ROYAL MINT CERTIFICATION
          </span>
          <span
            style={{
              fontSize: 13,
              color: "#d97706",
              fontWeight: 700,
              letterSpacing: "0.1em",
            }}
          >
            LABORATORIO OFICIAL DE AUTENTICACIÓN
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            backgroundColor: "rgba(217, 119, 6, 0.12)",
            border: "1px solid rgba(217, 119, 6, 0.4)",
            borderRadius: 12,
            padding: "8px 20px",
          }}
        >
          <span
            style={{
              fontSize: 18,
              color: "#fbbf24",
              fontWeight: 900,
              fontFamily: "monospace",
            }}
          >
            #{certNumber}
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: 24,
          padding: "36px 44px",
          margin: "24px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: "680px",
          }}
        >
          <span
            style={{
              fontSize: 14,
              color: "#94a3b8",
              fontWeight: 700,
              letterSpacing: "0.1em",
            }}
          >
            ESPECIFICACIÓN DE LA PIEZA
          </span>
          <span
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: "#ffffff",
              marginTop: 6,
            }}
          >
            {cardTitle}
          </span>
          <span style={{ fontSize: 18, color: "#cbd5e1", marginTop: 4 }}>
            {card
              ? `${card.rarity} · Certificación Oficial Inmutable`
              : "Certificado Inmutable"}
          </span>

          {report && (
            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "rgba(0,0,0,0.4)",
                  padding: "6px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <span style={{ fontSize: 10, color: "#94a3b8" }}>CEN</span>
                <span
                  style={{ fontSize: 14, fontWeight: 800, color: "#fbbf24" }}
                >
                  {report.subgrades.centering}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "rgba(0,0,0,0.4)",
                  padding: "6px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <span style={{ fontSize: 10, color: "#94a3b8" }}>COR</span>
                <span
                  style={{ fontSize: 14, fontWeight: 800, color: "#fbbf24" }}
                >
                  {report.subgrades.corners}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "rgba(0,0,0,0.4)",
                  padding: "6px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <span style={{ fontSize: 10, color: "#94a3b8" }}>EDG</span>
                <span
                  style={{ fontSize: 14, fontWeight: 800, color: "#fbbf24" }}
                >
                  {report.subgrades.edges}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "rgba(0,0,0,0.4)",
                  padding: "6px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <span style={{ fontSize: 10, color: "#94a3b8" }}>SUR</span>
                <span
                  style={{ fontSize: 14, fontWeight: 800, color: "#fbbf24" }}
                >
                  {report.subgrades.surface}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "rgba(0,0,0,0.4)",
                  padding: "6px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <span style={{ fontSize: 10, color: "#94a3b8" }}>INK</span>
                <span
                  style={{ fontSize: 14, fontWeight: 800, color: "#fbbf24" }}
                >
                  {report.subgrades.ink}
                </span>
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: 170,
            height: 170,
            borderRadius: 24,
            backgroundColor: "rgba(217, 119, 6, 0.15)",
            border: "2px solid rgba(217, 119, 6, 0.6)",
          }}
        >
          <span
            style={{
              fontSize: 60,
              fontWeight: 900,
              color: "#fbbf24",
              lineHeight: 1,
            }}
          >
            {gradeDisplay}
          </span>
          <span
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: "#f8fafc",
              textTransform: "uppercase",
              marginTop: 4,
            }}
          >
            {gradeName}
          </span>
          <span
            style={{
              fontSize: 11,
              color: "#d97706",
              fontWeight: 700,
              marginTop: 2,
            }}
          >
            R-Score: {rScore}
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: 14, color: "#64748b" }}>
          Verificable con código QR e indexado en el censo público numismático
        </span>
        <span style={{ fontSize: 14, color: "#d97706", fontWeight: 700 }}>
          {SITE_DOMAIN} / verify
        </span>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
