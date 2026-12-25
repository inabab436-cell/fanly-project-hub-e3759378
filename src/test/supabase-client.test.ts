import { afterEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: sdk.createClient }));
import { getSupabaseAdmin, getSupabaseAuth } from "@/integrations/supabase/client.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("Supabase server configuration", () => {
  it("fails closed with a generic error when server configuration is missing", () => {
    vi.stubEnv("FANLY_APP_SB_URL", "");
    expect(() => getSupabaseAdmin()).toThrow("Service unavailable");
    expect(sdk.createClient).not.toHaveBeenCalled();
  });

  it("uses independent nonpersistent clients for authentication and data", () => {
    // Test-only fixtures, never production credentials.
    vi.stubEnv("FANLY_APP_SB_URL", "https://example.supabase.co");
    vi.stubEnv("FANLY_APP_SB_ANON", "test-only-anon");
    vi.stubEnv("FANLY_APP_SB_SERVICE", "test-only-service");
    const auth = { getUser: vi.fn() };
    const admin = { from: vi.fn() };
    sdk.createClient.mockReturnValueOnce({ auth }).mockReturnValueOnce(admin);
    expect(getSupabaseAuth()).toBe(auth);
    expect(getSupabaseAdmin()).toBe(admin);
    for (const key of ["test-only-anon", "test-only-service"]) {
      expect(sdk.createClient).toHaveBeenCalledWith("https://example.supabase.co", key,
        expect.objectContaining({ auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }));
    }
  });

  it("does not expose client initialization details", () => {
    vi.stubEnv("FANLY_APP_SB_URL", "https://example.supabase.co");
    vi.stubEnv("FANLY_APP_SB_SERVICE", "test-only-service");
    sdk.createClient.mockImplementation(() => { throw new Error("internal configuration details"); });
    expect(() => getSupabaseAdmin()).toThrow("Service unavailable");
  });
});