# Tests

Run `npm ci`, then `npm test`. Vitest runs 24 tests. Lint: `npm run lint`. Type-check: `npm run typecheck`. Production build: `npm run build`.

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
| tests/intake.test.ts | Free provider response | Fixed Groq model, validated fields and inferred markers |
| tests/intake.test.ts | Missing key | Manual fallback without a provider request |
| tests/intake.test.ts | Free quota exhaustion | Clear message and no automatic retry |
| tests/intake.test.ts | Malformed JSON | Manual fallback for invalid provider data |
| tests/intake.test.ts | Truncation | Reject incomplete responses |
| tests/intake.test.ts | Daily cap | No provider call when the persistent cap rejects intake |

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

## Observed database checks — 2026-12-20

- Applied the schema to the supplied Supabase project. All four tables have RLS enabled and no public access policies.
- A production build connected over TLS, saved one non-sensitive example report, and returned HTTP 200 for its public page and PNG. The PNG is 1200×630; HTML includes OG image and Twitter card metadata. An unknown report returned HTTP 404.
- A separate database connection confirmed the saved report persisted, with one hashed rate-limit bucket and no leads or AI reservations created.
- The user-supplied shared transaction pooler connected successfully. DATABASE_URL, RATE_LIMIT_SECRET and APP_URL are saved as production Vercel secrets; redeployment and live backend checks are pending. These backend checks used a local production server with the real cloud database.
- A clean temporary checkout passed lint, type-check, all 18 tests and production build after configuring TLS and a one-connection pool.

## Observed deployed database results — 2026-12-21 (IST)

- Vercel successfully deployed commit `54c9654` using production DATABASE_URL, RATE_LIMIT_SECRET and APP_URL. No private environment file was committed.
- The live report endpoint saved a sample workload (HTTP 200). Its anonymous public page and PNG also returned HTTP 200; OG/Twitter metadata and the 1200×630 image dimensions passed. A missing report returned HTTP 404.
- [Saved verification](reports/database-report-check.json) records the live URL and sample report ID. No AI credits were spent and no email was sent.

## Free intake migration — 2026-12-21

- Replaced the paid Claude connection with Groq Free (`openai/gpt-oss-20b`) using native fetch; no new runtime dependency.
- Clean verification passed lint, type-check, all 24 tests and production build. The six new intake route tests use fake responses and never call an external API or database. Live Groq testing awaits a free account key.

## Real free service checks — 2026-12-21

- A local production build called the real Groq Free API, validated the extracted fields, saved the resulting report and sent one explicitly approved test report through Resend. The provider accepted it; inbox delivery was not asserted. [Evidence](reports/free-services-check.json).
- The first response overmarked inferred fields. After the prompt correction, the same real input returned correct checked fields and an empty inferred list. [Retest](reports/intake-prompt-check.json).
- Resend's default sender reaches only the account owner. A verified domain is still needed to email arbitrary visitors. These results do not claim that general public email delivery works.
- Production service keys are now saved in Vercel. The subsequent deployed checks are recorded below.

## Final deployed checks — 2026-12-22 (IST)

- Groq Free extraction and report creation on the live URL returned HTTP 200 with correct checked values and `inferred: []`. [Live intake evidence](reports/live-intake-check.json).
- The resulting anonymous report page and PNG returned HTTP 200. The image is 1200×630, OG/Twitter metadata is present, and the approved test recipient address is absent from the public HTML. [Final verification](reports/final-live-check.json).
- A database read confirmed the original approved test email was marked sent. Repeating that exact lead request on the live endpoint returned the already-emailed message, without sending another email.
- A scan of tracked files and the built browser assets found zero matches for the configured private values. `.env.local` remains ignored by Git.
- The current UI explicitly explains the free-demo email limitation. Arbitrary-recipient delivery is not claimed.

## Remaining manual checks and submission work

- Personally confirm the approved test message arrived; provider acceptance alone does not prove inbox delivery.
- General public email requires a verified sender domain. No domain was purchased.
- A real 200-request concurrency stress run against the daily reservation cap has not been performed; isolated tests verify that cap rejection prevents the provider request.
- Record the demo and complete the real interviews, hours, self-ratings and personal review of RETRO.md.

No live service or deployed Lighthouse success is claimed without observing it.
