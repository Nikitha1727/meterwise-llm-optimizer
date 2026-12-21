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

The initial prompt requested JSON with current catalog identifiers, one workload per job and an array identifying inferred fields. It also specified monthly request counts, numeric bounds and conservative defaults. Validation tests established that malformed fields were rejected, but those tests could not tell whether the model understood the annotation instruction.

The first real evaluation became possible after switching from the paid Claude API to Groq Free at the applicant's request. On December 21, the input explicitly supplied Claude Opus 5.5, 40,000 monthly support chats, 3,000 input tokens, 500 output tokens, a 60% repeated prefix, 20% batch share and an acceptable quality requirement. The response passed the schema and returned the checked values correctly. However, it listed all eight fields as inferred. That would make the review screen less trustworthy because explicit facts looked like guesses.

The prompt was revised to say that only estimates, defaults, unsupported-model mappings and unit conversions belong in the inferred list. It includes a concrete contrast: a supplied monthly count is explicit, whereas a supplied daily count converted to monthly is inferred. A real retest using the same input returned an empty inferred list with the correct checked counts. PROMPTS.md and reports/intake-prompt-check.json preserve the observed change. This is evidence from one input; further real ambiguous workloads still need evaluation. The applicant should review these build notes and add their personal interpretation before submitting.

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
