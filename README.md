# Meterwise

Meterwise is a free LLM cost checkup for engineers and founders paying for API usage. Enter several workloads, review AI-extracted estimates if you use intake, and compare deterministic model, caching, batch and routing savings before sharing or emailing a report.

**Repository:** https://github.com/Nikitha1727/meterwise-llm-optimizer

**Live deployment:** [meterwise-llm-optimizer.vercel.app](https://meterwise-llm-optimizer.vercel.app)

**Setup status:** The manual calculator is deployed. The [Supabase project](https://supabase.com/dashboard/project/iunaxuxnabbmobmmurqu) has all four tables with row-level security enabled. A local production build saved a real sample report and returned its public page, share metadata and 1200×630 PNG on 2026-12-20. The transaction pooler connection also passed. The production Vercel app is connected through the transaction pooler: report saving, public pages, share metadata and PNG generation passed on 2026-12-21 (IST). A local production build has also completed real Groq Free intake, report saving and an approved Resend email test. The keys are saved privately; adding them to the Vercel deployment is the remaining connection step. No paid plans or credit purchases are required for the manual calculator, storage or sharing.
**Demo video:** Pending — record a 2–3 minute walkthrough and add the link before submission.

![Desktop workload form](public/screenshots/desktop.png)
![Cost report](public/screenshots/results.png)
![Mobile form](public/screenshots/mobile.png)

## Quick start

Use Node.js 24 or later.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The manual calculator works without credentials. The default workload is an editable example, not customer data. Code is formatted with Prettier and organized into small UI, calculation, validation and server files.

### Connect the required services

1. Create a Neon or Supabase Postgres database. Run [db/schema.sql](db/schema.sql) in its SQL editor. Use a server connection string with TLS, including `sslmode=require` where required.
2. Set `DATABASE_URL` in `.env.local`. This is the private database connection string, **not** a public Supabase anonymous key. Use a server role with table access; public REST access has no RLS policies. For Vercel, use the shared transaction pooler on port 6543. The client requires TLS, disables prepared statements and opens at most one connection per server instance.
After saving `DATABASE_URL`, you can apply and verify the schema from the terminal instead of SQL Editor:

```sh
npm run db:setup -- iunaxuxnabbmobmmurqu
```

This command checks the project reference, creates the four required tables in one transaction, verifies row-level security, and never prints your connection string.

3. Set `GROQ_API_KEY` for AI intake. Use a dedicated key from a Groq Free account without adding a payment method. The model is fixed in the server route; no user may choose it.
4. Set `RESEND_API_KEY` and `EMAIL_FROM` using a domain you verified with Resend. For the ₹0 demo, `Meterwise <onboarding@resend.dev>` can send only to the Resend account owner. This test sender cannot email arbitrary visitors.
5. Set `APP_URL` to the actual origin and `RATE_LIMIT_SECRET` to a long random secret. It hashes IP addresses; do not commit it.
6. Optionally set `NEXT_PUBLIC_BOOKING_URL` to a real booking page. Without it, the lead form records call interest. This is the only public environment variable.

AI and email secrets never enter the client. Missing configuration produces a clear error and leaves the manual calculator usable. AI descriptions are sent to Groq but are not stored by this app. Reports become public only after the visitor creates a link or requests an email. Never enter secrets in workload descriptions.

### Beginner account setup

- **Supabase:** Open [the dashboard](https://supabase.com/dashboard), create a project and choose a database password privately. Run `db/schema.sql` in SQL Editor. Use Connect to copy a pooled Postgres connection string; replace its password placeholder locally. [Connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres).
- **Groq Free:** Open [Groq Console](https://console.groq.com/keys), sign in and create a dedicated API key. Set `GROQ_API_KEY` privately. Keep the account on the Free plan without a payment method. The intake uses GPT-OSS 20B; provider quota exhaustion falls back to the manual form. [Free limits](https://console.groq.com/docs/rate-limits), [billing rules](https://console.groq.com/docs/billing-faqs).
- **Resend:** Open [Resend](https://resend.com), create an API key, add a domain you own, and follow its DNS verification steps. Set `EMAIL_FROM` to an address at that verified domain. A public launch needs a verified sending domain; the default testing sender is restricted. [Domain guide](https://resend.com/docs/dashboard/domains/introduction).
- **Vercel:** This repository is already connected to the [Meterwise Vercel project](https://vercel.com/nikithas-projects-1d5cc8ec/meterwise-llm-optimizer). Add private environment variables in that existing project, set `APP_URL` to the live origin and redeploy. Future pushes to `main` deploy automatically. [Git deployment guide](https://vercel.com/docs/git).

A private `.env.local` has been prepared locally with a random rate-limit secret; it is ignored by Git. Copy its variable values into Vercel privately. Do not upload that file or paste secrets in chat.

### Deploy on Vercel

Create a public GitHub repository named **meterwise-llm-optimizer**, push this directory, import it into Vercel, and choose the Next.js preset. Add the environment variables above, set `APP_URL` to the deployment origin, then redeploy. The production IP rate limiter uses Vercel's overwritten `x-vercel-forwarded-for` header. On other hosts, replace this with the platform's trusted client-IP header; otherwise all visitors share a conservative bucket.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

CI runs lint, type-check, tests and build on pushes to `main` and pull requests. A GitHub green check can only be confirmed after pushing.

## Decisions

1. **Next.js + TypeScript:** One codebase handles the page, server-only API routes, public report metadata and dynamic preview images. Plain CSS keeps styling approachable; no dashboard template or UI framework.
2. **One static price catalog:** Easier to inspect and reproduce than a live scraper. Recheck it during the submission week, particularly the Gemini promotion ending 2026-12-31. Sources and caveats are in [PRICING_SOURCES.md](PRICING_SOURCES.md).
3. **AI only for intake:** Zod rejects malformed or unsupported output. Visitors review inferred values before calculating; math and recommendations do not use AI.
4. **Conservative lever composition:** Replacement and mixed routing are alternative plans. Cached and batched traffic are disjoint; eligible traffic uses the cheaper plan. Commitment is a separate 20% scenario.
5. **Postgres without an ORM:** Four small tables and parameterized queries are enough. Persistent atomic limits work across serverless instances; a missing database disables paid intake rather than bypassing its budget.

## Before submitting

- Connect Groq Free and Resend; verify a real intake → review → report → email → public URL flow. Postgres report saving is verified on the live site.
- Add the demo video above. Public report pages, share metadata and generated PNGs have been verified on the live deployment.
- The deployed mobile Lighthouse check passed at **100 / 100 / 96** (performance / accessibility / best practices); see the saved report in TESTS.md. Recheck after significant changes.
- Complete BUILD_LOG.md daily, commit on at least five real days within your six-day window, and finish your personal RETRO.md answers.
- Conduct three real customer conversations and replace the templates. These cannot be generated honestly.

## Reading the code

- `lib/models.ts`: prices, cache limits, task tiers and official sources.
- `lib/schema.ts`: shared validation and manual example.
- `lib/engine.ts`: pure deterministic calculations; start here to understand the math.
- `lib/prompt.ts`: full AI prompt and JSON schema.
- `lib/server.ts`: bounded bodies, persistent rate limiting and AI reservations.
- `components/Optimizer.tsx`: editable workload form with local persistence.
- `components/Results.tsx`: totals, lever bars, comparisons and lead form.
- `app/api/`: intake, report storage, and transactional email endpoints.
- `app/report/[id]/`: public report, metadata and generated OG image.

Known limitations: task tiers are documented judgments, not measured equivalence on your workload. Tokens are held constant across models. Tools, taxes, explicit cache storage, changes in output length and regional premiums are excluded. Input limits deliberately avoid long-context price tiers. No bonus features are implemented.
