<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# AGENTS.md — Manual de operaciones RMC para agentes autónomos de IA

> **Royal Mint Certification (RMC)** — Laboratorio oficial y premium de peritaje, autenticación técnica y encapsulado de cartas coleccionables para el mercado de habla hispana y Argentina.
> Stack: **Next.js 16 App Router · TypeScript strict · Tailwind CSS v4 · shadcn/ui · Sonner · Vitest · Playwright**.
> Package manager: **pnpm 11**.

Este archivo es lo primero que debe leer cualquier agente autónomo antes de modificar una sola línea. Contiene el mapa completo del proyecto, las reglas de operación, el protocolo de iniciativa y calidad, y la arquitectura canónica del sistema.

---

## Directivas de Comunicación y Pragmatismo del Agente

1. **Baja Verbosidad y Respuestas Directas**: Comunicar siempre con alta concisión y sin rellenos teóricos. Ir directo a la solución, justificando únicamente decisiones críticas de arquitectura o seguridad.
2. **Cero Comentarios en Código Fuente**: Queda **ESTRICTAMENTE PROHIBIDO** añadir comentarios en el código (`// ...`, `/* ... */`, `// TODO`). El código debe ser 100% autodocumentado mediante **Clean Code**, tipado estricto y nombres semánticos inequívocos.
3. **Nomenclatura Estrictamente en Inglés y UI Limpia sin Paréntesis Redundantes**: Todas las variables, funciones, métodos, interfaces, tipos, schemas de Zod, endpoints y archivos deben escribirse en inglés técnico. El español (`es-AR`) se reserva exclusivamente para los textos y copys visibles en la UI. **IMPORTANTE**: Queda terminantemente prohibido incluir la traducción al inglés entre paréntesis en la UI (ej. evitar "Centrado (Centering)"). Asimismo, en selectores, tabs y badges queda prohibido saturar con aclaraciones entre paréntesis (ej. usar "Crown Amber" y NO "Crown Amber (Perimetral Shift)"); el detalle se exhibe al interactuar o en el panel de información correspondiente.
4. **Consulta Obligatoria al Usuario**: Queda prohibido asumir decisiones de diseño o cambios de alto impacto unilateralmente. Formular preguntas directas con opciones concretas de respuesta.
5. **Propuesta Activa de Mejoras**: Al finalizar cada tarea o detectar cuellos de botella, sugerir mejoras técnicas y nuevas features de valor con recomendaciones precisas y justificadas.
6. **Planes de Implementación Previos**: Toda intervención que involucre más de un archivo o nuevas entidades de dominio requiere validación previa mediante `implementation_plan.md`.
7. **Terminología Oficial Numismática y Prohibición de Vocabulario Policial/Criminalístico**: Queda **ESTRICTAMENTE PROHIBIDO** el uso de los términos "Bóveda", "Bóveda 3D", "Peritaje", "Perito", "Dictamen pericial" o cualquier lenguaje con connotaciones judiciales o criminalísticas. En su lugar, el sistema utiliza exclusivamente terminología numismática internacional estandarizada de TCG:
   - "Mi Colección" o "Certificados" (en reemplazo de Bóveda). La ruta oficial es `/dashboard/collection`.
   - "Graduación" o "Certificación" (en reemplazo de Peritaje).
   - "Especialista de Graduación" o "Evaluador" (en reemplazo de Perito).
   - "Mesa de Graduación" (en reemplazo de Mesa de Peritaje).
   - "Reporte Técnico de Graduación" (en reemplazo de Dictamen Pericial).
8. **Modelo Operativo de Carga Asistida y Seguridad OTP**:
   - Para clientes provenientes de WhatsApp, Instagram o Mostrador, el Administrador utiliza la ruta dedicada `/dashboard/admin/new`. Los datos del cliente (`clientInfo`) se guardan directamente en el pedido sin requerir la creación obligatoria de una cuenta previa.
   - Los pedidos asistidos por administrador se inicializan directamente en estado `paid` (pago verificado).
   - La confirmación manual de transferencias bancarias en el tablero Kanban requiere verificación con doble factor (OTP de 6 dígitos enviado por correo electrónico al administrador).
9. **Prohibición Terminante de la Sigla 'RMA'**: Queda **ESTRICTAMENTE PROHIBIDO** bajo cualquier circunstancia el uso de la sigla "RMA", debido a que confunde con garantías de hardware o devoluciones comerciales ("Return Merchandise Authorization"). Para piezas con fallas legítimas de imprenta o fábrica se utiliza exclusivamente la nomenclatura canónica: _"Anomalías de Manufactura e Imprenta"_, _"Protocolo de Errores de Manufactura"_ o el código técnico numismático **`ERR`** (ej. `ERR-01` a `ERR-08`, y galardón de slab **Crown Amber**).
10. **Prohibición de Abuso de Pills y Badges (Anti-Saturación Visual)**: Queda terminantemente prohibido abusar de pastillas, badges redondeados (`rounded-full border px-2 py-0.5`) o píldoras flotantes para cada texto, número o metadato. Los badges deben reservarse exclusivamente para estados periciales críticos (ej. estados de orden o crown labels). Para metadatos generales, fechas, roles o categorías secundarias, debe prevalecer siempre tipografía sobria, pesos tipográficos limpios y micro-iconografía sutil.
11. **Restricción Estricta de Capturas de Pantalla**: Queda **ESTRICTAMENTE PROHIBIDO** tomar capturas de pantalla de forma rutinaria, automática o indiscriminada. La captura de pantalla queda reservada única y exclusivamente para aquellos casos donde sea estrictamente necesario para el agente de IA al revisar diseños responsive en múltiples viewports o verificar inconsistencias reales y complejas en el diseño visual que no puedan comprobarse mediante inspección estática o lógica del código.
12. **Obligatoriedad Estricta de `pnpm validate` y Bloqueo de Nuevas Tareas ante Errores Pendientes**: Es **ESTRICTAMENTE OBLIGATORIO** ejecutar `pnpm validate` (o `pnpm lint` y `pnpm typecheck`) tras completar cualquier tarea o modificación. Queda terminantemente prohibido dar por terminada una tarea o iniciar una nueva tarea sin haber resuelto previamente el 100% de los errores o advertencias pendientes. Si existen fallos de linting, sintaxis rota, errores de tipos o pruebas fallidas, es mandatorio resolverlos de inmediato antes de abordar cualquier otro requerimiento.
13. **Uso Obligatorio de Formato WEBP y SVG por Rendimiento**: Toda imagen rasterizada (fotografías, escaneos de cartas, fondos complejos) debe subirse al repositorio y referenciarse exclusivamente en formato **WEBP**. El uso de `JPG` o `PNG` queda estrictamente prohibido, a excepción única y exclusiva de las imágenes meta (OpenGraph, `opengraph-image.png`, `apple-icon.png`, `favicon.png`) que requieren compatibilidad legada. Todo logotipo, iconografía y vectores puntuales debe emplear obligatoriamente **SVG**.

