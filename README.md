# Public npm / Bun Plan: `@tgstack/fetch-kit`

- **Source**: `packages/fetch-kit`
- **Tier**: 1 (Best standalone candidate)
- **Internal dependencies**: None

## Why publish
Zero-dependency resilient API `fetch` client with retries, token injection, and 401 refresh/hook handling.

## Publish checklist
- [ ] Write a dedicated `packages/fetch-kit/README.md` with retry/token/401 examples.
- [ ] Add `license` (`Apache-2.0`), `keywords`, `homepage`, and `description` in `tools/publish-prep.mjs`.
- [ ] Emit `dist/*.js` + `dist/*.d.ts` for Node/tsc compatibility alongside Bun.
- [ ] Set `publishConfig: { "registry": "https://registry.npmjs.org", "access": "public" }`.
- [ ] Verify `bun add` and `npm publish --dry-run`.
