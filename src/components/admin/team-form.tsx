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
import type { TeamFormState } from "@/actions/team";
import type { TeamMember } from "@/lib/types";

export function TeamForm({
  action,
  initial,
}: {
  action: (prev: TeamFormState, formData: FormData) => Promise<TeamFormState>;
  initial?: TeamMember;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title="Team member"
        description="Shown in “Our team” on the About page (/en/about and /id/about)."
      >
        <Field label="Full name" htmlFor="name">
          <Input
            id="name"
            name="name"
            className="h-9 rounded-lg"
            defaultValue={initial?.name}
            required
          />
        </Field>

        <FormGrid>
          <Field label="Role (English)" htmlFor="roleEn">
            <Input
              id="roleEn"
              name="roleEn"
              className="h-9 rounded-lg"
              defaultValue={initial?.roleEn}
              required
            />
          </Field>
          <Field label="Role (Bahasa Indonesia)" htmlFor="roleId">
            <Input
              id="roleId"
              name="roleId"
              className="h-9 rounded-lg"
              defaultValue={initial?.roleId}
              required
            />
          </Field>
        </FormGrid>

        <ImageField
          name="photoUrl"
          label="Photo"
          hint="Portrait photo, PNG/JPG/WEBP up to 2 MB. Leave empty to show initials instead."
          defaultValue={initial?.photoUrl}
          aspect="photo"
          previewAlt={initial?.name ?? ""}
        />

        <FormGrid>
          <Field label="Status" htmlFor="status">
            <NativeSelect id="status" name="status" defaultValue={initial?.status ?? "ACTIVE"}>
              <option value="ACTIVE">Active — visible on the About page</option>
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
        cancelHref="/admin/team"
        pending={pending}
        submitLabel={initial ? "Save team member" : "Create team member"}
      />
    </form>
  );
}
