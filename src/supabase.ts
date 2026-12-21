// connects to supabase using the secret key (server only, never send this to a browser!)
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types/database.types.js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

// stop right away with a clear message if I forgot the env vars
if (!url || !key || !publishableKey) {
  throw new Error(
    "Missing SUPABASE_URL, SUPABASE_SECRET_KEY or SUPABASE_PUBLISHABLE_KEY in env"
  );
}

// passing <Database> here is what makes every query typed
const supabase = createClient<Database>(url, key);

// a client that acts as one logged-in user, so row level security decides what they can touch
export const supabaseForUser = (token: string) =>
  createClient<Database>(url, publishableKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

export default supabase;