---

## Estrategia de Persistencia — Prototipo Mockeado (Sin Backend/DB Real)

- **Fase Prototipo Actual**: Prohibido instalar o configurar ORMs, librerías de base de datos o contenedores (sin Prisma, sin Drizzle, sin TypeORM ni PostgreSQL en este repo).
- **Almacén Local Mockeado**: La persistencia opera exclusivamente mediante archivos JSON locales (`store.ts` sobre `.zgs-mock/db.json`) y repositorios en memoria/localStorage (`ICartRepository`).
- **Roadmap Futuro del Usuario**: El backend definitivo y la base de datos de producción serán desarrollados a futuro de forma desacoplada por el usuario utilizando **NestJS + PostgreSQL**. Las APIs y contratos actuales (`dal.ts`, `store.ts`, `/api/**`) deben diseñarse con interfaces desacopladas para facilitar esa futura transición.

---

## Inicio rápido

```bash
# Instalar dependencias
pnpm install

# Levantar servidor de desarrollo (localhost:3000)
pnpm dev

# Compilar para producción
pnpm build
```

**Variables de entorno principales** (en dev usa fallbacks mock preconfigurados):

```bash
# Clave HMAC-SHA256 para firma de sesiones
ZGS_AUTH_SECRET=<clave-aleatoria-minimo-32-chars>

# Clave API para despacho de correos transaccionales (opcional en local)
RESEND_API_KEY=<re_xxxxxxxxx>
```

---

## Protocolo de calidad — ejecutar SIEMPRE tras cada tarea antes de pasar a una nueva

Es MANDATORIO y OBLIGATORIO validar el sistema tras CADA tarea o modificación. Se ejecuta `pnpm validate` como comando unificado que orquesta en paralelo la suite completa (`typecheck`, `lint` con SonarJS, `test` y `format:check`). Está TERMINANTEMENTE PROHIBIDO iniciar una nueva tarea si existen errores o advertencias pendientes sin resolver:

```bash
pnpm validate         # Pipeline paralelo unificado: typecheck + lint + test + format:check (0 errores OBLIGATORIO)
pnpm test:e2e         # playwright test → todos los E2E en verde (obligatorio si se tocan flujos críticos)
```

**Comandos individuales equivalentes (para depuración atómica):**

```bash
pnpm lint             # eslint (con reglas SonarJS) → 0 errores y 0 advertencias
pnpm typecheck        # tsc --noEmit → 0 errores TypeScript
pnpm test             # vitest run → todos los tests unitarios en verde
pnpm format:check     # prettier --check . → consistencia de estilo Prettier
```

**Nunca marcar una tarea como completa ni comenzar una nueva si alguno de estos comandos falla.** Los E2E prueban flujos reales de usuario en un servidor levantado — deben correr con el dev server activo.

---

## Dominio RMC — Invariantes de Negocio y Marca

### Identidad de marca y capas técnicas

| Concepto                   | Valor Canónico                                                  | Detalle / Ámbito                                                  |
| :------------------------- | :-------------------------------------------------------------- | :---------------------------------------------------------------- |
| **Marca Comercial**        | `Royal Mint Certification` (`RMC`)                              | Marca oficial visible en UI, certificados, slabs y reportes       |
| **Dominio y Web**          | `royal-grading.com.ar`                                          | URLs oficiales de plataforma y sitemaps                           |
| **Email de Soporte**       | `soporte@royal-grading.com.ar`                                  | Contacto oficial y mesa de entrada técnica                        |
| **Puntaje Matemático**     | `R-Score` (1–1000 pts)                                          | Puntaje centesimal atómico (alias técnico `zScore`)               |
| **Cookie de Sesión**       | `royal_session`                                                 | Cookie HttpOnly firmada con HMAC-SHA256 (compatibilidad técnica)  |
| **Env Var Auth**           | `ROYAL_AUTH_SECRET`                                             | Secreto del sistema para validación criptográfica                 |
| **Persistencia Mock**      | `.royal-mock/db.json`                                           | Almacén JSON local del servidor (`store.ts`)                      |
| **Clave Carrito Local**    | `royal_cart`                                                    | Persistencia en localStorage (`ICartRepository`)                  |
| **Formato de Orden**       | `#{100000+seq}` (ej. `#100001`)                                 | Identificador secuencial de pedidos                               |
| **Formato de Certificado** | 8 dígitos numéricos (`84910291`)                                | Identificador único de slab inmutable                             |
| **Formato de Tracking**    | Alfanumérico flexible (ej. `CO{digits}AR`, Andreani, OCA, etc.) | Código de seguimiento postal variable según el operador logístico |

