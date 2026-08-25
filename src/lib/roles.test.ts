import { describe, expect, it } from "vitest";
import {
  canManageAccounts,
  inviteableRoles,
  isPlatformOps,
  roleLabel,
} from "@/lib/roles";

describe("roles", () => {
  it("identifies platform ops", () => {
    expect(isPlatformOps("super_admin")).toBe(true);
    expect(isPlatformOps("platform_admin")).toBe(true);
    expect(isPlatformOps("club_manager")).toBe(false);
    expect(canManageAccounts("club_manager")).toBe(false);
  });

  it("limits inviteable roles by actor", () => {
    expect(inviteableRoles("super_admin")).toEqual([
      "super_admin",
      "platform_admin",
      "club_manager",
    ]);
    expect(inviteableRoles("platform_admin")).toEqual(["club_manager"]);
    expect(inviteableRoles("club_manager")).toEqual([]);
  });

  it("labels roles for UI", () => {
    expect(roleLabel("super_admin")).toBe("Super Admin");
    expect(roleLabel("club_manager")).toBe("Club Manager");
  });
});
