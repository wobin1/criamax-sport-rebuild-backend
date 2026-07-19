import type { Role } from "@/types";

const PLATFORM_OPS: Role[] = ["super_admin", "platform_admin"];

export function isPlatformOps(role: Role | string | undefined): boolean {
  return !!role && PLATFORM_OPS.includes(role as Role);
}

export function canManageAccounts(role: Role | string | undefined): boolean {
  return isPlatformOps(role);
}

export function inviteableRoles(actorRole: Role | string | undefined): Role[] {
  if (actorRole === "super_admin") {
    return ["super_admin", "platform_admin", "club_manager"];
  }
  if (actorRole === "platform_admin") {
    return ["club_manager"];
  }
  return [];
}

export function roleLabel(role: Role | string): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "platform_admin":
      return "Platform Admin";
    case "club_manager":
      return "Club Manager";
    default:
      return role;
  }
}
