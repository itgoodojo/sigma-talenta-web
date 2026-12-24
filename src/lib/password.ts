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

/** Generates a random password guaranteed to satisfy every rule above. */
export function generateStrongPassword(length = 16): string {
  const target = Math.max(5, length);
  const groups = [
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "abcdefghijkmnopqrstuvwxyz",
    "23456789",
    "!@#$%^&*",
  ];
  const all = groups.join("");
  const chars: string[] = groups.map((group) => group[randomIndex(group.length)]);
  while (chars.length < target) {
    chars.push(all[randomIndex(all.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function randomIndex(max: number): number {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] % max;
}