### Escala oficial de grados RMC (`src/lib/data/scale.ts`)

La escala pericial de Royal Mint Certification combina el rigor de 10 puntos con denominaciones oficiales universales y etiquetas de corona (**Crown Labels**):

| Grado   | Letra       | Nombre Oficial          | R-Score (zMin–zMax) | isElite | Crown Label                   |
| :------ | :---------- | :---------------------- | :------------------ | :------ | :---------------------------- |
| **10**  | **R★**      | **Royal Pristine**      | 990 – 1000          | `true`  | `gold` (Gold Crown Elite)     |
| **9.5** | **9.5 GM**  | **Gem Mint**            | 940 – 989           | `false` | `obsidian` (Standard Premium) |
| **9.0** | **9.0 M**   | **Mint**                | 890 – 939           | `false` | `amethyst` (Crown Amethyst)   |
| **8.5** | **8.5 NM+** | **Near Mint-Mint+**     | 840 – 889           | `false` | `silver` (Crown Silver)       |
| **8.0** | **8.0 NM**  | **Near Mint-Mint**      | 790 – 839           | `false` | `silver` (Crown Silver)       |
| **7.0** | **7.0 NM**  | **Near Mint**           | 700 – 789           | `false` | `classic`                     |
| **6.0** | **6.0 EX+** | **Excellent-Mint**      | 600 – 699           | `false` | `classic`                     |
| **5.0** | **5.0 EX**  | **Excellent**           | 500 – 599           | `false` | `classic`                     |
| **4.0** | **4.0 VG+** | **Very Good-Excellent** | 400 – 499           | `false` | `classic`                     |
| **3.0** | **3.0 VG**  | **Very Good**           | 300 – 399           | `false` | `classic`                     |
| **2.0** | **2.0 G**   | **Good**                | 200 – 299           | `false` | `classic`                     |
| **1.0** | **1.0 P**   | **Poor**                | 1 – 199             | `false` | `classic`                     |
| **0.0** | **ALT**     | **Authentic Altered**   | 0 pts               | `false` | `crimson`                     |

Adicionalmente, se soportan slabs especiales:

- **`amber`**: Royal Minting Anomaly (`[ERR]`) — Crown Amber para piezas con anomalías legítimas de imprenta/manufactura. La carta conserva su grado numérico oficial (1.0 a 10.0) y su R-Score atómico (1–1000 pts) evaluado sobre los subgrados de preservación física no comprometidos por el defecto de fábrica.
- **`sapphire`**: Authentic Pure (`[AUTH]`) para encapsulado y certificación de autenticidad sin asignación de grado numérico (`N/A`).

### Catálogo de Errores de Manufactura e Imprenta ERR

| Código   | Nombre Oficial              | Categoría | Descripción Técnica                                                              |
| :------- | :-------------------------- | :-------- | :------------------------------------------------------------------------------- |
| `ERR-01` | **Perimetral Shift**        | `cut`     | Desfase severo de corte perimetral con exhibición de borde o punto de registro.  |
| `ERR-02` | **Mechanical Crimp**        | `crimp`   | Marcado mecánico de termosellado por maquinaria de empaque de fábrica.           |
| `ERR-03` | **Holographic Dislocation** | `foil`    | Desplazamiento de la capa óptica holográfica respecto a la matriz de tinta.      |
| `ERR-04` | **Pigment Deficit**         | `print`   | Omisión o déficit crítico de pigmento de imprenta de fábrica.                    |
| `ERR-05` | **Axial Inversion**         | `print`   | Inversión axial de 180° o desalineación angular del reverso.                     |
| `ERR-06` | **Spectral Duplication**    | `print`   | Doble estampado o duplicación espectral de matriz tipográfica.                   |
| `ERR-07` | **Matrix Obstruction**      | `surface` | Obstrucción o residuo de prensa de fábrica sellado bajo barniz.                  |
| `ERR-08` | **Custom Minting Anomaly**  | `other`   | Anomalía singular de manufactura documentada en notas técnicas por el evaluador. |

### Los 5 Subgrados Analíticos Obligatorios

En todos los reportes, certificados e interfaces en español, los 5 subgrados técnicos se expresan como:

- **Centrado** (`centering`)
- **Esquinas** (`corners`)
- **Bordes** (`edges`)
- **Superficie** (`surface`)
- **Tinta** (`ink`)

### Score Sellado (Invariante Crítica de Revelación)

El grado, R-Score, subgrados y certificado se mantienen en estado confidencial `??` hasta que la orden alcance el estado de entrega confirmada (`delivered`):

```ts
isScoreRevealed(request) === (effectiveStatus(request) === "delivered");
```

| `effectiveStatus`       | Visibilidad del Score           |
| :---------------------- | :------------------------------ |
| `paid`                  | `??` Oculto                     |
| `received`              | `??` Oculto                     |
| `in_progress`           | `??` Oculto                     |
| `completed`             | `??` Oculto                     |
| `shipped`               | `??` Oculto                     |
| `delivered`             | Revelado / Certificado Activo   |
| `returned`              | Terminal (respetado tal cual)   |
| `cancelled`             | Terminal (respetado tal cual)   |
| `authentication_failed` | Terminal (certificado denegado) |

### Simulación Determinista de Estados

En entorno de desarrollo/mock, el estado se resuelve estrictamente en función del tiempo transcurrido desde `createdAt`:

| Minutos transcurridos | `effectiveStatus` |
| :-------------------- | :---------------- |
| < 2 min               | `paid`            |
| 2 – 5 min             | `received`        |
| 5 – 15 min            | `in_progress`     |
| 15 – 30 min           | `completed`       |
| 30 – 60 min           | `shipped`         |
| ≥ 60 min              | `delivered`       |

