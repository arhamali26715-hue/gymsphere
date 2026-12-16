"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireGymAccess } from "@/lib/auth/gym";
import { createClient } from "@/lib/supabase/server";

const updateGymSettingsSchema = z.object({
  name: z.string().trim().min(2, "Gym name must be at least 2 characters").max(100),
  logoUrl: z
    .string()
    .trim()
    .url("Logo URL must be a valid URL")
    .optional()
    .or(z.literal("")),
  contactEmail: z
    .string()
    .trim()
    .email("Enter a valid contact email")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20)
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(250).optional().or(z.literal("")),
});

export interface SettingsActionResult {
  success: boolean;
  error?: string;
}

export async function updateGymSettingsAction(
  slug: string,
  formData: FormData
): Promise<SettingsActionResult> {
  const session = await requireGymAccess(slug);

  if (session.role !== "owner" && session.role !== "manager") {
    return {
      success: false,
      error: "Only gym owners or managers can update gym settings.",
    };
  }

  const parsed = updateGymSettingsSchema.safeParse({
    name: formData.get("name"),
    logoUrl: formData.get("logoUrl"),
    contactEmail: formData.get("contactEmail"),
    phone: formData.get("phone"),
    address: formData.get("address"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid input.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("gyms")
    .update({
      name: parsed.data.name,
      logo_url: parsed.data.logoUrl || null,
      contact_email: parsed.data.contactEmail || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
    })
    .eq("id", session.gymId);

  if (error) {
    return { success: false, error: "Failed to update gym settings." };
  }

  revalidatePath(`/dashboard/${slug}`);
  revalidatePath(`/dashboard/${slug}/settings`);
  return { success: true };
}

