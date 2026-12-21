# Architecture

```mermaid
flowchart TD
  Visitor[Visitor: manual form or plain English] --> Browser[Next.js React form + localStorage]
  Browser -->|optional description| Intake[Server intake route]
  Intake --> Guard[Postgres IP counter + rolling AI budget]
  Guard --> LLM[Groq GPT-OSS 20B: JSON output, 15 second timeout]
  LLM --> Validate[Zod schema validation]
  Validate --> Review[Editable fields + inferred markers]
  Browser --> Review
  Review --> Engine[Pure TypeScript cost engine + price catalog]
  Engine --> Results[Instant results in browser]
  Results -->|explicit save| Reports[Server recomputes report]
  Reports --> DB[(Postgres: public reports)]
  DB --> Public[Public report URL + dynamic PNG + OG metadata]
  Results -->|email after results + consent| Leads[Server lead route]
  Leads --> Private[(Postgres: private leads)]
  Leads --> Resend[Resend transactional report email]
```

## Stack and data flow

Next.js handles React UI and server routes in one project. TypeScript makes the model and workload types visible while Zod checks untrusted runtime input. Postgres provides real durable storage and atomic counters. Native fetch avoids extra LLM and email SDKs. Plain CSS, semantic labels, native controls, captions, focus outlines and a skip link keep the UI small and accessible.

The browser restores validated manual fields from localStorage. Plain-English intake is optional: submit a bounded description, reserve budget, request JSON, validate every field, and return inferred markers. Nothing is calculated until the visitor reviews the fields and presses Calculate. Errors, timeouts, truncation, missing keys and budget exhaustion all return to the manual form. Review annotations are not preserved after reload; workload values are. Costs are local and instant. On save, the server revalidates and recomputes the complete report rather than trusting client savings. A random UUID identifies a public JSON snapshot. Lead details live in a different table and are never part of the public report or PNG.

## Calculation order

Current cost is requests × (input tokens × input price + output tokens × output price) / 1,000,000. Eligible replacement models meet the documented task tier. We choose the lowest list-cost eligible model when it is cheaper than the current model. We then apply caching on that model, including paid writes, then give the eligible delayed fraction the cheaper of uncached batch and cached synchronous pricing. We do not assume caching and batch discounts stack, even where a provider permits it. A separate 70% current / 30% small-model routing plan is evaluated with the same adjustments and used only if cheaper. It replaces the full-switch plan. The routing split is a scenario for easy requests, not an observed fact. Frontier, code and agentic workloads do not use mixed routing. Commitment reduces the final residual cost by an illustrative 20%, displayed separately.

## Cost, abuse and latency bounds

The body reader stops at 20,000 bytes before parsing. Descriptions are at most 3,000 characters. Lead field lengths, array lengths and all numeric ranges are checked. Postgres increments a hashed per-IP hourly bucket atomically: intake 10, lead 5, report creation 20. Vercel supplies the trusted production IP; arbitrary forwarded headers are ignored. Reports have their own rate limit so anonymous users cannot create unlimited rows. An empty honeypot and explicit consent protect the lead form. These are basic protections; distributed bots can still exhaust the shared allowance.

Before each LLM request a transaction takes a PostgreSQL advisory lock, counts reservations in the last 24 hours and allows at most 200. We conservatively reserve $0.02 each, a $4 ceiling below the $5 requirement. Failed and timed-out calls are not refunded; automatic retries are disabled. The deployment must use a Groq Free account with no payment method, so accepted calls cost $0 and provider limits block further requests. The model is fixed at `openai/gpt-oss-20b`; its published paid rates are $0.17 input/$0.36 output per million, output is capped at 3,000 tokens, and prompt + description is bounded to 30,000 UTF-8 bytes. Even a deliberately conservative one-token-per-byte input estimate costs below $0.007 per call even at those paid rates. The $0.02 allowance conservatively overestimates even those paid rates and leaves headroom for calls crossing a time boundary. Do not upgrade the account or share its key with other software. Free rate limits may be reached before the app cap. Sources: [model rates](https://console.groq.com/docs/models), [Free plan limits](https://console.groq.com/docs/rate-limits), [billing](https://console.groq.com/docs/billing-faqs). If budget, database or configuration fails, the endpoint fails closed. The form and calculator remain available.

The LLM timeout is 15 seconds; email is 10 seconds; database connection timeout is 10 seconds. Resend's idempotency key prevents duplicate email on retries within its idempotency window. Saved failed email attempts can be retried. Production secrets stay in environment variables. Production metadata uses APP_URL rather than the request Host header.

## At 10,000 reports/day

Keep math local and cache immutable public report responses at the CDN. Add Postgres pooling, report retention and scheduled cleanup for expired rate counters/reservations. Move email to a durable queue with delivery webhooks. Separate AI allowance from report throughput: most visitors should use the manual calculator; revise budget only after measuring value. Add latency and failure metrics, an operational alert on cap exhaustion, backup/restore checks, and an owner workflow for lead deletion. Only add a distributed limiter or bot challenge if the current database limiter becomes a bottleneck. Version both the price catalog and engine when changing assumptions; existing reports remain snapshots.
