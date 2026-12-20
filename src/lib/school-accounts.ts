import { z } from "zod";

export const teacherRequestSchema = z.object({
  email: z.email().max(254).transform((s) => s.trim().toLowerCase()),
  handle: z.string().regex(/^[A-Za-z0-9_]{2,24}$/, "Use 2–24 letters, numbers or underscores"),
  schoolName: z.string().trim().min(2).max(120),
});
export const studentAccountSchema = z.object({
  classId: z.uuid(), email: z.email().max(254).transform((s) => s.trim().toLowerCase()),
  handle: z.string().regex(/^[A-Za-z0-9_]{2,24}$/, "Use 2–24 letters, numbers or underscores"),
  password: z.string().min(8).max(128),
});
export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(128), password: z.string().min(8).max(128), confirmation: z.string(),
}).refine((s) => s.password === s.confirmation, "New passwords must match")
  .refine((s) => s.password !== s.currentPassword, "Choose a different password from your temporary password");
export const recoveryPasswordSchema = z.object({password: z.string().min(8).max(128), confirmation: z.string()})
  .refine((s) => s.password === s.confirmation, "New passwords must match");
export function schoolAccess(roles: readonly string[], mustChangePassword: boolean) {
  if (mustChangePassword) return "password";
  return roles.some((r) => ["student", "teacher", "admin"].includes(r)) ? "ready" : "pending";
}
export function requireRole(roles: readonly string[], role: "admin" | "teacher") {
  if (!roles.includes(role)) throw new Error(role === "admin" ? "Administrator access required." : "Approved teacher access required.");
}
export function requireOwnedClass(teacherId: string, ownerId: string | null) {
  if (teacherId !== ownerId) throw new Error("Choose one of your own classes.");
}
