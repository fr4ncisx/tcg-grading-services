import { rm } from "node:fs/promises";
import path from "node:path";

// Aísla cada corrida E2E: borra la mini-DB persistente (.ZGS-mock/db.json)
// ANTES de arrancar el webServer, para que los tests partan solo de los seeds
// y no dependan de corridas anteriores (ni de reintentos en CI).
export default async function globalSetup() {
  await rm(path.join(process.cwd(), ".zgs-mock"), {
    recursive: true,
    force: true,
  });
}
