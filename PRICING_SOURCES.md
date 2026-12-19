# Pricing sources

Checked 2026-12-19. Prices are USD per million tokens: standard global on-demand rates. This static snapshot is not a live quote. The engine assumes 90% cache hits and 10% paid writes, subject to a minimum repeated prefix.

## OpenAI

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-19. Cache read $0.4, write $10; prefix floor 1024 tokens; batch multiplier 0.5.
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-19. Cache read $0.1, write $2.5; prefix floor 1024 tokens; batch multiplier 0.5.
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — [official pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-19. Cache read $0.01, write $0.125; prefix floor 1024 tokens; batch multiplier 0.5.

## Anthropic

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-19. Cache read $0.2, write $10; prefix floor 512 tokens; batch multiplier 0.5.
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-19. Cache read $0.2, write $5; prefix floor 512 tokens; batch multiplier 0.5.
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-19. Cache read $0.1, write $2.5; prefix floor 512 tokens; batch multiplier 0.5.
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — [official pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-19. Cache read $0.01, write $0.125; prefix floor 512 tokens; batch multiplier 0.5.

## Google

- Gemini Carbon: input $4 / output $20 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-19. Cache read $0.2, write $4; prefix floor 4096 tokens; batch multiplier 0.5.
- Gemini Helium: input $1.5 / output $7.5 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-19. Cache read $0.075, write $1.5; prefix floor 4096 tokens; batch multiplier 0.5.
- Gemini 3.8 Flash: input $0.75 / output $3.75 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-19. Cache read $0.075, write $0.75; prefix floor 1024 tokens; batch multiplier 0.5.
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — [official pricing](https://aistudio.google.com/docs/pricing) — checked 2026-12-19. Cache read $0.03, write $0.3; prefix floor 1024 tokens; batch multiplier 0.5.

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-19. Cache read $0.07, write $0.7; prefix floor 64 tokens; batch multiplier 0.5.
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-19. Cache read not modeled, write $0.15; prefix floor 1024 tokens; batch multiplier 0.5.
- Ministral 3 (3B): input $0.1 / output $0.1 per 1M tokens — [official pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-19. Cache read not modeled, write $0.1; prefix floor 1024 tokens; batch multiplier 0.5.

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — [official pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-19. Cache read $0.044, write $1.32; prefix floor 64 tokens; batch multiplier 1.
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — [official pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-19. Cache read $0.006, write $0.3; prefix floor 64 tokens; batch multiplier 1.

## Together

- Kimi K3.1 Pro: input $2 / output $10 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-19. Cache read $0.2, write $2; prefix floor 1024 tokens; batch multiplier 1.
- Muse Glimmer 30B: input $0.35 / output $1.5 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-19. Cache read $0.04, write $0.35; prefix floor 1024 tokens; batch multiplier 1.
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — [official pricing](https://www.together.ai/pricing) — checked 2026-12-19. Cache read not modeled, write $0.17; prefix floor 1024 tokens; batch multiplier 1.

## Scope and exceptions

- OpenAI: use published 30-minute cache writes and a 1,024-token floor. [Cache documentation](https://developers.openai.com/api/docs/guides/prompt-caching).
- Anthropic: use 5-minute writes and a 512-token floor for selected models. [Cache documentation](https://platform.claude.com/docs/en/build-with-claude/prompt-caching). Batch costs 50% of standard. Input bounds avoid Haiku long-context prices.
- Google: implicit caching only; explicit cache storage is excluded. Gemini 4 uses a 4,096-token floor. For Flash models the 1,024-token floor is a conservative scenario assumption. Gemini 3.8 Flash rates expire on 2026-12-31. Gemini 4 caching terms change on 2027-01-12. [Model and inference guide](https://aistudio.google.com/docs/choosing-a-model).
- Mistral: [cache documentation](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) specifies 64-token blocks. Unsupported cache entries receive zero savings. [Batch documentation](https://docs.mistral.ai/inference/batch-processing) supports the 50% discount.
- DeepSeek: conservative peak prices; no additional batch discount is verified. Only Pro and Flash are distinct current models on its official API page. Three current sizes cannot honestly be provided; retired aliases are not separate models.
- Together: no batch discount modeled without verified per-model eligibility. Cache floors are conservative assumptions. Kimi K3.1 Pro is the hosted flagship option, Muse Glimmer the intermediate size, Qwen3.5 9B the small option. Open-weight hosting satisfies the sixth-provider requirement.
- Meterline: the separate 20% commitment scenario comes from the assignment, not a published commercial offer.
- Tokens are held constant across providers. Tools, taxes, regional premiums, explicit storage and output-length/tokenizer changes are excluded. Input is capped at 32,000 and output at 16,000 per request to stay within the modeled price tiers.
