import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getUser: vi.fn(), admin: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({
  getSupabaseAuth: () => ({ getUser: mocks.getUser }),
  getSupabaseAdmin: mocks.admin,
}));
import { fanlySessionResponse, verifyFanlySession, withOwnedFanlyResource } from "@/lib/fanly-access.server";

const id = "a7a8d8cc-113a-4ff0-a37b-9b49af4a26d3";
const request = () => new Request("http://localhost/api/fanly/session", {
  headers: { Authorization: "Bearer test-session-token" },
});

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getUser.mockResolvedValue({ data: { user: { id: "verified-user" } }, error: null });
  mocks.admin.mockReturnValue({});
});

describe("server-only authorization", () => {
  it("rejects missing bearer credentials before reaching Supabase", async () => {
    const response = await fanlySessionResponse(new Request("http://localhost/api/fanly/session"));
    expect(response.status).toBe(401);
    expect(mocks.getUser).not.toHaveBeenCalled();
    expect(mocks.admin).not.toHaveBeenCalled();
  });

  it("verifies the access token and takes identity only from the verified session", async () => {
    expect(await verifyFanlySession(request())).toEqual({ userId: "verified-user" });
    expect(mocks.getUser).toHaveBeenCalledWith("test-session-token");
  });

  it("rejects an invalid session without exposing provider details", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: { message: "private provider details" } });
    const response = await fanlySessionResponse(request());
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Unauthorized" });
  });

  it("does not read or mutate content owned by another user", async () => {
    const perform = vi.fn();
    await expect(withOwnedFanlyResource(request(), id, async () => "another-user", perform)).rejects.toMatchObject({ status: 403 });
    expect(perform).not.toHaveBeenCalled();
  });

  it("denies missing resources", async () => {
    const perform = vi.fn();
    await expect(withOwnedFanlyResource(request(), id, async () => null, perform)).rejects.toMatchObject({ status: 403 });
    expect(perform).not.toHaveBeenCalled();
  });

  it("passes the verified identity to ownership checks and allowed operations", async () => {
    const owner = vi.fn().mockResolvedValue("verified-user");
    const perform = vi.fn().mockResolvedValue("allowed");
    expect(await withOwnedFanlyResource(request(), id, owner, perform)).toBe("allowed");
    expect(owner).toHaveBeenCalledWith({}, id, "verified-user");
    expect(perform).toHaveBeenCalledWith({}, id, "verified-user");
  });

  it("validates resource ids before any database query", async () => {
    const owner = vi.fn();
    await expect(withOwnedFanlyResource(request(), "not-a-uuid", owner, vi.fn())).rejects.toMatchObject({ status: 403 });
    expect(owner).not.toHaveBeenCalled();
    expect(mocks.admin).not.toHaveBeenCalled();
  });

  it("returns only generic failures with no caching", async () => {
    mocks.getUser.mockRejectedValue(new Error("internal provider detail"));
    const response = await fanlySessionResponse(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Service unavailable" });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});