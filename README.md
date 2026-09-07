# Royal Mint Certification (RMC)

Frontend de certificación de cartas TCG y figuritas Panini de mundiales de fútbol, orientado al mercado hispanohablante y argentino: moneda **ARS**, formato **es-AR** y copy 100% en español puro (sin spanglish ni traducciones en paréntesis).

Es un frontend-only (Next.js App Router) que corre sobre **mocks tipados** y una mini-DB local (`/.zgs-mock`). Todo el dominio —catálogo, tarifas, solicitudes, población, certificados— está modelado en TypeScript y documentado. Desarrollo guiado por especificaciones (SDD): cada fase tiene su spec en `specs/` y trazabilidad de criterios de aceptación en tests unitarios y E2E.

---

## 1. Stack y versiones

| Capa                           | Tecnología                                  | Versión                              |
| ------------------------------ | ------------------------------------------- | ------------------------------------ |
| Runtime                        | Node.js (LTS)                               | 24                                   |
| Package manager                | pnpm                                        | 11.16.0 (fijado en `packageManager`) |
| Framework                      | Next.js (App Router, Turbopack, `proxy.ts`) | 16.3.0                               |
| UI                             | React                                       | 19.2.8                               |
| Lenguaje                       | TypeScript                                  | 5                                    |
| Estilos                        | Tailwind CSS                                | 4                                    |
| Componentes                    | shadcn/ui (`radix-ui`)                      | 4.16.x                               |
| Datos API de formularios       | zod                                         | 4.4.3                                |
| Toasts                         | sonner                                      | 2.0.8                                |
| Iconos                         | lucide-react                                | 1.31.0                               |
| Tests unitarios                | Vitest + Testing Library (jsdom)            | 4.1.10                               |
| Tests E2E                      | Playwright                                  | 1.62.1                               |
| Lint / Format                  | ESLint 9 (eslint-config-next) / Prettier    | 3.9.6                                |
| Backend objetivo (planificado) | NestJS · PostgreSQL · Prisma                | —                                    |

> **Backend**: hoy el proyecto **no tiene backend** y **no hay desarrollo backend en curso**. Todo el "backend" es mock (mocks tipados + mini-DB local, ver §5.6). NestJS + PostgreSQL + Prisma es solo la tecnología objetivo anticipada.

---

## 2. Puesta en marcha

### Requisitos

- Node.js 24 LTS
- pnpm 11.16.0 (con Corepack: `corepack enable`)

### Instalación y desarrollo

```bash
pnpm install
pnpm dev
```

Abrir http://localhost:3000.

### Variables de entorno

| Variable          | Obligatoria | Descripción                                                                                                                                                                      |
| ----------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ZGS_AUTH_SECRET` | No (dev)    | Secreto para firmar la cookie de sesión (HMAC-SHA256). En dev hay fallback: `dev-only-secret-mock-no-produccion` (ver `src/lib/auth/session.ts`). **Obligatoria en producción.** |

El proyecto no requiere `.env` para funcionar en modo desarrollo. Si existe `.env.local`, no se commitea (está en `.gitignore`).

### Usuarios de demo (auth mock)

| Rol             | Email                    | Contraseña       |
| --------------- | ------------------------ | ---------------- |
| Coleccionista   | `coleccionista@demo.zgs` | `demo-collector` |
| Administrador   | `admin@demo.zgs`         | `demo-admin`     |
| Perito (Grader) | `grader@demo.zgs`        | `demo-grader`    |

---

## 3. Scripts

Fuente: `package.json`.

| Comando             | Descripción                                                  |
| ------------------- | ------------------------------------------------------------ |
| `pnpm dev`          | Servidor de desarrollo (puerto 3000)                         |
| `pnpm build`        | Build de producción (verifica tipos y compila con Turbopack) |
| `pnpm start`        | Sirve el build de producción                                 |
| `pnpm lint`         | Análisis estático con ESLint + SonarJS                       |
| `pnpm typecheck`    | Verificación estricta de tipos (`tsc --noEmit`)              |
| `pnpm test`         | Tests unitarios (Vitest; añadir `--watch` o `--changed`)     |
| `pnpm test:e2e`     | Tests E2E en consola (Playwright)                            |
| `pnpm test:e2e:ui`  | Explorador visual interactivo de auditoría (Playwright UI)   |
| `pnpm format`       | Formateo de código con Prettier                              |
| `pnpm format:check` | Verificación de formato con Prettier                         |
| `pnpm validate`     | Pipeline paralelo (typecheck, lint, test, format:check)      |
| `pnpm db:reset`     | Reestablecer base de datos mock local                        |

---

## 4. Arquitectura

```
src/
├── proxy.ts                      # Middleware: chequeo de sesión optimista (firma+expiración)
├── app/
│   ├── layout.tsx                # Raíz: fuente Inter/Outfit, CartProvider, Toaster
│   ├── (public)/                 # Landing, services, pricing, FAQ, verify, legal...
│   │   ├── page.tsx              # Landing (hero 3D, stats, servicios, CTA)
│   │   ├── report/[certificate]/ # Reporte público de certificado (Slab Realista)
│   │   └── ...                   # verify, population (mapa), contact, legal
│   ├── (auth)/                   # login, signup (layout centrado)
│   ├── (app)/                    # Zona protegida
│   │   └── dashboard/            # home, new (wizard), requests, grader, admin, reports, vault
│   └── api/                      # Route Handlers
│       ├── auth/                 # (login, logout, signup)
│       ├── requests/             # POST alta con validación zod
│       └── addresses/            # GET por CP
├── components/
│   ├── ui/                       # shadcn/ui (button, card, dialog, tabs...)
│   ├── layout/                   # header, footer, contact-form
│   ├── auth/                     # login-form, signup-form
│   ├── grading/                  # rscore-simulator, holographic-tilt-slab, imperfections-viewer, etc.
│   └── app/                      # request-wizard, status-timeline, logout-button
└── lib/
    ├── auth/
    │   ├── session.ts            # Cookie HttpOnly firmada (HMAC-SHA256), 7 días
    │   └── dal.ts                # Data Access Layer: frontera real de autorización
    ├── data/
    │   ├── types.ts              # Entidades de dominio (typo mock)
    │   ├── mocks.ts              # Usuarios, direcciones, servicios, tarifas ARS, solicitudes, reportes, población
    │   ├── catalog.ts            # Catálogo multijuego
    │   ├── world-cup-veracity.ts # Fixture de veracidad F6
    │   ├── store.ts              # Mini-DB JSON en /.zgs-mock/db.json (escrituras atómicas)
    │   ├── scale.ts              # Escala Royal Mint (grado + letra + R-Score + Crown Labels)
    │   ├── calculations.ts       # Costos: servicios, envío
    │   ├── format.ts             # formatARS (miles con punto), dateFormatter es-AR
    │   └── status.ts             # Estados de solicitud
