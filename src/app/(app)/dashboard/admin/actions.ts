"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth/dal";
import {
  addStockWithAudit,
  getSystemSettings,
  toggleUserStatus,
  updateSystemSettings,
  updateDiscountCode,
} from "@/lib/data/store";

export interface AdminActionResult {
  ok: boolean;
  message: string;
}

export async function setUserActiveState(
  userId: number,
  isActive: boolean,
): Promise<AdminActionResult> {
  const admin = await getAdminSession();
  if (!admin) return { ok: false, message: "Acceso restringido" };
  try {
    await toggleUserStatus(userId, isActive);
    revalidatePath("/dashboard/admin");
    return { ok: true, message: "Estado actualizado" };
  } catch {
    return { ok: false, message: "No se pudo actualizar el usuario" };
  }
}

export async function saveInventorySettings(
  acrylicSlabStock: number,
): Promise<AdminActionResult> {
  const admin = await getAdminSession();
  if (!admin) return { ok: false, message: "Acceso restringido" };
  if (!Number.isInteger(acrylicSlabStock) || acrylicSlabStock < 0) {
    return { ok: false, message: "Stock inválido" };
  }
  try {
    await updateSystemSettings({ acrylicSlabStock });
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/admin/inventory");
    revalidatePath("/pricing");
    return { ok: true, message: "Inventario actualizado correctamente" };
  } catch {
    return { ok: false, message: "No se pudo actualizar el inventario" };
  }
}

export async function addGradedCasesWithDoubleConfirmationAction(
  unitsToAdd: number,
  confirmedTotal: number,
): Promise<AdminActionResult & { newTotal?: number; notifiedCount?: number }> {
  const admin = await getAdminSession();
  if (!admin) return { ok: false, message: "Acceso restringido" };
  if (!Number.isInteger(unitsToAdd) || unitsToAdd <= 0) {
    return {
      ok: false,
      message: "La cantidad a ingresar debe ser un entero positivo",
    };
  }
  const settings = await getSystemSettings();
  const expectedTotal = settings.acrylicSlabStock + unitsToAdd;
  if (confirmedTotal !== expectedTotal) {
    return {
      ok: false,
      message: `Discrepancia en la confirmación. Total esperado: ${expectedTotal}, ingresado: ${confirmedTotal}`,
    };
  }
  try {
    const result = await addStockWithAudit(unitsToAdd);
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/admin/inventory");
    revalidatePath("/pricing");
    return {
      ok: true,
      message: `Stock ingresado exitosamente (+${unitsToAdd} graded cases). Nuevo total: ${result.newTotal}. Clientes notificados: ${result.notifiedCount}`,
      newTotal: result.newTotal,
      notifiedCount: result.notifiedCount,
    };
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al ingresar graded cases";
    return { ok: false, message: msg };
  }
}

export async function toggleDiscountActive(
  id: number,
  isActive: boolean,
): Promise<AdminActionResult> {
  const admin = await getAdminSession();
  if (!admin) return { ok: false, message: "Acceso restringido" };
  try {
    await updateDiscountCode(id, { isActive });
    revalidatePath("/dashboard/admin/discounts");
    return { ok: true, message: "Estado actualizado" };
  } catch {
    return { ok: false, message: "No se pudo actualizar el cupón" };
  }
}
