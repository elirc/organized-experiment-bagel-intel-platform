"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  authenticateUser,
  clearSession,
  createSession,
  createUser,
  getCurrentUser,
  requireAdmin,
  requireUser,
} from "@/lib/auth";
import {
  dismissDuplicate,
  flagReview,
  mergeDuplicate,
  moderateReview,
  recalculateRankings,
  runMockImport,
  toggleFavorite,
  toggleFeatured,
  upsertReview,
} from "@/lib/data";

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const reviewSchema = z.object({
  shopId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().min(4).max(120),
  body: z.string().min(20).max(2000),
  visitDate: z.string().optional(),
});

export async function signupAction(formData: FormData) {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect("/signup?error=invalid-input");
  }

  try {
    const userId = await createUser(parsed.data);
    await createSession(userId);
  } catch {
    redirect("/signup?error=email-in-use");
  }

  redirect("/");
}

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect("/login?error=invalid-input");
  }

  const userId = await authenticateUser(parsed.data.email, parsed.data.password);
  if (!userId) {
    redirect("/login?error=invalid-credentials");
  }

  await createSession(userId);
  redirect("/");
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}

export async function submitReviewAction(formData: FormData) {
  const user = await requireUser();
  const parsed = reviewSchema.safeParse({
    shopId: formData.get("shopId"),
    rating: formData.get("rating"),
    title: formData.get("title"),
    body: formData.get("body"),
    visitDate: (formData.get("visitDate") || undefined) as string | undefined,
  });

  if (!parsed.success) {
    redirect(`/shops/${formData.get("shopSlug")}?error=invalid-review`);
  }

  upsertReview({
    userId: user.id,
    shopId: parsed.data.shopId,
    rating: parsed.data.rating,
    title: parsed.data.title,
    body: parsed.data.body,
    visitDate: parsed.data.visitDate,
  });

  const shopSlug = String(formData.get("shopSlug") ?? "");
  revalidatePath(`/shops/${shopSlug}`);
  revalidatePath(`/cities/${String(formData.get("citySlug") ?? "")}`);
  redirect(`/shops/${shopSlug}`);
}

export async function toggleFavoriteAction(formData: FormData) {
  const user = await requireUser();
  const shopId = String(formData.get("shopId"));
  const shopSlug = String(formData.get("shopSlug"));
  const type = String(formData.get("type")) === "WANT_TO_TRY" ? "WANT_TO_TRY" : "FAVORITE";

  toggleFavorite(user.id, shopId, type);
  revalidatePath("/favorites");
  revalidatePath(`/shops/${shopSlug}`);
  redirect(`/shops/${shopSlug}`);
}

export async function flagReviewAction(formData: FormData) {
  const user = await requireUser();
  const reviewId = String(formData.get("reviewId"));
  const reason = String(formData.get("reason") || "Potential spam");
  const shopSlug = String(formData.get("shopSlug"));

  flagReview({ reviewId, userId: user.id, reason });
  revalidatePath(`/shops/${shopSlug}`);
  redirect(`/shops/${shopSlug}`);
}

export async function adminToggleFeaturedAction(formData: FormData) {
  await requireAdmin();
  const shopId = String(formData.get("shopId"));
  toggleFeatured(shopId);
  revalidatePath("/admin/shops");
  revalidatePath("/");
}

export async function adminModerateReviewAction(formData: FormData) {
  await requireAdmin();
  const reviewId = String(formData.get("reviewId"));
  const hide = String(formData.get("hide")) === "true";
  moderateReview(reviewId, hide);
  revalidatePath("/admin/reviews");
}

export async function adminDismissDuplicateAction(formData: FormData) {
  await requireAdmin();
  const candidateId = String(formData.get("candidateId"));
  dismissDuplicate(candidateId);
  revalidatePath("/admin/duplicates");
}

export async function adminMergeDuplicateAction(formData: FormData) {
  const admin = await requireAdmin();
  const candidateId = String(formData.get("candidateId"));
  mergeDuplicate(candidateId, admin.id);
  revalidatePath("/admin/duplicates");
  revalidatePath("/admin/shops");
  revalidatePath("/");
}

export async function adminTriggerImportAction() {
  await requireAdmin();
  runMockImport();
  revalidatePath("/admin/imports");
  revalidatePath("/admin");
}

export async function adminRecalculateRankingAction() {
  await requireAdmin();
  recalculateRankings("admin manual trigger");
  revalidatePath("/admin/ranking");
  revalidatePath("/");
}

export async function demoAdminLoginAction() {
  const current = await getCurrentUser();
  if (current) {
    redirect("/admin");
  }
  const adminId = await authenticateUser("eva.ross@example.com", "Password123!");
  if (!adminId) {
    redirect("/login?error=no-demo-admin");
  }
  await createSession(adminId);
  redirect("/admin");
}

