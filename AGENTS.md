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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Schedule math lives in src/lib/schedule.ts as pure functions with tests in src/test/schedule.test.ts; anchor B246 and the supply offset are constants there so changes update every projection.
- Tracker pages sit under src/routes/_authenticated (ssr:false) and read Lovable Cloud tables from the browser via src/lib/data.ts hooks; RLS gives every signed-in team member full access (one shared workspace).
- Batch mother controls use pure pull planning in src/lib/mother-pulls.ts and a dedicated dialog; reductions end explicitly selected mothers rather than deleting records so cuts and health history survive.
- Location selectors use the shared custom_locations query and store custom values as custom:<uuid>; centralized location rules drive move choices so labels and filters stay consistent without rewriting existing records.
- Location-only Move actions update only location; potting remains the explicit stage/date action with a destination choice, keeping projections unchanged.
