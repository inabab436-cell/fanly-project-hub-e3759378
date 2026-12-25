import { getSupabaseAdmin, getSupabaseAuth } from "@/integrations/supabase/client.server";
import { bearerSchema, FanlyAccessError, requireOwnership, resourceIdSchema } from "./fanly-access";

export async function verifyFanlySession(request: Request): Promise<{ userId: string }> {
  const parsed = bearerSchema.safeParse(request.headers.get("Authorization"));
  if (!parsed.success) throw new FanlyAccessError(401);
  const accessToken = parsed.data.slice(7);
  try {
    const { data, error } = await getSupabaseAuth().getUser(accessToken);
    if (error || !data.user) throw new FanlyAccessError(401);
    return { userId: data.user.id };
  } catch (error) {
    if (error instanceof FanlyAccessError) throw error;
    throw new FanlyAccessError(503);
  }
}

/**
 * Server-only building block for the confirmed schema, not a generic table API.
 * readOwner must query a fixed table by BOTH resourceId and verifiedUserId and
 * select only ownership metadata. perform must also filter by both identifiers.
 * This denies missing/foreign resources before reading content or modifying it.
 */
export async function withOwnedFanlyResource<T>(
  request: Request,
  rawResourceId: unknown,
  readOwner: (admin: ReturnType<typeof getSupabaseAdmin>, resourceId: string, verifiedUserId: string) => Promise<string | null>,
  perform: (admin: ReturnType<typeof getSupabaseAdmin>, resourceId: string, verifiedUserId: string) => Promise<T>,
): Promise<T> {
  const session = await verifyFanlySession(request);
  const id = resourceIdSchema.safeParse(rawResourceId);
  if (!id.success) throw new FanlyAccessError(403);
  try {
    const admin = getSupabaseAdmin();
    const ownerId = await readOwner(admin, id.data, session.userId);
    requireOwnership(session.userId, ownerId);
    return await perform(admin, id.data, session.userId);
  } catch (error) {
    if (error instanceof FanlyAccessError) throw error;
    throw new FanlyAccessError(503);
  }
}

export async function fanlySessionResponse(request: Request) {
  const headers = { "Cache-Control": "no-store", "Vary": "Authorization" };
  try {
    const session = await verifyFanlySession(request);
    return Response.json(session, { headers });
  } catch (error) {
    const failure = error instanceof FanlyAccessError ? error : new FanlyAccessError(503);
    return Response.json({ error: failure.message }, { status: failure.status, headers });
  }
}