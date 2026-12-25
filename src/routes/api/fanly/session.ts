import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/fanly/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { fanlySessionResponse } = await import("@/lib/fanly-access.server");
        return fanlySessionResponse(request);
      },
    },
  },
});