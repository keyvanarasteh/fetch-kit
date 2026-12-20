<p align="center">
  <img src="assets/cover.png" alt="@tgstack/fetch-kit" width="100%" />
</p>
<!-- COVER_IMAGE_PROMPT: Minimalist modern dark tech banner (16:9, 1600x900) for @tgstack/fetch-kit: sleek glowing emerald and cyan HTTP data streams curving smoothly around a retry loop and token lock icon on a deep obsidian #0B0F17 background, modern developer tool aesthetic -->

# @tgstack/fetch-kit

[![PR checks](https://github.com/keyvanarasteh/fetch-kit/actions/workflows/pr.yml/badge.svg)](https://github.com/keyvanarasteh/fetch-kit/actions/workflows/pr.yml)
[![Publish](https://github.com/keyvanarasteh/fetch-kit/actions/workflows/publish.yml/badge.svg)](https://github.com/keyvanarasteh/fetch-kit/actions/workflows/publish.yml)
[![npm](https://img.shields.io/npm/v/@tgstack/fetch-kit.svg)](https://www.npmjs.com/package/@tgstack/fetch-kit)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![GitHub](https://img.shields.io/github/stars/keyvanarasteh/fetch-kit?style=flat)](https://github.com/keyvanarasteh/fetch-kit)

Zero-dependency resilient API fetch client with exponential backoff retries, token injection, and 401 refresh hooks.

## Why

Standard fetch leaves retry jitter, transient 5xx/429 handling, bearer token injection, and single-flight 401 refresh logic to every app. @tgstack/fetch-kit wraps fetch cleanly with zero dependencies.

## Install

```bash
bun add @tgstack/fetch-kit
# or
npm install @tgstack/fetch-kit
```

## Abilities

| Module / Feature | Description |
| --- | --- |
| `Resilient Client` | Typed JSON/text request wrapper over standard fetch |
| `Retries & Backoff` | Configurable retry policy for 429/5xx and network errors |
| `Token Management` | Dynamic auth token injection and storage helpers |
| `401 Refresh Hook` | Intercepts 401 responses to refresh credentials cleanly |

## Development

```bash
bun install
bun run typecheck
bun run test
bun run build
```

## Publishing

```bash
npm login
npm publish --access public
```

Or trigger the **Publish Package** GitHub Actions workflow (`.github/workflows/publish.yml`) with npm Trusted Publishing (OIDC) or `NPM_TOKEN`.

## License

Apache-2.0 License. See [LICENSE](LICENSE).
