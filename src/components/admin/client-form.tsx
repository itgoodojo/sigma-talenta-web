"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import {
  Field,
  FormActions,
  FormError,
  FormGrid,
  FormSection,
  NativeSelect,
} from "@/components/admin/form-controls";
import { ImageField } from "@/components/admin/image-field";
import type { ClientFormState } from "@/actions/clients";
import { BRAND_DOTS, brandLabel } from "@/lib/product-brand";
import type { Client, ProductRef } from "@/lib/types";

export function ClientForm({
  action,
  initial,
  products,
  isSuperAdmin,
  defaultProductId,
  currentBrandName,
}: {
  action: (prev: ClientFormState, formData: FormData) => Promise<ClientFormState>;
  initial?: Client;
  products: ProductRef[];
  isSuperAdmin: boolean;
  defaultProductId?: string | null;
  currentBrandName?: string | null;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title="Client"
        description="Shown on the sigma-talenta.com clients wall while active."
      >
        <FormGrid>
          <Field label="Client name" htmlFor="name">
            <Input
              id="name"
              name="name"
              className="h-9 rounded-lg"
              defaultValue={initial?.name}
              required
            />
          </Field>

          {isSuperAdmin ? (
            <Field
              label="Brand"
              htmlFor="productId"
              hint="Which brand owns this client. The homepage shows clients from every brand."
            >
              <NativeSelect
                id="productId"
                name="productId"
                defaultValue={initial?.productId ?? defaultProductId ?? ""}
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {brandLabel(product)}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          ) : (
            <Field label="Brand" hint="Clients you manage belong to your own brand.">
              <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground/80">
                <span
                  aria-hidden
                  className={`size-1.5 rounded-full ${BRAND_DOTS[initial?.product?.code ?? ""] ?? "bg-brand"}`}
                />
                {initial?.product ? brandLabel(initial.product) : (currentBrandName ?? "Your brand")}
              </div>
            </Field>
          )}
        </FormGrid>

        <ImageField
          name="logoUrl"
          label="Client logo"
          hint="PNG, JPG or WEBP up to 2 MB. A transparent PNG looks best on the white tile."
          defaultValue={initial?.logoUrl}
          required
          aspect="logo"
          previewAlt={initial?.name ?? ""}
        />

        <FormGrid>
          <Field label="Status" htmlFor="status">
            <NativeSelect id="status" name="status" defaultValue={initial?.status ?? "ACTIVE"}>
              <option value="ACTIVE">Active — visible on sigma-talenta.com</option>
              <option value="INACTIVE">Inactive — hidden</option>
            </NativeSelect>
          </Field>
          <Field label="Sort order" htmlFor="sortOrder" hint="01, 02, 03… smaller comes first.">
            <Input
              id="sortOrder"
              name="sortOrder"
              type="number"
              className="h-9 rounded-lg"
              defaultValue={initial?.sortOrder ?? 0}
            />
          </Field>
        </FormGrid>
      </FormSection>

      {state.error ? <FormError message={state.error} /> : null}
      <FormActions
        cancelHref="/admin/clients"
        pending={pending}
        submitLabel={initial ? "Save client" : "Create client"}
      />
    </form>
  );
}
