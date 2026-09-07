import * as React from "react";

export default function OrderReceivedAlertEmail({
  trackingNumber,
}: {
  trackingNumber: string;
}) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <title>Mesa de Graduación y Evaluación</title>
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
              Especímenes ingresados al laboratorio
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
            Tu paquete correspondiente a la orden{" "}
            <strong>{trackingNumber}</strong> ha sido recibido y verificado por
            la mesa de entrada técnica.
          </p>
          <div
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "24px",
            }}
          >
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: "#34d399",
                textTransform: "uppercase",
                display: "block",
                marginBottom: "4px",
              }}
            >
              Estado de Custodia
            </span>
            <span
              style={{ fontSize: "15px", fontWeight: 700, color: "#f8fafc" }}
            >
              Ingresada / En cola de evaluación óptica
            </span>
          </div>
          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              borderTop: "1px solid rgba(255, 255, 255, 0.08)",
              paddingTop: "16px",
              margin: 0,
            }}
          >
            Los evaluadores técnicos comenzarán el examen microscópico de los 5
            subgrados oficiales: Centrado, Esquinas, Bordes, Superficie y Tinta.
          </p>
        </div>
      </body>
    </html>
  );
}
