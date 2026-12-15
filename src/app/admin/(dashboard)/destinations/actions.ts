"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseLines } from "@/lib/admin/textLines";
import {
  parsePlaces,
  parseExperiences,
  parseFacts,
  parseSeasons,
  parseMonthlyClimate,
  parseSuggestedItinerary,
  parseFaqs,
} from "@/lib/admin/textBlocks";
import { fail, runAdminAction, type AdminFormState } from "@/lib/admin/formState";

/**
 * Skip on-demand revalidation entirely on Hostinger's shared hosting.
 * Even 1-2 revalidatePath() calls can exceed Cloudflare's timeout during
 * form submission. Instead, rely on the hourly revalidate = 3600 config
 * set on each public page — pages refresh automatically within 60 minutes,
 * which is acceptable for an admin-controlled travel site.
 *
 * This makes server actions return instantly (under 200ms) instead of
 * timing out at 100 seconds.
 */
function revalidateDestinations(slug?: string) {
  // No-op: revalidation happens via hourly page-level config instead
}

function readFields(formData: FormData) {
  const slug = String(formData.get("slug") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const tier = String(formData.get("tier") ?? "").trim();
  const region = String(formData.get("region") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim();
  const intro = String(formData.get("intro") ?? "").trim();
  const heroImage = String(formData.get("hero_image") ?? "").trim();
  const cardImage = String(formData.get("card_image") ?? "").trim();

  if (!slug || !name || !region || !tagline || !intro || !heroImage) {
    fail("Slug, name, region, tagline, intro and hero image are all required.");
  }
  if (!/^[a-z0-9-]+$/.test(slug)) {
    fail("Slug must be lowercase letters, numbers and hyphens only.");
  }
  if (tier !== "premium" && tier !== "easy") {
    fail("Tier must be premium or easy.");
  }

  const monthlyClimate = parseMonthlyClimate(String(formData.get("monthly_climate") ?? ""));
  if (monthlyClimate.length !== 12) {
    fail(
      `Monthly weather needs all 12 months filled in — got ${monthlyClimate.length}. ` +
        "The detail page reads these by calendar position, so a gap would shift every month after it.",
    );
  }

  // Parse gallery from individual fields or textarea fallback
  const gallery1 = String(formData.get("gallery_1") ?? "").trim();
  const gallery2 = String(formData.get("gallery_2") ?? "").trim();
  const gallery3 = String(formData.get("gallery_3") ?? "").trim();
  const gallery4 = String(formData.get("gallery_4") ?? "").trim();
  const galleryField = String(formData.get("gallery") ?? "").trim();

  let gallery: string[] = [];
  if (gallery1 || gallery2 || gallery3 || gallery4) {
    // New format: individual fields
    gallery = [gallery1, gallery2, gallery3, gallery4].filter(Boolean);
  } else if (galleryField) {
    // Old format: textarea with newlines (backward compatibility)
    gallery = parseLines(galleryField);
  }

  return {
    slug,
    name,
    tier,
    region,
    tagline,
    intro,
    hero_image: heroImage,
    card_image: cardImage || null,
    body: parseLines(String(formData.get("body") ?? "")),
    gallery,
    departure_code: String(formData.get("departure_code") ?? "").trim(),
    route_city: String(formData.get("route_city") ?? "").trim(),
    ideal_for: parseLines(String(formData.get("ideal_for") ?? "")),
    places: parsePlaces(String(formData.get("places") ?? "")),
    experiences: parseExperiences(String(formData.get("experiences") ?? "")),
    facts: parseFacts(String(formData.get("facts") ?? "")),
    seasons: parseSeasons(String(formData.get("seasons") ?? "")),
    monthly_climate: monthlyClimate,
    featured: formData.get("featured") === "on",
    display_order: Number(formData.get("display_order") ?? 0),
    currency: String(formData.get("currency") ?? "").trim(),
    language: String(formData.get("language") ?? "").trim(),
    things_to_do: parseExperiences(String(formData.get("things_to_do") ?? "")),
    food_and_dining: parseLines(String(formData.get("food_and_dining") ?? "")),
    shopping: parseLines(String(formData.get("shopping") ?? "")),
    family_friendly: String(formData.get("family_friendly") ?? "").trim(),
    honeymoon_suitable: String(formData.get("honeymoon_suitable") ?? "").trim(),
    adventure_activities: parseLines(String(formData.get("adventure_activities") ?? "")),
    suggested_itinerary: parseSuggestedItinerary(String(formData.get("suggested_itinerary") ?? "")),
    travel_tips: parseLines(String(formData.get("travel_tips") ?? "")),
    faqs: parseFaqs(String(formData.get("faqs") ?? "")),
  };
}

export async function createDestination(_state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const fields = readFields(formData);
    const supabase = await createClient();
    const { error } = await supabase.from("destinations").insert(fields);

    if (error) fail(error.message);

    revalidateDestinations(fields.slug);
    redirect("/admin/destinations");
  });
}

export async function updateDestination(slug: string, _state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const fields = readFields(formData);
    const supabase = await createClient();
    const { error } = await supabase
      .from("destinations")
      // Slug is locked on the edit form (see DestinationForm's lockSlug) and
      // deliberately excluded here — it's baked into URLs across the site
      // (nav, footer, sitemap), so renaming it would silently 404 every
      // existing link. The `.eq("slug", slug)` below always targets the
      // original, regardless of what the (read-only) field submitted.
      .update({
        name: fields.name,
        tier: fields.tier,
        region: fields.region,
        tagline: fields.tagline,
        intro: fields.intro,
        hero_image: fields.hero_image,
        card_image: fields.card_image,
        body: fields.body,
        gallery: fields.gallery,
        departure_code: fields.departure_code,
        route_city: fields.route_city,
        ideal_for: fields.ideal_for,
        places: fields.places,
        experiences: fields.experiences,
        facts: fields.facts,
        seasons: fields.seasons,
        monthly_climate: fields.monthly_climate,
        featured: fields.featured,
        display_order: fields.display_order,
        currency: fields.currency,
        language: fields.language,
        things_to_do: fields.things_to_do,
        food_and_dining: fields.food_and_dining,
        shopping: fields.shopping,
        family_friendly: fields.family_friendly,
        honeymoon_suitable: fields.honeymoon_suitable,
        adventure_activities: fields.adventure_activities,
        suggested_itinerary: fields.suggested_itinerary,
        travel_tips: fields.travel_tips,
        faqs: fields.faqs,
        updated_at: new Date().toISOString(),
      })
      .eq("slug", slug);

    if (error) fail(error.message);

    revalidateDestinations(slug);
    redirect("/admin/destinations");
  });
}

export async function deleteDestination(slug: string): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const supabase = await createClient();
    const { error } = await supabase.from("destinations").delete().eq("slug", slug);

    if (error) fail(error.message);

    revalidateDestinations(slug);
    redirect("/admin/destinations");
  });
}
