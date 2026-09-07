import { cn } from "@/lib/utils";

interface SecurityBarcodeProps {
  serial: string;
  showSerial?: boolean;
  className?: string;
}

const BARS_SEED = [
  3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 1, 2, 4, 1, 3, 2, 1, 2, 1, 3, 4,
  1, 2, 1, 2,
];

export function SecurityBarcode({
  serial,
  showSerial = true,
  className,
}: SecurityBarcodeProps) {
  const digits = serial.replace(/\D/g, "") || "0";

  return (
    <div
      className={cn("inline-flex flex-col gap-1", className)}
      aria-hidden={false}
    >
      <div
        className="flex h-8 items-end gap-0.5"
        role="img"
        aria-label={`Código de barras de seguridad ${serial}`}
      >
        {BARS_SEED.map((w, i) => {
          const d = Number(digits[i % digits.length] ?? 0);
          const height = 40 + ((d * 15) % 60);
          return (
            <span
              key={i}
              className="inline-block bg-foreground"
              style={{ width: `${w}px`, height: `${height}%` }}
            />
          );
        })}
      </div>
      {showSerial && (
        <span className="text-center font-mono text-[10px] font-bold tracking-[0.18em] text-foreground">
          {serial}
        </span>
      )}
    </div>
  );
}
