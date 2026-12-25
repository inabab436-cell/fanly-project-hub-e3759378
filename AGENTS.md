<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- External Supabase clients live only in `src/integrations/supabase/client.server.ts`; read FANLY_SB_* from process.env inside server calls, verify bearer sessions with auth.getUser, and authorize each resource before service-role access. Why: credentials and data access must stay on the server.
- Never execute `db/lock_public_access.sql` without explicit user approval. Why: it is a review-only script that can break existing direct clients.

- All app data (chosen artists, chats, messages) is read and written only through `src/lib/fanly-store.ts`; screens never touch storage directly. Why: it is a browser-only demo layer today and gets swapped for the real backend in one place.
- Pure business rules live in their own module under `src/lib/` with a test in `src/test/` (e.g. `selection.ts`). Why: rules stay testable without the UI.
- UI is phone-width (`Screen` in `src/components/Screen.tsx`); colors and fonts come from tokens in `src/styles.css`.
- Every visible string, artist names included, comes from `src/lib/i18n.ts` (`useT`), never hard-coded in a screen; layout uses logical or `rtl:`/`ltr:` classes. Why: the app runs in two languages with opposite directions.
