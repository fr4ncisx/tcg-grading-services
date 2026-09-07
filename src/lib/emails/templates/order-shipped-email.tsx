import * as React from "react";

export default function OrderShippedEmail({
  trackingNumber,
  trackingCode,
}: {
  trackingNumber: string;
  trackingCode?: string;
}) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <title>Orden despachada</title>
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
                fontSize: "20px",
                fontWeight: 800,
                color: "#f8fafc",
                margin: "8px 0 0",
              }}
            >
              Tu orden {trackingNumber} fue despachada
            </h1>
          </div>
          <p
            style={{
              fontSize: "14px",
              lineHeight: "1.6",
              color: "#cbd5e1",
              margin: "0 0 16px",
            }}
          >
            El proceso de evaluación técnica, autenticación y encapsulado de tu
            orden <strong>{trackingNumber}</strong> ha finalizado con éxito y
            los especímenes se encuentran en camino.
          </p>
          {trackingCode && (
            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "8px",
                padding: "16px",
                marginBottom: "24px",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  display: "block",
                  marginBottom: "4px",
                }}
              >
                Código de Envío Postal
              </span>
              <span
                style={{
                  fontFamily: "ui-monospace, monospace",
                  fontSize: "15px",
                  fontWeight: 800,
                  color: "#c9a445",
                }}
              >
                {trackingCode}
              </span>
            </div>
          )}
          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              borderTop: "1px solid rgba(255, 255, 255, 0.08)",
              paddingTop: "16px",
              margin: 0,
            }}
          >
            Al recibir tu paquete, tus certificados y notas numismáticas se
            revelarán automáticamente en tu colección digital.
          </p>
        </div>
      </body>
    </html>
  );
}
