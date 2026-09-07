import { cn } from "@/lib/utils";

interface SecurityQrProps {
  value?: string;
  size?: number;
  className?: string;
}

function hashString(input: string): number {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return Math.abs(hash);
}

const GRID = 11;

export function SecurityQr({
  value = "ROYAL",
  size = 88,
  className,
}: SecurityQrProps) {
  const base = hashString(value);
  const cells: boolean[] = [];
  for (let i = 0; i < GRID * GRID; i++) {
    const bit = (base >>> (i % 24)) ^ (i * 2654435761);
    cells.push((bit & 1) === 1);
  }

  const isFinder = (row: number, col: number) => {
    const inBox = (r0: number, c0: number) =>
      row >= r0 && row < r0 + 3 && col >= c0 && col < c0 + 3;
    return inBox(0, 0) || inBox(0, GRID - 3) || inBox(GRID - 3, 0);
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${GRID} ${GRID}`}
      role="img"
      aria-label={`Código QR de verificación ${value}`}
      className={cn("shrink-0", className)}
      shapeRendering="crispEdges"
    >
      <rect width={GRID} height={GRID} fill="white" />
      {cells.map((on, i) => {
        const row = Math.floor(i / GRID);
        const col = i % GRID;
        const filled = on || isFinder(row, col);
        if (!filled) return null;
        return (
          <rect key={i} x={col} y={row} width={1} height={1} fill="#0f172a" />
        );
      })}
    </svg>
  );
}
