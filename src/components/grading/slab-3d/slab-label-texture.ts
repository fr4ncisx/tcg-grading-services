import * as THREE from "three";
import type { CrownLabelType } from "@/lib/data/scale";
import { formatGrade } from "@/lib/data/format";

export interface SlabLabelData {
  cardName: string;
  setName: string;
  setYear?: string | number;
  cardNumber?: string;
  grade: number;
  gradeLetter?: string;
  gradeName?: string;
  serialNumber: string;
  crownLabel?: CrownLabelType;
  subgrades?: {
    centering?: number | string;
    corners?: number | string;
    edges?: number | string;
    surface?: number | string;
    ink?: number | string;
  };
}

export function createSlabLabelTexture(
  data: SlabLabelData,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 330;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const crown =
    data.crownLabel ??
    (data.grade === 10
      ? "gold"
      : data.grade === 9.5
        ? "obsidian"
        : data.grade === 9
          ? "amethyst"
          : data.grade >= 8
            ? "silver"
            : "classic");

  let bgGradStart = "#09090b";
  let bgGradEnd = "#18181b";
  let borderColor = "#d4af37";
  let goldAccent = "#fef08a";
  let primaryText = "#ffffff";
  let secondaryText = "#94a3b8";

  if (crown === "gold") {
    bgGradStart = "#1c1404";
    bgGradEnd = "#382506";
    borderColor = "#facc15";
    goldAccent = "#fef08a";
    primaryText = "#fef9c3";
    secondaryText = "#d4af37";
  } else if (crown === "sapphire") {
    bgGradStart = "#031024";
    bgGradEnd = "#0a2540";
    borderColor = "#38bdf8";
    goldAccent = "#7dd3fc";
    primaryText = "#f0f9ff";
    secondaryText = "#38bdf8";
  } else if (crown === "amber" || crown === "emerald") {
    bgGradStart = "#1c0a00";
    bgGradEnd = "#431407";
    borderColor = "#f97316";
    goldAccent = "#fdba74";
    primaryText = "#fff7ed";
    secondaryText = "#fb923c";
  } else if (crown === "crimson") {
    bgGradStart = "#200505";
    bgGradEnd = "#450a0a";
    borderColor = "#f87171";
    goldAccent = "#fca5a5";
    primaryText = "#fef2f2";
    secondaryText = "#f87171";
  } else if (crown === "amethyst") {
    bgGradStart = "#2e1065";
    bgGradEnd = "#4a044e";
    borderColor = "#d946ef";
    goldAccent = "#f0abfc";
    primaryText = "#fdf4ff";
    secondaryText = "#e879f9";
  } else if (crown === "silver") {
    bgGradStart = "#0f172a";
    bgGradEnd = "#1e293b";
    borderColor = "#94a3b8";
    goldAccent = "#cbd5e1";
    primaryText = "#f8fafc";
    secondaryText = "#94a3b8";
  } else if (crown === "classic") {
    bgGradStart = "#f8fafc";
    bgGradEnd = "#e2e8f0";
    borderColor = "#94a3b8";
    goldAccent = "#475569";
    primaryText = "#0f172a";
    secondaryText = "#64748b";
  }

  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 330);
  bgGrad.addColorStop(0, bgGradStart);
  bgGrad.addColorStop(1, bgGradEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 330);

  ctx.lineWidth = 10;
  ctx.strokeStyle = borderColor;
  ctx.strokeRect(5, 5, 1014, 320);

  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.strokeRect(18, 18, 988, 294);

  ctx.beginPath();
  ctx.moveTo(730, 20);
  ctx.lineTo(730, 310);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = "bold 26px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = goldAccent;
  ctx.fillText("ROYAL MINT CERTIFICATION", 35, 55);

  ctx.font = "bold 16px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = secondaryText;
  ctx.fillText("OFFICIAL NUMISMATIC SLAB", 35, 80);

  ctx.font = "900 38px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = primaryText;
  const cardTitle =
    data.cardName.length > 28
      ? `${data.cardName.slice(0, 26)}...`
      : data.cardName;
  ctx.fillText(cardTitle, 35, 138);

  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = secondaryText;
  const setInfo = `${data.setName}${data.setYear ? ` (${data.setYear})` : ""}${data.cardNumber ? ` #${data.cardNumber}` : ""}`;
  ctx.fillText(setInfo, 35, 178);

  if (data.subgrades) {
    const s = data.subgrades;
    ctx.font = "bold 20px monospace";
    ctx.fillStyle = primaryText;
    const subgradesText = `C:${s.centering ?? 10} E:${s.corners ?? 10} B:${s.edges ?? 10} S:${s.surface ?? 10} T:${s.ink ?? 10}`;
    ctx.fillText(subgradesText, 35, 240);
  }

  ctx.font = "bold 20px monospace";
  ctx.fillStyle = goldAccent;
  ctx.fillText(`SN: ${data.serialNumber}`, 35, 290);

  const isPristine = data.grade === 10;
  ctx.fillStyle = isPristine ? "#fef08a" : primaryText;
  ctx.font = "900 96px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  const gradeStr = formatGrade(data.grade);
  ctx.fillText(gradeStr, 875, 145);

  ctx.font = "900 30px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = goldAccent;
  const letter = data.gradeLetter ?? (data.grade === 10 ? "R★" : "GM");
  ctx.fillText(letter, 875, 195);

  ctx.font = "bold 18px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = secondaryText;
  const gradeName =
    data.gradeName ?? (data.grade === 10 ? "ROYAL PRISTINE" : "GEM MINT");
  ctx.fillText(gradeName, 875, 230);

  ctx.font = "bold 14px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = borderColor;
  ctx.fillText(`[ CROWN ${crown.toUpperCase()} ]`, 875, 280);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}