```

### Notas de diseño y estética (Luxury Dark)

- **Frontend-first con backend-mock**: la capa de datos (`src/lib/data/*`) es 100 % mock pero tipada 1:1 con el esquema relacional futuro. Está diseñada para migrar a un backend real sin tocar componentes.
- **Paleta Deep Sapphire Graphite + Royal Gold**: los tokens de `globals.css` definen una estética "Luxury Dark". Tipografía de display **Outfit** y texto **Inter**. Prohibido el uso de diseño "generado por IA" aburrido o genérico.
- **Microinteracciones y Realismo**: Interfaces que imitan slabs acrílicos reales con efectos holográficos (`HolographicTiltSlab`), bordes dorados e iconos lucide estáticos de alta legibilidad (sin dots ni animaciones intrusivas).
- **Traducciones**: Está prohibido el "spanglish". Todo el UI se muestra estrictamente en español (ej. "Centrado" y no "Centrado (Centering)").
- **Marca RMC + score sellado**: marca **Royal Mint Certification** en todo el proyecto. El grado numérico y el R-Score se muestran como "??" (Oculto) en dashboard y certificados públicos hasta que el estatus cambia a `delivered`.

---

## 5. Especificación técnica del dominio

### 5.1 Entidades

Doce entidades modeladas en `src/lib/data/types.ts`: `usuarios` · `direcciones` · `juegos` · `sets` · `tarjetas` · `servicios` · `solicitudes` · `items_solicitud` · `reportes_grade` · `certificados` · `poblacion` · `pagos`

### 5.2 Fixture de veracidad

`src/lib/data/world-cup-veracity.ts` es la única fuente de verdad del catálogo de fútbol. Regla de oro: **nada inventado** — si una figurita no existe en el álbum real, no está en el catálogo.

### 5.3 Escala Royal Mint (Crown Labels)

Grading propietario que combina **grado numérico (1-10)**, **R-Score matemático (0-1000)**, **5 Subgrados Analíticos** y **Crown Labels** (Gold, Obsidian, Emerald RMA). Detalle en `src/lib/data/scale.ts`.

### 5.4 Tarifas (ARS)

Tope de valor declarado por solicitud: **$ 50.000.000 ARS** (validado en el API con zod). RMC no provee seguro, todo el envío corre a cuenta del usuario sin responsabilidad patrimonial.

### 5.5 Mini-DB local (backend-mock)

`src/lib/data/store.ts` persiste solicitudes, direcciones y pagos en `/.zgs-mock/db.json` con escrituras atómicas.

---

## 6. Seguridad

- **Solo en producción**: `Content-Security-Policy` estricta y HSTS.
- **Sin cargas remotas**: `images.remotePatterns` vacío; todas las imágenes son locales.
- **Sesión mock**: cookie `zgs_sesion` HttpOnly + SameSite=Lax con HMAC-SHA256.
- API valida con **zod** estrictamente.

---

## 7. Testing

### Unitarios — Vitest

`pnpm test`

### E2E — Playwright

`pnpm test:e2e`
Ambos niveles trazan los criterios de aceptación y garantizan el flujo de la aplicación.
