import * as React from "react";

export default function DataExportOtpEmail({ code }: { code: string }) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <title>Código de verificación para descarga de datos personales</title>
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
              Descarga de expediente personal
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
            Se ha solicitado la exportación integral de tus datos personales en
            cumplimiento con el derecho a la portabilidad (RGPD / Ley 25.326).
            Ingresa el siguiente código de verificación de 6 dígitos para
            autorizar y descargar tu archivo seguro:
          </p>
          <div
            style={{
              backgroundColor: "rgba(201, 164, 69, 0.12)",
              border: "1px solid rgba(201, 164, 69, 0.4)",
              borderRadius: "8px",
              padding: "20px",
              textAlign: "center",
              marginBottom: "24px",
            }}
          >
            <span
              style={{
                fontFamily:
                  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                fontSize: "28px",
                fontWeight: 900,
                letterSpacing: "0.25em",
                color: "#f8fafc",
              }}
            >
              {code}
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
            Este código vence en 15 minutos. Si no iniciaste esta solicitud, tu
            cuenta permanece protegida y puedes desestimar este mensaje.
          </p>
        </div>
      </body>
    </html>
  );
}