### Sin seguro de carga

`insurancePercent: 0` y `insuranceCost: 0` en todos los cálculos y resúmenes. RMC no asume responsabilidad patrimonial por siniestros imputables a terceros logísticos. Prohibido reintroducir conceptos de "seguro incluido" en el pricing o checkout.

---

## Arquitectura — Clean Architecture en App Router

### Capas y regla de dependencia (Feature-Sliced Design)

Adoptamos un patrón modular orientado a **Feature-Sliced Design (FSD)** adaptado a Next.js App Router:

```text
PRESENTACIÓN   src/app/**  +  src/components/<feature>/**
    ↓ puede importar
APLICACIÓN     src/lib/<feature>/dal.ts  +  src/lib/<feature>/**
    ↓ puede importar
DOMINIO        src/lib/data/types.ts  |  scale.ts  |  status.ts
    ↑ NUNCA importa desde ninguna otra capa
INFRAESTRUCTURA  src/lib/data/store.ts  |  mocks.ts  |  src/app/api/**
    ↑ solo importable desde Aplicación y API Routes
```

**Regla de oro**: Flujo unidireccional. Los Server Components leen datos mediante `store.ts` (`server-only`). Los Client Components se comunican exclusivamente vía Route Handlers de `/api/**` — jamás importan `store.ts` ni `mocks.ts`.

### Árbol de directorios

```
src/
├── proxy.ts                  # Middleware Edge — chequeo optimista de sesión
├── hooks/                    # Hooks reutilizables (useDebounce, useMediaQuery, etc.)
├── app/
│   ├── layout.tsx            # Root layout: fuentes Outfit/Inter, CartProvider, Toaster
│   ├── globals.css           # Tokens de diseño Luxury Dark (única fuente de verdad)
│   ├── not-found.tsx         # 404
│   ├── error.tsx             # 500 runtime con botón de reintento
│   ├── forbidden.tsx         # 403
│   ├── unauthorized/         # 401
│   ├── global-error.tsx      # Error fatal en root
│   ├── robots.ts / sitemap.ts # SEO y metadatos
│   │
│   ├── (public)/             # Vistas públicas sin autenticación
│   │   ├── page.tsx            # Landing: Hero, Demo Slab 3D/Showcase, Pilares
│   │   ├── pricing/            # Tarifas y servicios periciales
│   │   ├── services/           # Criterios y pilares de evaluación
│   │   │   ├── scale/          # Escala oficial 1-10 y catálogo RMA
│   │   │   ├── process/        # Proceso pericial de 4 etapas
│   │   │   └── packaging/      # Guía de embalaje seguro
│   │   ├── population/         # Reporte coroplético de población (Three.js / Fallback)
│   │   ├── report/[certificate]/ # Certificado pericial público inmutable
│   │   ├── verify/             # Buscador de certificados
│   │   ├── terms/              # Términos y condiciones
│   │   ├── grading-policy/     # Política de peritaje y deslinde postal
│   │   ├── refunds/            # Política de cancelaciones y garantías
│   │   ├── privacy-policy/     # Política de privacidad (Ley 25.326)
│   │   ├── contact/            # Mesa de entrada y contacto
│   │   └── support/error-report/ # Reporte de errores técnicos con traceId
│   │
│   ├── (auth)/               # Vistas de autenticación
│   │   ├── login/              # Inicio de sesión con selector demo
│   │   ├── signup/             # Registro de coleccionistas
│   │   └── onboarding/         # Formulario de compleción de perfil y DNI
│   │
│   ├── (app)/                # Vistas autenticadas de plataforma
│   │   └── dashboard/
│   │       ├── page.tsx        # Resumen general del coleccionista
│   │       ├── new/            # Wizard paso a paso para nuevo peritaje
│   │       ├── requests/       # Historial de solicitudes [id] con tracking
│   │       ├── reports/        # Certificados emitidos propios [id]
│   │       ├── vault/          # Bóveda digital con inspección atómica
│   │       ├── collection/     # Colección con análisis de valor de mercado e inventario
│   │       ├── notifications/  # Centro de notificaciones y alertas operativas
│   │       ├── discounts/      # Cupones de descuento activos
│   │       ├── profile/        # Preferencias, 2FA y direcciones postales
│   │       ├── grader/         # Mesa de peritaje y evaluación técnica (role: grader|admin)
│   │       │   └── [id]/       # Inspección y graduación individual
│   │       └── admin/          # Panel de administración (role: admin)
│   │           ├── discounts/  # Creación y gestión de cupones
│   │           ├── inventory/  # Inventario de suministros y slabs
│   │           └── messages/   # Bandeja de entrada de consultas de contacto
│   │
│   └── api/                  # Route Handlers
│       ├── auth/               # login · signup · logout · google · otp · profile · change-password
│       ├── requests/           # GET / POST de solicitudes con Idempotency-Key
│       ├── addresses/          # CRUD de domicilios del usuario
│       ├── locations/          # Autocompletado de provincias y localidades argentinas
│       ├── cart/               # Sincronización server-side
│       ├── search/             # Búsqueda global de certificados y cartas
│       ├── market-value/       # Estimación de valor de mercado
│       ├── exists/             # Comprobación de unicidad de email/DNI
│       ├── grader/             # Endpoints para peritos
│       └── admin/              # services · orders · discounts · inventory · settings · users
│
├── lib/
│   ├── auth/
│   │   ├── session.ts          # HMAC-SHA256 signSession · verifySession
│   │   ├── dal.ts              # requireSession · requireAdmin · requireGrader · requireCompleteProfile
│   │   └── safe-destination.ts # Prevención de open-redirect
│   ├── cart/
│   │   ├── types.ts            # CartItem · CartSummary
│   │   ├── cart-context.tsx    # CartProvider (Client)
│   │   ├── cart-repository.ts  # ICartRepository / localStorage
│   │   └── cart-calculations.ts # calculateCartSummary (función pura)
│   ├── emails/
│   │   ├── mailer.ts           # Despacho vía Resend con fallback console
│   │   └── templates/          # Plantillas React Email (order-paid, status, OTP, etc.)
│   └── data/
│       ├── types.ts            # Tipos canónicos del dominio
│       ├── scale.ts            # ROYAL_SCALE · ROYAL_ANOMALIES · levelForGrade
│       ├── status.ts           # effectiveStatus · isScoreRevealed · formatServiceTurnaround
│       ├── calculations.ts     # calculateTotals · shippingRates
│       ├── catalog.ts          # Juegos (Pokémon, Magic, Yugioh, Panini), sets y cartas
│       ├── format.ts           # formatARS · formatDate · formatGrade
│       ├── store.ts            # Base transaccional local en .zgs-mock/db.json (server-only)
│       └── mocks.ts            # Seeds deterministas para testing y desarrollo
│
└── components/
    ├── ui/                     # shadcn/ui primitivos (Button, Input, Dialog, etc.)
    ├── layout/                 # Header, Footer, Logo, ContactForm, ErrorReportForm
    ├── auth/                   # LoginForm, SignupForm, OnboardingForm, GoogleAuthModal
    ├── cart/                   # CartButton, CartDrawer, AddToCartButton
    ├── grading/                # SlabCard, DemoCertificate, RScoreMeter, SecurityQr, ScaleTable
    ├── notifications/          # NotificationsCenter
    ├── profile/                # ProfileEditor, AddressForm, SecuritySettings
    └── app/                    # RequestWizard, GraderForm, AdminServicesTable, TrackingTimeline
```

