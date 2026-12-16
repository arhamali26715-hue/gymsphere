import { z } from "zod";

export const createGymSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Gym name must be at least 2 characters")
    .max(100, "Gym name must be under 100 characters"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters")
    .max(50, "Slug must be under 50 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug can only contain lowercase letters, numbers, and hyphens"
    ),
  ownerFullName: z
    .string()
    .trim()
    .min(2, "Owner name must be at least 2 characters")
    .max(100),
  ownerEmail: z.string().trim().email("Enter a valid owner email address"),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid contact phone number")
    .max(20),
  address: z.string().trim().max(250).optional().or(z.literal("")),
  planName: z.enum(["Standard", "Premium"]).default("Standard"),
});

export type CreateGymInput = z.infer<typeof createGymSchema>;
