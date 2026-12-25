import { z } from "zod";

export const resourceIdSchema = z.uuid();
export const bearerSchema = z.string().regex(/^Bearer [^\s]+$/i).max(8192);

export class FanlyAccessError extends Error {
  constructor(public readonly status: 401 | 403 | 503) {
    super(status === 401 ? "Unauthorized" : status === 403 ? "Access denied" : "Service unavailable");
  }
}

export function requireOwnership(verifiedUserId: string, ownerId: string | null) {
  if (!ownerId || ownerId !== verifiedUserId) throw new FanlyAccessError(403);
}