// src/validation/AdminUserSchema.ts
import { z } from "zod";

export const AdminUserSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(4, "Password must be at least 4 characters"),
  role: z.string().min(2, "Role is required"),
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Please enter a valid email"),
});

export type AdminUserType = z.infer<typeof AdminUserSchema>;
