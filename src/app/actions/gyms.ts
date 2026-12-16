"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { createGymSchema } from "@/lib/validators/gym";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createGymAction(
  formData: FormData
): Promise<ActionResult> {
  await requireSuperAdmin();

  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    ownerFullName: formData.get("ownerFullName"),
    ownerEmail: formData.get("ownerEmail"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    planName: formData.get("planName") || "Standard",
  };

  const parsed = createGymSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid input.",
    };
  }

  const { name, slug, ownerFullName, ownerEmail, phone, address, planName } =
    parsed.data;

  const adminClient = createAdminClient();

  // 1. Check duplicate slug
  const { data: existingGym } = await adminClient
    .from("gyms")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (existingGym) {
    return {
      success: false,
      error: `A gym with slug "${slug}" already exists.`,
    };
  }

  // 2. Create gym record
  const { data: gym, error: gymError } = await adminClient
    .from("gyms")
    .insert({
      name,
      slug,
      status: "active",
      subscription_tier: planName.toLowerCase(),
      contact_email: ownerEmail,
      phone,
      address: address || null,
    })
    .select("id")
    .single();

  if (gymError || !gym) {
    console.error("[createGymAction] gyms insert error:", gymError?.code, gymError?.message);
    return {
      success: false,
      error: gymError?.message
        ? `Failed to create gym: ${gymError.message}`
        : "Failed to create gym record.",
    };
  }

  let newlyCreatedUserId: string | null = null;

  try {
    // 3. Create or locate owner in Supabase Auth (direct creation, no invitation email)
    let ownerUserId: string | null = null;

    const { data: existingProfile } = await adminClient
      .from("profiles")
      .select("id")
      .eq("email", ownerEmail)
      .maybeSingle();

    if (existingProfile) {
      ownerUserId = existingProfile.id;
    } else {
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const { data: createdUser, error: createUserError } =
        await adminClient.auth.admin.createUser({
          email: ownerEmail,
          password: randomPassword,
          email_confirm: false,
          user_metadata: { full_name: ownerFullName },
        });

      if (createUserError || !createdUser.user) {
        throw new Error(
          createUserError?.message || "Failed to create owner account."
        );
      }
      ownerUserId = createdUser.user.id;
      newlyCreatedUserId = createdUser.user.id;

      // Ensure profile exists and has gym_owner role
      const { error: profileError } = await adminClient.from("profiles").upsert({
        id: ownerUserId,
        email: ownerEmail,
        full_name: ownerFullName,
        phone,
        role: "gym_owner",
      });

      if (profileError) {
        throw new Error("Failed to update owner profile.");
      }
    }

    // 4. Associate owner with gym in gym_memberships_staff
    const { error: staffError } = await adminClient
      .from("gym_memberships_staff")
      .insert({
        gym_id: gym.id,
        user_id: ownerUserId,
        role: "owner",
        is_active: true,
      });

    if (staffError) {
      throw new Error(`Failed to assign owner to gym: ${staffError.message}`);
    }

    // 5. Create initial subscription record
    const { error: subError } = await adminClient
      .from("gym_subscriptions")
      .insert({
        gym_id: gym.id,
        plan_name: planName,
        status: "active",
      });

    if (subError) {
      throw new Error(`Failed to create gym subscription: ${subError.message}`);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/gyms");
    revalidatePath("/admin/subscriptions");
    return { success: true };
  } catch (err) {
    // Rollback gym creation (cascades to memberships & subscriptions)
    await adminClient.from("gyms").delete().eq("id", gym.id);
    // Only delete Auth user if created during this failed operation
    if (newlyCreatedUserId) {
      await adminClient.auth.admin.deleteUser(newlyCreatedUserId);
    }
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Onboarding failed and was rolled back.",
    };
  }
}

export async function toggleGymStatusAction(
  gymId: string,
  nextStatus: "active" | "inactive"
): Promise<ActionResult> {
  await requireSuperAdmin();

  const supabase = await createClient();
  const { error } = await supabase
    .from("gyms")
    .update({ status: nextStatus })
    .eq("id", gymId);

  if (error) {
    return { success: false, error: "Failed to update gym status." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/gyms");
  return { success: true };
}
