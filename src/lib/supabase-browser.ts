// The only browser Supabase client: sign-in, reading one's own messages, calling the
// chat functions and Realtime. It holds the publishable key and never the service key.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getFanlyPublicConfig } from "./fanly-config.functions";

const AUTH_KEY = "fanly-auth";
const KEEP_KEY = "fanly:keep";

function keeps(): boolean {
  try {
    return localStorage.getItem(KEEP_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * A guest's session lives in sessionStorage, so it is gone when they leave.
 * Once they save their account it moves to localStorage and survives.
 */
const sessionStore = {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key) ?? sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string) {
    try {
      if (keeps()) {
        localStorage.setItem(key, value);
        sessionStorage.removeItem(key);
      } else {
        sessionStorage.setItem(key, value);
      }
    } catch {
      // Storage unavailable: the session lasts for this page only.
    }
  },
  removeItem(key: string) {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // Nothing to remove.
    }
  },
};

/** Keep this fan signed in after they leave (they saved their account). */
export function keepSession() {
  try {
    localStorage.setItem(KEEP_KEY, "1");
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i);
      if (!key || !key.startsWith(AUTH_KEY)) continue;
      const value = sessionStorage.getItem(key);
      if (value !== null) localStorage.setItem(key, value);
      sessionStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable.
  }
}

export function forgetSession() {
  try {
    localStorage.removeItem(KEEP_KEY);
  } catch {
    // Storage unavailable.
  }
}

let client: Promise<SupabaseClient> | null = null;

/** Browser only. Call from effects and event handlers, never during render or SSR. */
export function getSupabase(): Promise<SupabaseClient> {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser only"));
  if (!client) {
    client = getFanlyPublicConfig()
      .then(({ url, anonKey }) =>
        createClient(url, anonKey, {
          auth: { storage: sessionStore, storageKey: AUTH_KEY, persistSession: true, autoRefreshToken: true },
        }),
      )
      .catch((error: unknown) => {
        client = null;
        throw error;
      });
  }
  return client;
}
