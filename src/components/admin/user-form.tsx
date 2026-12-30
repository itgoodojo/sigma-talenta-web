"use client";

import { useActionState, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FormActions,
  FormError,
  FormGrid,
  FormSection,
  NativeSelect,
} from "@/components/admin/form-controls";
import type { UserFormState } from "@/actions/users";
import { PasswordRequirements } from "@/components/admin/password-requirements";
import {
  generateStrongPassword,
  isStrongPassword,
} from "@/lib/password";
import { brandLabel } from "@/lib/product-brand";
import type { AdminUser, ProductRef } from "@/lib/types";

type Role = "SUPER_ADMIN" | "PRODUCT_ADMIN" | "EDITOR" | "AUTHOR";

export function UserForm({
  action,
  initial,
  products,
  isSelf = false,
  resetLink,
}: {
  action: (prev: UserFormState, formData: FormData) => Promise<UserFormState>;
  initial?: AdminUser;
  products: ProductRef[];
  isSelf?: boolean;
  resetLink?: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {} as UserFormState);
  const [role, setRole] = useState<Role>(initial?.role ?? "PRODUCT_ADMIN");
  const [password, setPassword] = useState("");
  const isEdit = Boolean(initial);
  const passwordStrong = isStrongPassword(password);

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title="User account"
        description={
          isEdit
            ? "Update this user's details and access."
            : "Create a console login for this user. They sign in with this email and the initial password, then change it after first sign-in."
        }
      >
        <FormGrid>
          <Field label="Full name" htmlFor="name">
            <Input
              id="name"
              name="name"
              className="h-9 rounded-lg"
              defaultValue={initial?.name}
              maxLength={120}
              required
            />
          </Field>
          {isEdit ? (
            <Field label="Email" hint="Email cannot be changed after creation.">
              <div className="flex h-9 items-center truncate rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground/80">
                {initial?.email}
              </div>
            </Field>
          ) : (
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                name="email"
                type="email"
                className="h-9 rounded-lg"
                autoComplete="off"
                maxLength={255}
                required
              />
            </Field>
          )}
        </FormGrid>

        {!isEdit && (
          <div className="space-y-3">
            <Field
              label="Initial password"
              htmlFor="password"
              hint="Share it with the user — they are asked to change it after signing in."
            >
              <div className="flex gap-2">
                <Input
                  id="password"
                  name="password"
                  type="text"
                  className="h-9 min-w-0 flex-1 rounded-lg font-mono"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 shrink-0 gap-1.5 rounded-full px-3.5"
                  onClick={() => setPassword(generateStrongPassword())}
                  title="Generate a strong password"
                >
                  <RefreshCw aria-hidden className="size-3.5" />
                  Generate
                </Button>
              </div>
            </Field>
            <PasswordRequirements value={password} />
          </div>
        )}

        <FormGrid>
          <Field
            label="Role"
            htmlFor="role"
            hint={
              isSelf
                ? "You cannot change your own role."
                : "Super admins manage everything; brand admins manage a brand; editors review & publish articles; authors write drafts."
            }
          >
            <NativeSelect
              id="role"
              name={isSelf ? undefined : "role"}
              value={role}
              disabled={isSelf}
              onChange={(event) => setRole(event.target.value as Role)}
            >
              <option value="PRODUCT_ADMIN">Brand admin — one brand</option>
              <option value="EDITOR">Editor — review & publish one brand</option>
              <option value="AUTHOR">Author — write & submit drafts</option>
              <option value="SUPER_ADMIN">Super admin — everything</option>
            </NativeSelect>
          </Field>

          {role !== "SUPER_ADMIN" ? (
            <Field
              label="Brand"
              htmlFor="productId"
              hint={isSelf ? "You cannot change your own brand." : "Brand this user belongs to."}
            >
              <NativeSelect
                id="productId"
                name={isSelf ? undefined : "productId"}
                defaultValue={initial?.productId ?? ""}
                disabled={isSelf}
                required
              >
                <option value="" disabled>
                  Select a brand…
                </option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {brandLabel(product)}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          ) : (
            <Field label="Brand" hint="Super admins are not tied to a single brand.">
              <div className="flex h-9 items-center rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground/80">
                All brands
              </div>
            </Field>
          )}
        </FormGrid>

        <Field
          label="Status"
          htmlFor="status"
          hint={
            isSelf
              ? "You cannot disable your own account."
              : "Disabled users cannot sign in and their active sessions are revoked."
          }
        >
          <NativeSelect
            id="status"
            name={isSelf ? undefined : "status"}
            defaultValue={initial?.status ?? "ACTIVE"}
            disabled={isSelf}
          >
            <option value="ACTIVE">Active — can sign in</option>
            <option value="DISABLED">Disabled — cannot sign in</option>
          </NativeSelect>
        </Field>
      </FormSection>

      {isEdit ? (
        <FormSection
          title="Password"
          description="Generate a one-time reset link for this user to choose a new password. Links expire after 24 hours."
        >
          <div className="flex flex-wrap items-center gap-3">
            {resetLink}
            {initial?.mustChangePassword ? (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                This user still signs in with an initial password.
              </p>
            ) : null}
          </div>
        </FormSection>
      ) : null}

      {state.error ? <FormError message={state.error} /> : null}
      <FormActions
        cancelHref="/admin/users"
        pending={pending}
        submitLabel={isEdit ? "Save user" : "Create user"}
        submitDisabled={!isEdit && !passwordStrong}
      />
    </form>
  );
}