---

## Autenticación y Control de Acceso (RBAC)

### Flujo de sesión y autorización

1. **Edge Middleware (`proxy.ts`)**: Chequeo optimista que valida firma HMAC y expiración de la cookie `zgs_sesion`.
2. **Data Access Layer (`src/lib/auth/dal.ts`)**: Frontera de seguridad estricta ejecutada en cada Server Component:

```ts
const session = await requireSession();
const session = await requireCompleteProfile();
const session = await requireAdmin();
const session = await requireGrader();
```

### Roles del sistema

| Rol         | Alcance                                                                                |
| :---------- | :------------------------------------------------------------------------------------- |
| `collector` | `/dashboard`, nueva solicitud, reportes, vault, colección, notificaciones, perfil      |
| `grader`    | Todo lo de collector + `/dashboard/grader` (mesa de peritaje y asignación de notas)    |
| `admin`     | Control total: `/dashboard/admin`, inventario, precios de servicios, cupones, usuarios |

### Cuentas Demo de Desarrollo

| Email                      | Password         | Rol         |
| :------------------------- | :--------------- | :---------- |
| `coleccionista@demo.royal` | `demo-collector` | `collector` |
| `admin@demo.royal`         | `demo-admin`     | `admin`     |
| `grader@demo.royal`        | `demo-grader`    | `grader`    |

---

## Sistema de Diseño — Luxury Dark Palette

El diseño de RMC está calibrado bajo una paleta oscura de lujo numismático (`src/app/globals.css`).

### Tokens de Color Principales

```css
--background: oklch(0.12 0.015 250); /* Deep Sapphire Graphite */
--foreground: oklch(0.98 0.005 250); /* Sovereign Platinum Crisp */
--card: oklch(0.16 0.015 250);
--popover: oklch(0.16 0.015 250);
--gold: oklch(0.78 0.12 85); /* Royal Numismatic Gold */
--gold-foreground: oklch(0.12 0.015 250);
--emerald: oklch(0.72 0.17 155); /* Emerald Verification */
--destructive: oklch(0.63 0.24 25);
```

### Invariantes de UI/UX

1. **Tipografía Intencional**:
   - Heading / Display: **Outfit** (`--font-heading`).
   - Texto / UI general: **Inter** (`--font-sans`).
   - Datos numéricos y técnicos: `tabular-nums` con `--font-mono`.
2. **Prohibición de Emojis y Puntitos Pulsantes**:
   - Queda terminantemente prohibido el uso de emojis en interfaces y código (a excepción del símbolo oficial `R★` / `Z★`).
   - Prohibido el uso de indicadores parpadeantes o "dots" (`h-2 w-2 rounded-full animate-pulse`). Usar íconos vectoriales de `lucide-react` o fondos sólidos estáticos.
3. **Geometría y Simetría Consistente**:
   - Botones e interactivos utilizan radios consistentes (`rounded-md` o `rounded-lg`).
   - Micro-interacciones ligeras exclusivas con CSS Tailwind nativo (`transition-all duration-200 hover:-translate-y-0.5`).
4. **Estados y Semántica Visual (`src/components/ui/status-badge.tsx`)**:
   - Todo badge de estado debe poseer diferenciación cromática inequívoca.
   - Prohibido duplicar contadores idénticos dentro del mismo campo visual (Principio Anti-Saturación UI).
5. **Carga Progresiva y Cero CLS**:
   - Cada ruta clave debe contar con su `loading.tsx` construyendo skeletons con dimensiones exactas para evitar saltos visuales.
6. **Banderas de Países Vectoriales Reales (Prohibición de Letras o Iniciales)**:
   - Toda selección de país o prefijo telefónico internacional debe renderizar el componente SVG vectorial real de la bandera oficial (`country-flag-icons/react/3x2` vía `CountryFlag`). Queda **ESTRICTAMENTE PROHIBIDO** usar letras, iniciales (ej. cajas grises con "AR", "AF", "DE") o emojis como sustituto de banderas.
