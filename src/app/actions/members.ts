"use server";

import { revalidatePath } from "next/cache";
import { requireGymAccess } from "@/lib/auth/gym";
import { createClient } from "@/lib/supabase/server";
import { memberSchema } from "@/lib/validators/member";

export interface MemberActionResult {
  success: boolean;
  error?: string;
}

export async function createMemberAction(
  slug: string,
  formData: FormData
): Promise<MemberActionResult> {
  const session = await requireGymAccess(slug);

  const parsed = memberSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    gender: formData.get("gender"),
    dateOfBirth: formData.get("dateOfBirth"),
    joiningDate: formData.get("joiningDate"),
    emergencyContact: formData.get("emergencyContact"),
    address: formData.get("address"),
    notes: formData.get("notes"),
    status: "active",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid member data.",
    };
  }

  const supabase = await createClient();
  const d = parsed.data;

  const { error } = await supabase.from("members").insert({
    gym_id: session.gymId,
    full_name: d.fullName,
    phone: d.phone,
    email: d.email || null,
    gender: d.gender || null,
    date_of_birth: d.dateOfBirth || null,
    joining_date: d.joiningDate,
    emergency_contact: d.emergencyContact || null,
    address: d.address || null,
    notes: d.notes || null,
    status: "active",
  });

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        error: "A member with this phone number already exists in your gym.",
      };
    }
    return { success: false, error: "Failed to add member." };
  }

  revalidatePath(`/dashboard/${slug}`);
  revalidatePath(`/dashboard/${slug}/members`);
  return { success: true };
}

export async function updateMemberAction(
  slug: string,
  memberId: string,
  formData: FormData
): Promise<MemberActionResult> {
  const session = await requireGymAccess(slug);

  const parsed = memberSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    gender: formData.get("gender"),
    dateOfBirth: formData.get("dateOfBirth"),
    joiningDate: formData.get("joiningDate"),
    emergencyContact: formData.get("emergencyContact"),
    address: formData.get("address"),
    notes: formData.get("notes"),
    status: formData.get("status") || "active",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid member data.",
    };
  }

  const supabase = await createClient();
  const d = parsed.data;

  const { error } = await supabase
    .from("members")
    .update({
      full_name: d.fullName,
      phone: d.phone,
      email: d.email || null,
      gender: d.gender || null,
      date_of_birth: d.dateOfBirth || null,
      joining_date: d.joiningDate,
      emergency_contact: d.emergencyContact || null,
      address: d.address || null,
      notes: d.notes || null,
      status: d.status,
    })
    .eq("id", memberId)
    .eq("gym_id", session.gymId);

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        error: "Another member in your gym already uses this phone number.",
      };
    }
    return { success: false, error: "Failed to update member." };
  }

  revalidatePath(`/dashboard/${slug}`);
  revalidatePath(`/dashboard/${slug}/members`);
  revalidatePath(`/dashboard/${slug}/members/${memberId}`);
  return { success: true };
}
