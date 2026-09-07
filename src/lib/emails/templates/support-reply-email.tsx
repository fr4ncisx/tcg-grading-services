import * as React from "react";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/data/site-config";

export default function SupportReplyEmail({
  recipientName,
  subject,
  threadId,
  replyContent,
  isRegisteredUser,
}: {
  recipientName: string;
  subject: string;
  threadId: string;
  replyContent: string;
  isRegisteredUser: boolean;
}) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <title>Respuesta a tu consulta — {SITE_NAME}</title>
      </head>
      <body
        style={{
          margin: 0,
          padding: "32px 16px",
          backgroundColor: "#0d0f12",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          color: "#f8fafc",
        }}
      >
        <div
          style={{
            maxWidth: "580px",
            margin: "0 auto",
            backgroundColor: "#16191f",
            borderRadius: "16px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            padding: "32px",
          }}
        >
          <div
            style={{
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              paddingBottom: "20px",
              marginBottom: "24px",
            }}
          >
            <span
              style={{
                fontSize: "10px",
                fontWeight: 800,
                color: "#c9a445",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
              }}
            >
              Mesa de Entrada y Soporte
            </span>
            <h1
              style={{
                fontSize: "18px",
                fontWeight: 700,
                color: "#f8fafc",
                margin: "8px 0 0",
              }}
            >
              {SITE_NAME}
            </h1>
          </div>

          <p
            style={{
              fontSize: "14px",
              color: "#cbd5e1",
              margin: "0 0 16px",
              lineHeight: "1.6",
            }}
          >
            Hola <strong style={{ color: "#f8fafc" }}>{recipientName}</strong>,
          </p>

          <p
            style={{
              fontSize: "14px",
              color: "#cbd5e1",
              margin: "0 0 20px",
              lineHeight: "1.6",
            }}
          >
            Nuestro equipo ha respondido a tu consulta referente a:{" "}
            <strong style={{ color: "#c9a445" }}>{subject}</strong>
          </p>

          <div
            style={{
              backgroundColor: "#0f1217",
              border: "1px solid rgba(201, 164, 69, 0.25)",
              borderLeft: "4px solid #c9a445",
              borderRadius: "8px",
              padding: "20px",
              margin: "0 0 24px",
            }}
          >
            <p
              style={{
                fontSize: "14px",
                color: "#f8fafc",
                lineHeight: "1.6",
                margin: 0,
                whiteSpace: "pre-line",
              }}
            >
              {replyContent}
            </p>
          </div>

          {isRegisteredUser ? (
            <div style={{ textAlign: "center", margin: "28px 0" }}>
              <a
                href={`${SITE_URL}/dashboard/support?threadId=${threadId}`}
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
                Ver Hilo y Responder en mi Panel
              </a>
            </div>
          ) : (
            <p
              style={{
                fontSize: "12px",
                color: "#94a3b8",
                margin: "0 0 24px",
                lineHeight: "1.6",
              }}
            >
              Si precisás responder o enviar más antecedentes, podés responder
              directamente a este correo oficial a {SUPPORT_EMAIL}.
            </p>
          )}

          <div
            style={{
              borderTop: "1px solid rgba(255, 255, 255, 0.08)",
              paddingTop: "20px",
              marginTop: "24px",
              fontSize: "11px",
              color: "#64748b",
              lineHeight: "1.5",
            }}
          >
            <p style={{ margin: "0 0 4px" }}>
              Ticket de Seguimiento: #{threadId}
            </p>
            <p style={{ margin: 0 }}>
              Royal Mint Certification — Autenticación y Graduación Oficial
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}
