"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optInt, optStr, str } from "@/lib/form";
import type { Client } from "@/lib/types";

const clientSchema = z.object({
  name: z.string().min(1, "Name is required").max(150),
  logoUrl: z.string().min(1, "Logo is required").max(500),
  productId: z.string().uuid().optional(),
  sortOrder: z.number().int(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type ClientFormState = { error?: string };

function clientInput(formData: FormData) {
  return {
    name: str(formData, "name"),
    logoUrl: str(formData, "logoUrl"),
    productId: optStr(formData, "productId") ?? undefined,
    sortOrder: optInt(formData, "sortOrder") ?? 0,
    status: str(formData, "status") || "ACTIVE",
  };
}

function revalidateClients() {
  revalidatePath("/admin/clients");
  revalidatePath("/admin");
  revalidateTag("clients", { expire: 0 });
  for (const locale of ["en", "id"]) {
    revalidatePath(`/${locale}`);
  }
}

export async function createClient(
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const parsed = clientSchema.safeParse(clientInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Client>("/admin/clients", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateClients();
  redirect("/admin/clients?saved=1");
}

export async function updateClient(
  id: string,
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const parsed = clientSchema.safeParse(clientInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Client>(`/admin/clients/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateClients();
  redirect("/admin/clients?saved=1");
}

export async function deleteClient(id: string) {
  await apiFetch(`/admin/clients/${id}`, { method: "DELETE" });
  revalidateClients();
  redirect("/admin/clients?deleted=1");
}
