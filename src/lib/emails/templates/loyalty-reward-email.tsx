import * as React from "react";
import { SITE_DOMAIN } from "@/lib/data/site-config";

export default function LoyaltyRewardEmail({
  collectorName,
  discountCode,
  discountLabel,
  expiresAt,
}: {
  collectorName: string;
  discountCode: string;
  discountLabel: string;
  expiresAt?: string;
}) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <title>Beneficio Exclusivo por Lealtad</title>
      </head>
      <body
        style={{
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          backgroundColor: "#0d0f12",
          color: "#f8fafc",
          margin: 0,
          padding: "32px 16px",
        }}
      >
        <div
          style={{
            maxWidth: "560px",
            margin: "0 auto",
            backgroundColor: "#16191f",
            borderRadius: "12px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            padding: "32px",
          }}
        >
          <div style={{ marginBottom: "24px" }}>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: "#c9a445",
                textTransform: "uppercase",
                letterSpacing: "0.15em",
              }}
            >
              Royal Mint Certification
            </span>
            <h1
              style={{
                fontSize: "22px",
                fontWeight: 800,
                color: "#f8fafc",
                margin: "8px 0 0",
              }}
            >
              ¡Felicitaciones, {collectorName}!
            </h1>
          </div>
          <p
            style={{
              fontSize: "14px",
              lineHeight: "1.6",
              color: "#cbd5e1",
              margin: "0 0 20px",
            }}
          >
            En reconocimiento a tu compromiso y trayectoria certificando piezas
            con nuestro laboratorio, hemos acreditado un beneficio exclusivo en
            tu cuenta para tu próxima graduación.
          </p>
          <div
            style={{
              backgroundColor: "rgba(201, 164, 69, 0.12)",
              border: "1px solid rgba(201, 164, 69, 0.35)",
              borderRadius: "10px",
              padding: "20px",
              textAlign: "center",
              marginBottom: "24px",
            }}
          >
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "#c9a445",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                display: "block",
                marginBottom: "6px",
              }}
            >
              Tu Cupón de Fidelidad
            </span>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 900,
                letterSpacing: "0.12em",
                color: "#ffffff",
                backgroundColor: "#0d0f12",
                border: "1px dashed rgba(201, 164, 69, 0.5)",
                padding: "10px 16px",
                borderRadius: "6px",
                display: "inline-block",
                margin: "6px 0",
              }}
            >
              {discountCode}
            </div>
            <div
              style={{
                fontSize: "16px",
                fontWeight: 700,
                color: "#c9a445",
                marginTop: "6px",
              }}
            >
              Beneficio: {discountLabel}
            </div>
            {expiresAt && (
              <span
                style={{
                  fontSize: "12px",
                  color: "#94a3b8",
                  display: "block",
                  marginTop: "8px",
                }}
              >
                Válido hasta: {expiresAt}
              </span>
            )}
          </div>
          <p
            style={{
              fontSize: "13px",
              lineHeight: "1.6",
              color: "#cbd5e1",
              margin: "0 0 24px",
            }}
          >
            Puedes aplicar este código de un solo uso durante el paso de
            cotización en tu próxima solicitud de certificación desde{" "}
            {SITE_DOMAIN}.
          </p>
          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              borderTop: "1px solid rgba(255, 255, 255, 0.08)",
              paddingTop: "16px",
              margin: 0,
            }}
          >
            Royal Mint Certification — Laboratorio Oficial de Graduación Técnica
            Numismática de Coleccionables.
          </p>
        </div>
      </body>
    </html>
  );
}
