export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function adminInitials(user: { name?: string | null; email?: string | null }): string {
  return initials(user.name?.trim() || user.email?.split("@")[0] || "") || "A";
}

export function roleLabel(role?: string | null): string {
  if (!role) return "";
  return role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function userRoleLabel(role?: string | null): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "Super admin";
    case "PRODUCT_ADMIN":
      return "Brand admin";
    case "EDITOR":
      return "Editor";
    case "AUTHOR":
      return "Author";
    default:
      return roleLabel(role);
  }
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
