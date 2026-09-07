import { z } from "zod";

export const subgradeScoreSchema = z
  .number()
  .min(0, "La nota mínima es 0")
  .max(10, "La nota máxima es 10")
  .refine(
    (n) => Math.round(n * 2) === n * 2,
    "La nota debe ser un número entero o con decimal.5 (ej. 9.5)",
  );

export const imperfectionMarkerSchema = z.object({
  side: z.enum(["front", "back"]),
  title: z.string().trim().min(1, "El título del marcador es obligatorio"),
  description: z.string().trim().optional(),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  category: z.enum([
    "scratch",
    "whitening",
    "print_line",
    "dent",
    "crimp",
    "foil",
    "other",
  ]),
});

export type ImperfectionMarkerInput = z.infer<typeof imperfectionMarkerSchema>;

export const graderEvaluationSchema = z.object({
  requestId: z.string().min(1, "ID de solicitud obligatorio"),
  subgrades: z.object({
    centering: subgradeScoreSchema,
    corners: subgradeScoreSchema,
    edges: subgradeScoreSchema,
    surface: subgradeScoreSchema,
    ink: subgradeScoreSchema,
  }),
  notes: z
    .string()
    .trim()
    .min(5, "El reporte técnico debe tener al menos 5 caracteres"),
  anomalyCode: z.string().optional(),
  markers: z.array(imperfectionMarkerSchema).default([]),
  frontImage: z.string().optional(),
  backImage: z.string().optional(),
});

export type GraderEvaluationInput = z.infer<typeof graderEvaluationSchema>;
