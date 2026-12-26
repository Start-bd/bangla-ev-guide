import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const LeadSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  source: z.string().trim().max(100).optional().or(z.literal("")),
  // Spam protection: `website` is a hidden honeypot field real visitors never
  // see or fill in, and `elapsedMs` is how long the form was open before submit.
  website: z.string().max(500).optional(),
  elapsedMs: z.number().int().nonnegative().optional(),
});

/** Submissions faster than this are almost certainly automated. */
const MIN_FILL_TIME_MS = 3000;

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((d) => LeadSchema.parse(d))
  .handler(async ({ data }) => {
    // Bots that fill the honeypot or submit instantly get a normal-looking
    // success response, but nothing is stored, so they get no signal to adapt.
    const filledHoneypot = Boolean(data.website && data.website.trim());
    const tooFast = data.elapsedMs === undefined || data.elapsedMs < MIN_FILL_TIME_MS;
    if (filledHoneypot || tooFast) return { ok: true };

    const supabase = createClient<Database>(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_PUBLISHABLE_KEY!,
      { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
    );
    const { error } = await supabase.from("leads").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      message: data.message || null,
      source: data.source || null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
