import { z } from "zod";

export const memberSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  gender: z
    .enum(["male", "female", "other"])
    .optional()
    .or(z.literal("")),
  dateOfBirth: z.string().trim().optional().or(z.literal("")),
  joiningDate: z
    .string()
    .trim()
    .min(1, "Joining date is required"),
  emergencyContact: z.string().trim().max(100).optional().or(z.literal("")),
  address: z.string().trim().max(250).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  status: z.enum(["active", "expired", "archived"]).default("active"),
});

export type MemberInput = z.infer<typeof memberSchema>;
