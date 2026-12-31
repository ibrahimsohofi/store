"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  ADMIN_PASSCODE,
  ADMIN_PASSCODE_READY,
  checkPasscode,
  hashPasscode,
  isAdmin,
} from "@/lib/admin-auth";
import { ORDER_STATUSES, type OrderStatus, updateOrderStatus } from "@/lib/orders";

export async function loginAction(formData: FormData) {
  const passcode = String(formData.get("passcode") ?? "").trim();
  if (!ADMIN_PASSCODE_READY) redirect("/admin?error=config");
  if (!checkPasscode(passcode)) redirect("/admin?error=1");

  const store = await cookies();
  store.set(ADMIN_COOKIE, hashPasscode(ADMIN_PASSCODE), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin");
}

export async function updateStatusAction(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  if (Number.isInteger(id) && id > 0 && ORDER_STATUSES.includes(status)) {
    await updateOrderStatus(id, status);
  }
  revalidatePath("/admin");
}
