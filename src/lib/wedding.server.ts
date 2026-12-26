import { createClient } from "@supabase/supabase-js";
import { notifyOwner } from "@lovable.dev/email-js";

import type { Database } from "@/integrations/supabase/types";
import type { GuestbookSubmission, RsvpSubmission } from "./wedding-validation";

function createPublicDatabaseClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!url || !key) {
    throw new Error("Wedding form storage is not configured.");
  }

  return createClient<Database>(url, key, {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export async function listGuestbookEntries() {
  const database = createPublicDatabaseClient();
  const { data, error } = await database
    .from("guestbook_entries")
    .select("id, guest_name, message, created_at")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(48);

  if (error) {
    console.error("Could not load wedding guestbook entries.", error.code);
    throw new Error("Guestbook wishes could not be loaded.");
  }

  return data;
}

export async function saveWeddingRsvp(submission: RsvpSubmission) {
  if (submission.website.trim()) {
    return { ok: true as const };
  }

  const database = createPublicDatabaseClient();
  const { data, error } = await database
    .from("rsvp_submissions")
    .insert({
      full_name: submission.fullName,
      attending: submission.attending,
      guest_count: submission.guestCount,
      notes: submission.notes,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Wedding RSVP could not be saved.", error?.code ?? "missing_id");
    return { ok: false as const, message: "Your RSVP could not be saved just yet. Please try again." };
  }

  try {
    await notifyOwner(
      {
        subject: "A new wedding RSVP for Vũ & Tú Uyên",
        text: [
          `Name: ${submission.fullName}`,
          `Attending: ${submission.attending ? "Yes" : "No"}`,
          `Guest count: ${submission.guestCount}`,
          `Note: ${submission.notes || "None"}`,
        ].join("\n"),
      },
      {
        apiKey: process.env["LOVABLE_API_KEY"],
        idempotencyKey: `wedding-rsvp-${data.id}`,
      },
    );
  } catch {
    console.error("The RSVP was saved, but its owner notification could not be sent.");
  }

  return { ok: true as const };
}

export async function saveGuestbookEntry(submission: GuestbookSubmission) {
  if (submission.website.trim()) {
    return { ok: true as const };
  }

  const database = createPublicDatabaseClient();
  const { error } = await database.from("guestbook_entries").insert({
    guest_name: submission.guestName,
    message: submission.message,
  });

  if (error) {
    console.error("Guestbook wish could not be saved.", error.code);
    return { ok: false as const, message: "Your wish could not be saved just yet. Please try again." };
  }

  return { ok: true as const };
}
