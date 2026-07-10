/**
 * Given a user object (with .roles[].name from /auth/me), returns the
 * default landing path for their highest-priority role.
 */
export function roleHomePath(user) {
  const roleNames = user?.roles?.map((r) => r.name) ?? [];
  if (roleNames.includes("admin")) return "/admin";
  if (roleNames.includes("doctor")) return "/doctor";
  if (roleNames.includes("patient")) return "/patient";
  return "/login";
}

export const ROLE_LABELS = {
  admin: "ადმინისტრატორი",
  doctor: "ექიმი",
  patient: "პაციენტი",
};