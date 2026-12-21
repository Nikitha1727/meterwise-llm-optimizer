# Retrospective — working notes, not a finished personal reflection

AI assisted this first implementation. These notes describe observable work in this session. The applicant must review them, add their actual experience over the remaining days, and write their own final answers of 150–400 words for each question. Do not imply six days of work have already happened.

## 1. The hardest bug and how it was found

The most interesting calculation bug in this session was the interaction between caching and batch processing. The first implementation applied cache savings to synchronous requests and assumed eligible delayed traffic should always use the provider's batch discount. That looks reasonable because batch prices are lower than uncached list prices. It breaks for input-heavy requests with a large reusable prefix: cached synchronous input can already be cheaper than uncached batch input.

The attempted sequential calculation could therefore make the batch contribution negative. The fix was to compare two complete costs for the eligible fraction: cached synchronous processing versus uncached batch processing. The engine now takes the cheaper option, leaving other requests synchronous. A targeted test uses zero output tokens, a fully repeated input prefix and 100% batch eligibility; it asserts that turning batch on never raises that bill. The waterfall test also checks that every lever is nonnegative and that their sum matches total savings across the catalog. This is a meaningful local verification, but it does not prove real cache-hit rates or real output quality. Those still need user workload measurements.

## 2. A decision reversed during the build

The initial decision was to treat all batch-eligible traffic as traffic that should be batched. The reasoning was that an offline request has no interactive latency requirement, so the published batch discount seemed like an automatic improvement. Looking at the interaction with caching changed that decision: eligibility is permission to use a pricing option, not proof that the option is the cheapest.

The revised design keeps a single explicit sequence of model change, caching, then batch eligibility. At the batch step, it compares the remaining options rather than applying a percentage blindly. This also made it useful to keep committed capacity separate from the main optimized headline, because it depends on a fictional commercial assumption rather than a provider API configuration. Routing is likewise treated as an alternative mixed plan, not a new discount applied to every request after recommending a replacement model.

The trade-off is that the estimate is conservative. It does not stack cache and batch discounts even where a provider allows that combination. That is intentional for a first version with simple inputs, but the documentation must say so. The applicant should add their own decision changes after reviewing and deploying the application.

## 3. How the intake prompt evolved

Live prompt evaluation has not happened yet because the original Claude account needed paid credits. After the applicant requested a zero-cost project, intake was changed to Groq Free; the new key and live evaluation are still pending. There is one implemented prompt version, not a fabricated history of several evaluated versions. It instructs the model to return JSON, use current catalog identifiers, split separate jobs, convert daily counts using 30 days, and mark every inferred field. Zod checks numeric ranges, task and quality enums, line limits and unknown properties before the visitor sees editable fields.

A useful future evaluation input is: “We tag 5,000 tickets a day, use Claude, and most can wait until tomorrow.” This input is ambiguous about the exact model, token counts and delayed percentage. A valid result should infer and mark the model and token defaults, convert 5,000/day into 150,000/month, and expose any assumed batch share for review. It must not claim those assumptions were explicitly supplied.

The automated validation fixtures already reject unsupported models, PII fields and missing inference arrays, but they do not establish whether the LLM obeys the prompt. After obtaining a key, record the actual first response to this input, any failure, the exact prompt change, and the retest. Replace this section with that real evolution before submission rather than calling a proposed failure a measured one.

## 4. Use of AI coding tools

OpenAI Codex generated and edited the first implementation, investigated official pricing pages, wrote tests and drafted documentation. It helped with React forms, the deterministic engine, API routes, CSS and the project structure. The applicant should disclose this use and be able to explain the code. A generated first pass is not a substitute for understanding the recommendation policy or validating production behavior.

One concrete AI mistake caught during local checks was assuming batch processing must lower the bill after caching. The calculation was revised and a regression test added. Another mechanical mistake was replacing closing anchor tags too broadly while adopting Next.js Link, which produced a mismatched skip-link tag. The production compiler caught it and the tag was corrected. These are actual local development issues, not invented customer incidents.

The deployment and database report/share checks are now verified. The documentation still does not claim delivered transactional email, measured provider quality, customer interviews, or a week of real commit history. Those are evidence that code generation cannot supply. The applicant still needs to inspect the price data, run a live end-to-end check, record a demo and complete real conversations. Before an interview, walk through the engine and server limits aloud and verify that every claim in the final README and retrospective is one you personally understand and can defend.

## 5. Self-rating

These ratings must come from the applicant after doing and reviewing the work. An AI cannot honestly score the applicant's discipline or problem-solving from one request. Replace the pending values below with a number from 1 to 10 and one sentence grounded in an actual event for each dimension.

- **Discipline — pending/10:** Explain the actual start date, days worked and deadline, including that a new project started on December 19 cannot accumulate five distinct commit days before December 21.
- **Code quality — pending/10:** Refer to the code you reviewed, the tests you ran and any simplification you personally made, rather than citing generation volume.
- **Design sense — pending/10:** Explain what changed after testing the mobile form and whether the main cost and savings numbers were understandable to a real user.
- **Problem-solving — pending/10:** Describe one failure you reproduced and fixed, including how you verified the fix.
- **Product thinking — pending/10:** Refer to an actual customer conversation and the specific product decision it changed; do not substitute a fictional interview or a target metric for evidence.
