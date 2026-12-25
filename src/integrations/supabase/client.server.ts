import { createClient } from "@supabase/supabase-js";

// No browser client, module-level configuration, or shared user session.
function makeClient(keyName: "FANLY_APP_SB_ANON" | "FANLY_APP_SB_SERVICE") {
  const url = process.env["FANLY_APP_SB_URL"];
  const key = process.env[keyName];
  if (!url || !key) throw new Error("Service unavailable");
  try {
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          // Opaque Supabase keys belong in apikey, never as a JWT bearer.
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
  } catch {
    throw new Error("Service unavailable");
  }
}

/** Use exclusively for auth.getUser(accessToken), never data queries. */
export function getSupabaseAuth() {
  return makeClient("FANLY_APP_SB_ANON").auth;
}

/** Service-role data access: call only after authenticating and authorizing. */
export function getSupabaseAdmin() {
  return makeClient("FANLY_APP_SB_SERVICE");
}