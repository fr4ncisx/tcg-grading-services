import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "El correo electrónico es obligatorio")
    .email("Ingresa un correo electrónico válido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres"),
    lastName: z
      .string()
      .trim()
      .min(2, "El apellido debe tener al menos 2 caracteres"),
    email: z
      .string()
      .trim()
      .min(1, "El correo electrónico es obligatorio")
      .email("Ingresa un correo electrónico válido"),
    phone: z.string().trim().min(6, "El teléfono de contacto es obligatorio"),
    country: z.string().min(1, "Selecciona tu país de residencia"),
    dni: z.string().optional(),
    birthDate: z.string().min(1, "La fecha de nacimiento es obligatoria"),
    region: z.string().optional(),
    city: z.string().optional(),
    postalCode: z.string().optional(),
    street: z.string().optional(),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .regex(/[A-Z]/, "Debe contener al menos una letra mayúscula")
      .regex(/\d/, "Debe contener al menos un número"),
    confirmPassword: z.string().optional(),
    terms: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.country === "Argentina") {
      const cleanDni = (data.dni || "").replace(/\D/g, "");
      if (!cleanDni || cleanDni.length < 7) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "El DNI es obligatorio y debe tener al menos 7 dígitos",
          path: ["dni"],
        });
      }
    }
    if (data.birthDate && data.birthDate !== "invalid") {
      const parts = data.birthDate.split("-");
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const birth = new Date(year, month, day);
        if (
          isNaN(birth.getTime()) ||
          birth.getFullYear() !== year ||
          birth.getMonth() !== month ||
          birth.getDate() !== day
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Fecha de nacimiento inválida (AAAA-MM-DD)",
            path: ["birthDate"],
          });
        } else {
          const today = new Date();
          let age = today.getFullYear() - birth.getFullYear();
          const m = today.getMonth() - birth.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
          if (age < 18) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Debes ser mayor de 18 años para registrarte",
              path: ["birthDate"],
            });
          }
        }
      }
    }
    if (
      data.confirmPassword !== undefined &&
      data.password !== data.confirmPassword
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Las contraseñas no coinciden",
        path: ["confirmPassword"],
      });
    }
  });

export type SignupInput = z.infer<typeof signupSchema>;

export const onboardingSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z
    .string()
    .trim()
    .min(2, "El apellido debe tener al menos 2 caracteres"),
  phone: z.string().trim().min(6, "El teléfono de contacto es obligatorio"),
  dni: z.string().trim().min(7, "El DNI debe tener al menos 7 dígitos"),
  birthDate: z.string().min(1, "La fecha de nacimiento es obligatoria"),
  country: z.string().default("Argentina"),
  region: z.string().min(1, "La provincia/región es obligatoria"),
  city: z.string().min(1, "La localidad es obligatoria"),
  postalCode: z.string().optional(),
  street: z.string().optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

export const forgotPasswordRequestSchema = z.object({
  action: z.literal("request_otp"),
  email: z.string().email("Ingresa un correo electrónico válido"),
});

export const forgotPasswordResetSchema = z.object({
  action: z.literal("reset_password"),
  email: z.string().email("Ingresa un correo electrónico válido"),
  otpCode: z.string().length(6, "El código debe tener exactamente 6 dígitos"),
  newPassword: z
    .string()
    .min(8, "La nueva contraseña debe tener al menos 8 caracteres"),
});

export const forgotPasswordSchema = z.discriminatedUnion("action", [
  forgotPasswordRequestSchema,
  forgotPasswordResetSchema,
]);

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
