import type { UserRole } from "@prisma/client";

export const roleLabels: Record<UserRole, string> = {
  SUPER_ADMIN: "مدير شامل",
  NAZER: "ناظر",
  GOVERNMENT: "جهة حكومية",
  AUDITOR: "مدقق",
};

export function canManageUsers(role: UserRole) {
  return role === "SUPER_ADMIN";
}

export function canCreateWaqf(role: UserRole) {
  return role === "SUPER_ADMIN" || role === "NAZER" || role === "GOVERNMENT";
}

export function canViewWaqf(role: UserRole) {
  return role === "SUPER_ADMIN" || role === "NAZER" || role === "GOVERNMENT" || role === "AUDITOR";
}

export function canEditWaqf(role: UserRole) {
  return role === "SUPER_ADMIN" || role === "NAZER" || role === "GOVERNMENT";
}

export function canDistribute(role: UserRole) {
  return role === "SUPER_ADMIN" || role === "NAZER";
}

export function canRequestDistribution(role: UserRole) {
  return role === "SUPER_ADMIN" || role === "NAZER";
}

export function canApproveDistribution(role: UserRole) {
  return role === "SUPER_ADMIN" || role === "GOVERNMENT";
}