7. **Nombres Limpios en Selectores y Badges (Sin Información Redundante entre Paréntesis)**:
   - En selectores, pestañas, botones de navegación y badges de categorías o anomalías (ej. "Crown Amber"), está terminantemente prohibido incluir detalles, subcategorías o aclaraciones entre paréntesis (ej. evitar "Crown Amber (Perimetral Shift)" o "ERROR (Crimp)"). Los nombres de las etiquetas deben ser directos y limpios ("Crown Amber"); la información técnica del hallazgo o anomalía se visualiza en el panel descriptivo al seleccionarla.

---

## Principios de Ingeniería, SOLID y Clean Architecture

### Directivas Canónicas de Principios SOLID en Frontend

1. **S — Single Responsibility Principle (SRP)**:
   - **Vistas Presentacionales Puras**: Los componentes React (`.tsx`) tienen la única responsabilidad de renderizar la interfaz y emitir eventos de usuario. Queda estrictamente prohibido mezclar dentro de un componente de UI llamadas `fetch`, validaciones complejas de formulario y cálculo de aranceles.
   - **Custom Hooks de Casos de Uso**: La orquestación del estado, navegación entre pasos, mutaciones y efectos secundarios se encapsulan en hooks dedicados (`useRequestWizard`, `useCart`, `useProfileEditor`).
   - **Dominio Matemático Puro**: Las reglas periciales, fórmulas de R-Score y desglose impositivo residen exclusivamente en funciones puras sin efectos secundarios en `src/lib/data/`.

2. **O — Open/Closed Principle (OCP)**:
   - **Extensión sin Modificación**: La incorporación de nuevas líneas de cartas (ej. One Piece, Lorcana), tipos de Crown Labels o métodos de pago se realiza extendiendo tablas inmutables y mapas de estrategias (`ROYAL_SCALE`, `ROYAL_ANOMALIES`, `PAYMENT_STRATEGIES`), sin alterar el flujo central de evaluación.

3. **L — Liskov Substitution Principle (LSP)**:
   - **Contratos de Persistencia Intercambiables**: Toda abstracción de infraestructura (`ICartRepository`, contratos de DAL) debe ser 100% sustituible entre su implementación de prototipo (`localStorage`, `.zgs-mock/db.json`) y la futura arquitectura de producción desacoplada (**NestJS + PostgreSQL**) sin requerir modificaciones en la capa de Presentación ni en los Casos de Uso.

4. **I — Interface Segregation Principle (ISP)**:
   - **Tipos Atómicos y Segregados**: Prohibido crear interfaces monolíticas con decenas de campos opcionales. Los componentes y hooks deben recibir contratos atómicos y específicos para su función (`OrderSummary`, `ShippingAddressPayload`, `PricingTier`) en lugar de entidades completas de base de datos.

5. **D — Dependency Inversion Principle (DIP)**:
   - **Inversión de Dependencias en App Router**: Los módulos de alto nivel (Componentes y Casos de Uso) dependen de abstracciones y fronteras seguras (`dal.ts`, Route Handlers `/api/**`), nunca de implementaciones directas de bajo nivel ni archivos de base de datos locales (`store.ts`).

---

### Antipatrones y Reglas de Código Limpio

- **TypeScript Concreto**: Tipos e interfaces de dominio explícitos y atómicos. Prohibido el uso de `any` o aserciones de tipo inseguras (`as unknown as T`).
- **Código 100% Autodocumentado (Cero Comentarios)**: Queda **ESTRICTAMENTE PROHIBIDO** añadir comentarios en el código (`//`, `/* */`, `// TODO`).
- **Límites Estrictos FSD**: Capa de Presentación $\rightarrow$ Capa de Aplicación $\rightarrow$ Capa de Dominio $\leftarrow$ Capa de Infraestructura.
- **God Components**: Componentes de más de 120 líneas deben particionarse obligatoriamente en subcomponentes atómicos y custom hooks.
- **Magic Numbers & Strings**: Centralizar aranceles, plazos y códigos en constantes inmutables (`ROYAL_CONSTANTS`).
- **Prohibición Estricta de Colores y Estilos Hardcodeados**:
  - **Texto sobre Dorado**: Prohibido usar `text-zinc-950` o colores arbitrarios sobre fondos dorados; usar siempre el token semántico `text-gold-foreground`.
  - **Color Dorado Oficial**: Prohibido usar `bg-amber-500` como reemplazo informal del dorado; usar siempre `bg-gold` y `text-gold`.
  - **Sombras del Sistema**: Prohibido encadenar opacidades manuales como `shadow-black/40`, `shadow-black/30` o `shadow-black/20`; emplear exclusivamente los tokens del sistema `--shadow-card`, `--shadow-elevated` y `--shadow-subtle` (`shadow-card`, `shadow-elevated`, `shadow-subtle`).
  - **Superficies Glassmorphism**: Utilizar `bg-white/[0.06] backdrop-blur-sm` y bordes de precisión `border-white/[0.12]`, respetando la jerarquía de radios numismáticos (`rounded-3xl` en contenedores primarios, `rounded-2xl` en tarjetas secundarias y `rounded-xl` en interactivos).

---

## Testing: TDD y Playwright Obligatorio

### 1. Ciclo Red-Green-Refactor Obligatorio (Vitest)

- Toda función de cálculo (aranceles, R-Score, descuentos, desglose de envíos) debe construirse escribiendo primero el archivo `.test.ts` con casos de prueba deterministas antes de implementar la lógica funcional.
- Cobertura obligatoria del 100% en funciones matemáticas de cálculo pericial.

