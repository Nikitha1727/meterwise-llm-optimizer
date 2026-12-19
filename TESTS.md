# Tests

Run `npm ci`, then `npm test`. Vitest runs 18 tests. Lint: `npm run lint`. Type-check: `npm run typecheck`. Production build: `npm run build`.

| File | Automated test | Covers |
| --- | --- | --- |
| tests/engine.test.ts | Published per-million prices | Independent $24 arithmetic fixture |
| tests/engine.test.ts | Single request | No invented cache hits before the first write |
| tests/engine.test.ts | Cache writes and hits | 90% reads plus 10% paid writes |
| tests/engine.test.ts | Minimum cache length | Short prefixes receive no savings |
| tests/engine.test.ts | Batch eligibility | Only 40% eligible requests discounted |
| tests/engine.test.ts | No double-counting | All catalog models; waterfall equals total and nonnegative levers |
| tests/engine.test.ts | Frontier routing | No basic-model routing; frontier options only |
| tests/engine.test.ts | Already efficient | No invented savings on a cheap setup |
| tests/engine.test.ts | Batch versus cache | Keep synchronous caching when it wins |
| tests/engine.test.ts | Multiple workloads | Totals and annualization |
| tests/engine.test.ts | Invalid inputs | Unknown models, negative counts, infinity |
| tests/engine.test.ts | Unsupported batch | No fabricated DeepSeek batch discount |
| tests/schema.test.ts | Valid LLM output | Schema accepts expected JSON and inferred fields |
| tests/schema.test.ts | Invalid LLM fields | Reject unknown models, extra PII fields, missing annotations |
| tests/schema.test.ts | Invalid LLM ranges | Percent bounds and ten-line limit |
| tests/schema.test.ts | Lead validation | Email, consent and honeypot |
| tests/server.test.ts | Body limit | Reject oversized streams before parsing |
| tests/server.test.ts | Malformed JSON | Clear rejection |

## Browser checks

Run `npm run test:browser` while the production server is running. `scripts/browser-check.mjs` uses an isolated Chrome profile, tests desktop/mobile calculation, reload persistence, add/remove, a mocked disabled-intake response, no horizontal overflow, and axe accessibility. It never spends API credits. The disabled-intake endpoint was also checked locally with no API key.

Local desktop/mobile screenshots are in `public/screenshots/`. Automated browser checks cover calculation, adding/removing lines, reload persistence, AI-off fallback, storage-off fallback and accessibility. These checks do not substitute for testing real provider accounts.

## Observed local results — 2026-12-19

- `npm ci`: clean install; audit reported zero vulnerabilities.
- `npm run check`: lint, type-check, 18 tests and production build passed.
- `npm run test:browser`: all assertions passed; no axe violations on desktop or mobile results.
- Lighthouse against the final local production homepage: Performance **100**, Accessibility **100**, Best Practices **96**, mobile defaults. An earlier run scored 69/96/96 while dependencies and previews were being repaired; the final run used the rebuilt production server and corrected text contrast. These are **local**, not deployed scores.

## Observed deployed results — 2026-12-19

- Public homepage: https://meterwise-llm-optimizer.vercel.app returned HTTP 200.
- Vercel reported the production deployment successful for commit `0fc706e`.
- `TEST_URL=https://meterwise-llm-optimizer.vercel.app npm run test:browser`: passed desktop/mobile calculations, persistence, add/remove, mocked fallback, no horizontal overflow and axe checks. No live AI calls or emails were sent.

- Deployed mobile Lighthouse: **Performance 100, Accessibility 100, Best Practices 96** on 2026-12-19 at https://meterwise-llm-optimizer.vercel.app/. All assignment thresholds met. [Saved audit](reports/lighthouse-mobile.json).

## Required live checks — pending service credentials

- Real Anthropic extraction, review and inferred values; timeout and invalid response fallback.
- Postgres durable report save, separate private lead row, Resend receipt, and safe retry.
- Parallel intake attempts against Postgres: 200 allowed reservations/24h, no 201st call; IP limits persist across instances.
- Public report and PNG reachable anonymously; HTML contains OG and Twitter card tags; no lead data appears.
- Confirm GitHub latest commit has green CI after the final submission changes.

No live service or deployed Lighthouse success is claimed without observing it.
