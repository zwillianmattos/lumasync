# LumaSync

npm workspaces monorepo: `packages/core`, `apps/server`, `apps/web`, `apps/desktop`. See `docs/architecture.md`.

- Verify changes with `npm run typecheck`, `npm test` and `npm run build`.
- Interface text in Brazilian Portuguese. Code and comments in English.
- No narrative comments. Comment only constraints the code cannot express, in one impersonal line.
- Docs describe the current architecture only.
- `packages/core` must not use Node or DOM APIs.
- Use `.ts` extensions in imports. No enums or parameter properties.
- Validate input from clients, files and Holyrics in `packages/core/src/validate.ts`.
- Never send the Holyrics token to a client, nor the PIN to a remote client.
- Never commit song lyrics.