### 2. Playwright Obligatorio para Rutas Críticas (CUJ - Critical User Journeys)

- Prohibido dar por finalizada una pantalla o feature sin su respectivo test E2E en `tests/e2e/`.
- Flujos obligatorios a testear: Registro/Login, Wizard de peritaje (creación de orden), Buscador de certificados `/verify` y Drawer del carrito de compras.
- **Selectores Resilientes**: Prohibido usar selectores por clases CSS o XPath (`div > .flex > span`). Usar exclusivamente `page.getByRole()`, `page.getByLabel()` o `page.locator("[data-testid='...']")`.

---

## Integración de Zustand en Next.js App Router

Zustand es 100% compatible y recomendado para el estado global del cliente (carrito, filtros de búsqueda y preferencias de vista), respetando las siguientes directivas para evitar errores de hidratación y fugas de memoria en SSR:

1. **Aislamiento en el Cliente**: Declarar siempre `'use client'` en los archivos de store o en los componentes consumidores.
2. **Patrón Anti-Hydration Mismatch**: Al persistir estado en `localStorage` con el middleware `persist`, envolver el consumo en un hook seguro de montaje (`useHasMounted`) o usar `skipHydration: true` para sincronizar solo tras montar el componente:

```tsx
"use client";
import { useEffect, useState } from "react";

export const useHasMounted = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => setHasMounted(true), []);
  return hasMounted;
};
```

3. **Store por Petición en Servidor (Context Pattern)**: Si el store necesita inicializarse con datos provenientes de un Server Component (ej. perfil del usuario o catálogo inicial), crear el store mediante `createStore` dentro de un `React.createContext` en lugar de una instancia global singleton, evitando contaminación cruzada entre requests concurrentes.

---

## Estructura Visual Apple Design System & Framer Motion

### 1. Principios de Human Interface Guidelines (HIG)

## Restricciones de Vocabulario y Copy (Terminología Prohibida)

1. **Prohibición de Vocabulario Pseudolegal**: Queda terminantemente prohibido el uso de palabras como _"Pericia"_, _"Peritaje"_, _"Pericial"_, _"Forense"_ y sus derivados en toda la interfaz pública y de usuario. Utilizar en su lugar términos orientados a coleccionismo y calidad como **"Autenticación"**, **"Graduación"**, **"Certificación"** y **"Evaluación Técnica"**.
2. **Prohibición de la Sigla RMA en UI**: Prohibir menciones directas a la sigla _"RMA"_ en los textos visibles al cliente. Reemplazar por denominaciones claras como **"Errores de Manufactura"**, **"Errores de Imprenta"** o **"Variantes de Fábrica"**.
3. **Prohibición del término Bóveda**: Queda terminantemente prohibido el uso de palabras como _"Bóveda"_, _"Vault"_, _"Bóveda 3D"_. En su lugar, se debe utilizar **"Mi Colección"** o **"Certificados"**.
4. **Carga Asistida (WhatsApp / Instagram)**: El administrador puede cargar pedidos a nombre de los clientes (origen WhatsApp, Instagram o Mostrador). En la UI, usar nomenclaturas descriptivas y no confundir las solicitudes propias con las "órdenes de clientes externos".

---

## Iconografía, Emojis y Banderas

1. **Cero Emojis**: Cero emojis en toda la plataforma, sin excepciones.
2. **Iconos Vectoriales Estrictos**: Prohibido usar caracteres tipográficos o glifos de texto plano (`->`, `v`, asteriscos o viñetas manuales). Todo ícono debe importarse explícitamente desde `lucide-react` o como SVG optimizado.
3. **Banderas y Países**: Para la selección de países o teléfonos, prohibido el uso de emojis de banderas o siglas sueltas sin soporte gráfico. Emplear íconos SVG vectoriales dedicados o mostrar el nombre completo del país junto al prefijo numérico.

---

## Control de Acceso y Visibilidad del Carrito (RBAC en UI)

1. **Exclusividad para Clientes (`collector`)**: El carrito de compras (botón flotante, drawer y checkout) es exclusivo para el rol `collector` e invitados.
2. **Ocultamiento para Administradores y Calificadores**: Los roles `admin` y `grader` no deben ver ni interactuar con el carrito en el header ni en los botones de acción. Desmontar condicionalmente según la sesión activa.

---

## Diseño Mobile-First (Prioridad 70% Tráfico Móvil)

1. **Resoluciones Móviles Base**: Toda vista, formulario y tabla debe diseñarse primero para resoluciones móviles (320px a 430px) y luego escalarse a escritorio.
2. **Áreas Táctiles Mínimas**: Mínimo 44x44px en botones e interactivos para accesibilidad táctil.
3. **Colapso Vertical**: Formularios de múltiples columnas en escritorio deben colapsar estrictamente a una sola columna vertical (`grid-cols-1`) en pantallas móviles.
4. **Prevención de Overflow Horizontal**: Contenedores principales protegidos con `overflow-x-hidden` en layouts raíz.

---

## Limpieza Visual, Geometría y Anti-Saturación

1. **Reducción de Badges**: Reducir el exceso de etiquetas repetidas en una misma sección. Dejar únicamente los indicadores estrictamente necesarios para el estado de una orden.
2. **Esquinas Suaves Apple**: Reemplazar botones cuadrados por radios continuos (`rounded-xl` o `rounded-full` en llamadas a la acción principales).
3. **Transición Continua de Fondos**: Eliminar cortes abruptos de fondo entre secciones consecutivas. Mantener fondos oscuros homogéneos con bordes tenues (`border-white/5`).
4. **Simetría Visual**: Alturas mínimas estandarizadas en tarjetas y alineación equitativa en bases de contenedores.
5. **Microinteracciones Refinadas**: Transiciones fluidas con respuestas táctiles sutiles (`hover:-translate-y-0.5`).

