import * as React from "react";
import { SITE_URL, SUPPORT_EMAIL } from "@/lib/data/site-config";

export default function AccountDeletionEmail({
  recipientName,
  deadlineDate,
}: {
  recipientName: string;
  deadlineDate: string;
}) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <title>
          Solicitud de Eliminación de Cuenta — Royal Mint Certification
        </title>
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
              Solicitud de Eliminación de Cuenta
            </h1>
          </div>

          <p
            style={{
              fontSize: "14px",
              lineHeight: "1.6",
              color: "#94a3b8",
              margin: "0 0 16px",
            }}
          >
            Hola {recipientName}, hemos recibido tu solicitud de eliminación
            definitiva de cuenta en Royal Mint Certification.
          </p>

          <div
            style={{
              backgroundColor: "rgba(244, 63, 94, 0.1)",
              border: "1px solid rgba(244, 63, 94, 0.3)",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "24px",
            }}
          >
            <p
              style={{
                fontSize: "13px",
                fontWeight: 700,
                color: "#fda4af",
                margin: "0 0 6px",
              }}
            >
              Período de gracia de 30 días corridos
            </p>
            <p
              style={{
                fontSize: "12px",
                lineHeight: "1.5",
                color: "#fecdd3",
                margin: 0,
              }}
            >
              Disponés hasta el <strong>{deadlineDate}</strong> para reactivar
              tu cuenta simplemente iniciando sesión con tus credenciales
              habituales.
            </p>
          </div>

          <p
            style={{
              fontSize: "13px",
              lineHeight: "1.6",
              color: "#94a3b8",
              margin: "0 0 24px",
            }}
          >
            Si transcurre dicho plazo sin iniciar sesión, tu cuenta,
            credenciales y datos personales serán purgados y anonimizados de
            forma permanente e irreversible conforme a las leyes de privacidad
            vigentes.
          </p>

          <div style={{ textAlign: "center", margin: "28px 0" }}>
            <a
              href={`${SITE_URL}/login`}
              style={{
                display: "inline-block",
                backgroundColor: "#c9a445",
                color: "#0d0f12",
                fontWeight: 700,
                fontSize: "13px",
                padding: "12px 24px",
                borderRadius: "8px",
                textDecoration: "none",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Reactivar mi Cuenta
            </a>
          </div>

          <p
            style={{
              fontSize: "11px",
              color: "#64748b",
              textAlign: "center",
              margin: "24px 0 0",
              borderTop: "1px solid rgba(255, 255, 255, 0.05)",
              paddingTop: "16px",
            }}
          >
            Si no reconocés esta solicitud, iniciá sesión inmediatamente para
            cancelar la baja o contactá a {SUPPORT_EMAIL}.
          </p>
        </div>
      </body>
    </html>
  );
}
