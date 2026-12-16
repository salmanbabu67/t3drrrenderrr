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

- Product data and page copy live in typed files under `src/data`; components and routes import from there and hold no product facts. Why: the owner edits content without touching components.
- Contact details come only from `src/data/site.ts`. Why: one place to replace placeholders.
- Scene images are uploaded as CDN assets with a wide and a mobile crop; both versions of a Regular/3-D pair use the same crop box. Why: the comparison slider must stay pixel-aligned.
- Contact enquiries go through `src/lib/enquiry.functions.ts`: stored in `enquiries`, file in the private `enquiry-files` bucket, then `notifyOwner`. Why: no enquiry may exist only in the browser.
- Configurator: choices are URL search params on `/configurator`; the rules (layout, counts, validation, summary) are pure TypeScript in `src/lib/configurator`; three.js lives only in `src/components/configurator/Scene3D.tsx`, loaded with `React.lazy` behind `ClientOnly`, with `FlatView` as the no-WebGL fallback. Why: the rules stay testable and other pages never download the 3D code.