---

## Navegación, Scroll y Componente "Volver Arriba"

1. **Desplazamiento Suave Global**: Habilitar `scroll-smooth` en el documento HTML.
2. **Botón Flotante ScrollToTop**: Botón con ícono `ArrowUp` fijado en la esquina inferior derecha (`fixed bottom-6 right-6 z-40`, o `bottom-20 md:bottom-6` en móvil), animado con Framer Motion tras superar 400px de scroll vertical, con desplazamiento suave al inicio (`window.scrollTo({ top: 0, behavior: "smooth" })`).

---

## Formularios, Inputs y Placeholders

1. **Placeholders Breves**: Textos de ejemplo concisos para evitar truncamientos en pantallas estrechas.
2. **Padding Derecho Protector**: `pr-10` a `pr-12` en inputs con iconos internos para prevenir solapamientos.
3. **Nivelación de Labels**: Altura idéntica y fija en las etiquetas de una misma fila.

---

## Protocolo de Testing E2E Focalizado

1. **Ejecución Focalizada Durante Desarrollo**: Prohibido correr toda la suite E2E (`pnpm test:e2e`) tras cada cambio individual. Ejecutar únicamente el archivo de prueba unitaria o test E2E puntual asociado al módulo modificado (ej. `npx playwright test tests/e2e/auth.spec.ts`).
2. **Suite Completa para Entregas**: Reservar la suite E2E completa exclusivamente para revisiones finales antes de entrega o despliegue.

---

## Anti-Regresiones Documentadas

1. **Template literals con Elite Grade**: Usar siempre `isElite ? " R★" : ""` (nunca `isElite && "R★"`, que evalúa a `"false"`).
2. **Deadlocks en store**: Nunca llamar a `readDb()` dentro de un bloque `enqueue()`. Usar transacciones atómicas `transaction(async (db) => { ... })`.
3. **Navegación en Next.js**: No encadenar `router.refresh()` y `router.push()` simultáneamente.
4. **Persistencia del Carrito**: `AddToCartButton` con `openDrawer=true` no debe desplegar Toasts intrusivos superpuestos.
5. **Determinismo**: No emplear `Math.random()` ni `Date.now()` no controlado en mocks y tests unitarios.
6. **Objetos Físicos (Anti-AI Slop)**: Los objetos reales (ej. slabs, cartas) deben renderizarse siempre como una IMAGEN PURA flotante. Prohibido envolverlos en contenedores UI, bordes, o intentar recrear partes físicas (como la etiqueta del slab) usando código HTML/CSS. Solo tilt sutil 3D.

---

## Rutas Canónicas del Sistema

### Vistas Públicas

| Ruta                    | Propósito                                                          |
| :---------------------- | :----------------------------------------------------------------- |
| `/`                     | Landing institucional, hero slab interactivo, pilares              |
| `/pricing`              | Tarifas de graduación y tiempos de entrega                         |
| `/services`             | Criterios y pilares técnicos de evaluación                         |
| `/services/scale`       | Escala pericial 1–10 y compendio técnico de errores de manufactura |
| `/services/process`     | Proceso de evaluación de laboratorio en 4 etapas                   |
| `/services/packaging`   | Guía oficial de embalaje y envío seguro                            |
| `/population`           | Reporte de población y distribución geográfica                     |
| `/verify`               | Buscador y validador de certificados                               |
| `/report/[certificate]` | Certificado forense digital inmutable                              |
| `/contact`              | Mesa de entrada y atención de consultas                            |
| `/support/error-report` | Reporte de anomalías técnicas con traceId                          |
| `/terms`                | Términos y condiciones generales                                   |
| `/grading-policy`       | Política de peritaje y deslinde postal                             |
| `/refunds`              | Política de cancelaciones y garantías                              |
| `/privacy-policy`       | Política de protección de datos (Ley 25.326)                       |

### Dashboard Autenticado

| Ruta                         | Rol Mínimo  | Funcionalidad                                              |
| :--------------------------- | :---------- | :--------------------------------------------------------- |
| `/dashboard`                 | `collector` | Panel principal y estado de órdenes activas                |
| `/dashboard/new`             | `collector` | Wizard interactivo de nueva solicitud (4 pasos)            |
| `/dashboard/requests`        | `collector` | Listado histórico de solicitudes y tracking                |
| `/dashboard/requests/[id]`   | `collector` | Detalle específico de solicitud y timeline                 |
| `/dashboard/reports`         | `collector` | Listado de certificados emitidos                           |
| `/dashboard/reports/[id]`    | `collector` | Detalle del reporte técnico y mapa de defectos             |
| `/dashboard/collection`      | `collector` | Colección personal con valoración de mercado               |
| `/dashboard/notifications`   | `collector` | Centro de notificaciones y avisos de estado                |
| `/dashboard/discounts`       | `collector` | Visualización de cupones y beneficios                      |
| `/dashboard/profile`         | `collector` | Configuración de perfil, direcciones y 2FA                 |
| `/dashboard/grader`          | `grader`    | Mesa de graduación técnica y cola de evaluación            |
| `/dashboard/grader/[id]`     | `grader`    | Formulario técnico de graduación y asignación de subgrados |
| `/dashboard/admin`           | `admin`     | Panel de control de métricas y precios dinámicos           |
| `/dashboard/admin/inventory` | `admin`     | Control de stock de insumos, slabs y etiquetas             |
| `/dashboard/admin/messages`  | `admin`     | Mesa de entrada y gestión de mensajes de contacto          |
| `/dashboard/admin/discounts` | `admin`     | Generador y administrador de códigos de descuento          |
