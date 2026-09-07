import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Eye,
  Database,
  UserCheck,
  KeyRound,
  UserX,
  Cookie,
  Download,
  FileText,
} from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/data/site-config";

export const metadata = {
  title: "Política de Privacidad y Tratamiento de Datos",
  description:
    "Tratamiento de datos personales, cumplimiento con la Ley 25.326, RGPD, cookies y seguridad criptográfica en Royal Mint Certification.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="border-b border-border/80 pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald/30 bg-emerald/10 px-3 py-1 text-xs font-semibold text-emerald">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Protección de Datos Personales (Ley 25.326 / RGPD)</span>
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold font-heading tracking-tight text-foreground">
          Política de Privacidad y Tratamiento de Datos
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          En Royal Mint Certification protegemos la privacidad y la
          confidencialidad patrimonial de nuestros usuarios mediante rigurosos
          estándares de seguridad, encriptación y no divulgación.
        </p>
      </div>

      <div className="mt-10 space-y-10 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Database className="h-4 w-4 text-gold" />
            <span>1. Datos Personales que Almacenamos</span>
          </h2>
          <p>
            Para gestionar la cuenta de usuario, procesar solicitudes de
            certificación y coordinar envíos, almacenamos estrictamente los
            siguientes datos:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Identidad y Titularidad:</strong> Nombre, apellido, fecha
              de nacimiento (verificación de mayoría de edad ≥18 años) y
              documento nacional (DNI, CUIT o Pasaporte).
            </li>
            <li>
              <strong>Contacto y Notificaciones:</strong> Correo electrónico
              verificado y número telefónico para alertas operativas.
            </li>
            <li>
              <strong>Logística y Facturación:</strong> Domicilios postales de
              entrega, ciudad, provincia, código postal y país.
            </li>
            <li>
              <strong>Historial Numismático:</strong> Registro de solicitudes de
              graduación, certificados emitidos, subgrados y fotografías de
              archivo macro.
            </li>
            <li>
              <strong>Telemetría de Seguridad:</strong> Dirección IP, registros
              de acceso y User-Agent para prevención activa de fraude.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Eye className="h-4 w-4 text-gold" />
            <span>2. Finalidad del Tratamiento de los Datos</span>
          </h2>
          <p>Los datos recopilados se destinan exclusivamente a:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              Ejecución de la evaluación técnica y asignación de notas por los
              especialistas de graduación.
            </li>
            <li>
              Generación y custodia del registro público inmutable del
              Certificado Oficial y código QR.
            </li>
            <li>
              Gestión de despacho y retorno postal con empresas de mensajería.
            </li>
            <li>
              Despacho de notificaciones transaccionales vía correo electrónico.
            </li>
            <li>
              Cumplimiento de obligaciones legales y fiscales aplicables en la
              República Argentina.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <FileText className="h-4 w-4 text-gold" />
            <span>
              3. Bases Jurídicas del Tratamiento (Art. 6 RGPD y Ley 25.326)
            </span>
          </h2>
          <p>
            El tratamiento de datos personales se encuentra legitimado bajo las
            siguientes bases jurídicas:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl border border-border/80 bg-card p-3.5 space-y-1">
              <p className="font-semibold text-foreground text-xs">
                Ejecución Contractual (Art. 6.1.b)
              </p>
              <p className="text-[11px] text-muted-foreground leading-normal">
                Indispensable para la prestación de los servicios de graduación,
                custodia temporal de las piezas, encapsulado y despacho postal.
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-card p-3.5 space-y-1">
              <p className="font-semibold text-foreground text-xs">
                Obligación Legal (Art. 6.1.c)
              </p>
              <p className="text-[11px] text-muted-foreground leading-normal">
                Conservación de comprobantes de facturación, retenciones
                fiscales y registros requeridos por las autoridades impositivas.
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-card p-3.5 space-y-1">
              <p className="font-semibold text-foreground text-xs">
                Interés Legítimo (Art. 6.1.f)
              </p>
              <p className="text-[11px] text-muted-foreground leading-normal">
                Seguridad informática, prevención de fraudes y custodia del
                registro público inmutable de autenticidad numismática.
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-card p-3.5 space-y-1">
              <p className="font-semibold text-foreground text-xs">
                Consentimiento Expreso (Art. 6.1.a)
              </p>
              <p className="text-[11px] text-muted-foreground leading-normal">
                Aceptación manifiesta de las políticas y términos durante el
                alta de cuenta de usuario con registro de versión y fecha.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Lock className="h-4 w-4 text-gold" />
            <span>4. No Comercialización y Secreto Patrimonial</span>
          </h2>
          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <p className="font-semibold text-foreground">
              Compromiso de No Divulgación Patrimonial:
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Royal Mint Certification{" "}
              <strong>
                no vende, no alquila, no cede ni comercializa bajo ninguna
                circunstancia
              </strong>{" "}
              los datos personales ni la composición de las colecciones de sus
              usuarios a terceros o entidades publicitarias. La información es
              estrictamente confidencial.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-gold" />
            <span>5. Seguridad Criptográfica y Almacenamiento Seguro</span>
          </h2>
          <p>
            Adoptamos medidas de seguridad de nivel bancario para proteger la
            información contra accesos no autorizados:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Cookies HttpOnly Firmadas:</strong> Las sesiones utilizan
              cookies firmadas criptográficamente con HMAC-SHA256 y atributos
              SameSite Lax y Secure.
            </li>
            <li>
              <strong>Validación Estricta:</strong> Todos los formularios e
              inputs son validados en el servidor mediante esquemas Zod con
              sanitización anti-inyección (OWASP A03).
            </li>
            <li>
              <strong>Autenticación en Dos Pasos (2FA):</strong> Soporte para
              contraseñas de un solo uso (OTP) para resguardar cambios sensibles
              de perfil y exportación de datos.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Download className="h-4 w-4 text-gold" />
            <span>6. Derecho a la Portabilidad de Datos (Art. 20 RGPD)</span>
          </h2>
          <p>
            En cumplimiento del Reglamento General de Protección de Datos de la
            UE y la Ley 25.326, el titular de los datos tiene derecho a recibir
            los datos personales que le incumban en un formato estructurado, de
            uso común y lectura mecánica (JSON).
          </p>
          <p>
            El usuario puede generar y descargar su expediente en cualquier
            momento desde el panel de{" "}
            <Link
              href="/dashboard/profile"
              className="text-gold hover:underline font-semibold"
            >
              Perfil
            </Link>
            . Por razones de seguridad y secreto patrimonial, la descarga
            requiere la verificación previa de identidad mediante un código OTP
            de 6 dígitos enviado a la dirección de correo electrónico
            registrada.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <UserX className="h-4 w-4 text-destructive" />
            <span>
              7. Supresión de Cuenta y Período de Gracia de 30 Días Corridos
            </span>
          </h2>
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 space-y-2">
            <p className="font-semibold text-foreground">
              Derecho de Supresión Definitiva (Derecho al Olvido):
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              El usuario puede solicitar en cualquier momento la eliminación
              definitiva de su cuenta desde el panel de Perfil. Tras la
              solicitud, se activa un período de gracia de{" "}
              <strong>30 días corridos</strong> durante el cual el usuario puede
              cancelar la baja simplemente iniciando sesión con sus
              credenciales.
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Si transcurren los 30 días sin registrarse un inicio de sesión, el
              sistema ejecuta la purga definitiva e irreversible: se anulan las
              credenciales de acceso y se anonimizan todos los datos personales
              (nombre, DNI, teléfono, domicilios y correo electrónico en perfil
              y pedidos asistidos). Los certificados y slabs emitidos preservan
              su inmutabilidad en el registro público de graduación sin
              almacenar datos personales del solicitante original.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Cookie className="h-4 w-4 text-gold" />
            <span>
              8. Cookies Técnicas y Almacenamiento Local (Directiva ePrivacy)
            </span>
          </h2>
          <p>
            Royal Mint Certification{" "}
            <strong>
              no utiliza cookies analíticas de terceros, píxeles de seguimiento
              ni rastreadores publicitarios
            </strong>
            . La plataforma emplea exclusivamente mecanismos de almacenamiento
            estrictamente necesarios para el funcionamiento del servicio:
          </p>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/40 font-semibold text-foreground">
                <tr>
                  <th className="p-3">Identificador</th>
                  <th className="p-3">Tipo</th>
                  <th className="p-3">Finalidad</th>
                  <th className="p-3">Duración</th>
                  <th className="p-3">Categoría</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-muted-foreground">
                <tr>
                  <td className="p-3 font-mono text-foreground font-medium">
                    royal_session
                  </td>
                  <td className="p-3">Cookie HttpOnly</td>
                  <td className="p-3">
                    Autenticación segura y resguardo de sesión firmado con
                    HMAC-SHA256.
                  </td>
                  <td className="p-3">7 días</td>
                  <td className="p-3 font-semibold text-emerald">
                    Estrictamente Necesaria
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-foreground font-medium">
                    royal_cart
                  </td>
                  <td className="p-3">LocalStorage</td>
                  <td className="p-3">
                    Preservación temporal de la cesta de servicios de
                    certificación.
                  </td>
                  <td className="p-3">Persistente</td>
                  <td className="p-3 font-semibold text-emerald">
                    Estrictamente Necesaria
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground pt-1">
            Al tratarse de cookies estrictamente indispensables para la entrega
            del servicio solicitado por el usuario, su uso se encuentra exento
            de requerir consentimiento previo conforme al Artículo 5(3) de la
            Directiva 2002/58/CE (ePrivacy) y las directrices del Comité Europeo
            de Protección de Datos (CEPD / EDPB).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-gold" />
            <span>9. Ejercicio de Derechos ARCO y Contacto</span>
          </h2>
          <p>
            De conformidad con la Ley 25.326 de Protección de Datos Personales y
            el RGPD, el titular de los datos tiene derecho a:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              Acceder a sus datos personales de forma gratuita en intervalos no
              inferiores a 6 meses.
            </li>
            <li>
              Solicitar la rectificación o actualización de datos inexactos a
              través del panel de{" "}
              <Link
                href="/dashboard/profile"
                className="text-gold hover:underline font-semibold"
              >
                Perfil
              </Link>
              .
            </li>
            <li>
              Solicitar la supresión o bloqueo de su cuenta personal cuando
              corresponda legalmente.
            </li>
            <li>
              Solicitar la portabilidad de sus datos en formato electrónico.
            </li>
          </ul>
          <p className="pt-2">
            Para contactar a nuestro responsable de privacidad o ejercer sus
            derechos, escríbanos a{" "}
            <span className="font-mono text-foreground font-semibold">
              {SUPPORT_EMAIL}
            </span>{" "}
            o a través del{" "}
            <Link
              href="/contact"
              className="text-gold hover:underline font-semibold"
            >
              Formulario de Contacto
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
