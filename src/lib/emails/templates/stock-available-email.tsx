import * as React from "react";
import { SITE_URL } from "@/lib/data/site-config";

export default function StockAvailableEmail({
  recipientEmail,
}: {
  recipientEmail: string;
}) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <title>Disponibilidad Habilitada — Graded Cases</title>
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
              ¡Nuevos cupos de graduación disponibles!
            </h1>
          </div>

          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.6,
              color: "#94a3b8",
              margin: "0 0 20px",
            }}
          >
            Hola, te avisamos que se ha habilitado un nuevo lote de graded cases
            ópticos en el Servicio de Certificación oficial. Tu solicitud en
            lista de espera para {recipientEmail} ya se encuentra activa.
          </p>

          <div
            style={{
              backgroundColor: "rgba(201, 164, 69, 0.08)",
              border: "1px solid rgba(201, 164, 69, 0.3)",
              borderRadius: "10px",
              padding: "20px",
              margin: "24px 0",
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#c9a445",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                margin: "0 0 6px",
              }}
            >
              Capacidad Operativa Habilitada
            </p>
            <p
              style={{
                fontSize: "16px",
                fontWeight: 700,
                color: "#f8fafc",
                margin: "0 0 16px",
              }}
            >
              Podés ingresar tus cartas coleccionables ahora mismo
            </p>
            <a
              href={`${SITE_URL}/dashboard/new`}
              style={{
                display: "inline-block",
                backgroundColor: "#c9a445",
                color: "#0d0f12",
                fontWeight: 700,
                fontSize: "13px",
                padding: "12px 24px",
                borderRadius: "8px",
                textDecoration: "none",
                letterSpacing: "0.02em",
              }}
            >
              Iniciar Certificación
            </a>
          </div>

          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              lineHeight: 1.5,
              margin: "0",
            }}
          >
            Los cupos son limitados por estricto orden de confirmación de pedido
            para asegurar los plazos estipulados de entrega.
          </p>
        </div>
      </body>
    </html>
  );
}
