import * as React from "react";
import { SITE_DOMAIN } from "@/lib/data/site-config";

export default function OrderPaidEmail({
  trackingNumber,
}: {
  trackingNumber: string;
}) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <title>Confirmación de pago de orden</title>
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
              Orden {trackingNumber} confirmada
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
            Tu pago ha sido procesado exitosamente. Tu solicitud{" "}
            <strong>{trackingNumber}</strong> ha sido reservada en el sistema.
          </p>
          <div
            style={{
              backgroundColor: "rgba(201, 164, 69, 0.1)",
              border: "1px solid rgba(201, 164, 69, 0.3)",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "24px",
            }}
          >
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: "#c9a445",
                textTransform: "uppercase",
                display: "block",
                marginBottom: "4px",
              }}
            >
              Próximo Paso: Envío al Laboratorio
            </span>
            <span
              style={{
                fontSize: "14px",
                color: "#f8fafc",
                lineHeight: "1.5",
                display: "block",
              }}
            >
              Por favor prepara tu paquete siguiendo nuestra Guía de Embalaje
              Seguro e incluye el número de solicitud en el rótulo.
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
            Puedes descargar tu comprobante y consultar la etiqueta de despacho
            desde tu panel de usuario en {SITE_DOMAIN}.
          </p>
        </div>
      </body>
    </html>
  );
}
