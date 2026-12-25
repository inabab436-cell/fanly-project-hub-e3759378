import { createServerFn } from "@tanstack/react-start";

/**
 * Where the browser finds the chat backend. Only the publishable key leaves the
 * server; the service key stays in client.server.ts.
 */
export const getFanlyPublicConfig = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["FANLY_APP_SB_URL"];
  const anonKey = process.env["FANLY_APP_SB_ANON"];
  if (!url || !anonKey || anonKey.startsWith("sb_secret_")) {
    throw new Error("Service unavailable");
  }
  return { url, anonKey };
});
