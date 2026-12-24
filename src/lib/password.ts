export const PASSWORD_MIN_LENGTH = 8;

export const PASSWORD_POLICY_MESSAGE =
  "Password must be at least 8 characters and include a lowercase letter, an uppercase letter, a number, and a special character.";

export interface PasswordRule {
  id: "length" | "lower" | "upper" | "number" | "special";
  label: string;
  test: (value: string) => boolean;
}

/** Keep in sync with the backend policy (utils/passwordPolicy.ts). */
export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (value) => value.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: "lower",
    label: "One lowercase letter (a–z)",
    test: (value) => /[a-z]/.test(value),
  },
  {
    id: "upper",
    label: "One uppercase letter (A–Z)",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: "number",
    label: "One number (0–9)",
    test: (value) => /\d/.test(value),
  },
  {
    id: "special",
    label: "One special character (!@#$…)",
    test: (value) => /[^A-Za-z0-9\s]/.test(value),
  },
];

export function checkPasswordRules(value: string) {
  return PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(value) }));
}

export function isStrongPassword(value: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(value));
}
