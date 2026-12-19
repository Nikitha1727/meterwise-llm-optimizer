# Task quality tiers

Checked 2026-12-19. These tiers are conservative product judgments supported by public provider descriptions, not claims that a model has passed a customer's acceptance tests. Provider benchmarks use different prompts and settings; we do not treat them as directly comparable scores. Model capacity labels are not quality labels: a provider's flagship can still be assigned Balanced here.

- **1 / Basic:** bounded, easy work; unsuitable as the default recommendation for complex code or agents.
- **2 / Balanced:** ordinary production tasks with verification and task-specific evaluation.
- **3 / Frontier:** difficult reasoning and tasks where the user refuses a quality downgrade. For classification, strong balanced models also receive tier 3 because that bounded task needs less reasoning; the evidence supports a judgment, not guaranteed equivalence.

The engine uses task-specific columns below. “Must stay frontier” requires tier 3; “good enough is fine” requires tier 2; “cheapest that works” requires tier 1. Code generation and multi-step agents always have a tier-2 floor. The current model may be retained if all eligible replacements cost more, even when it falls below the requested tier. In that case we claim no qualifying cheaper replacement rather than forcing an expensive migration.

| Model | Chat | Classification / extraction | Summarisation | Code | RAG/Q&A | Agents | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GPT-6.3 Astra | 3 | 3 | 3 | 3 | 3 | 3 | [OpenAI model selection](https://developers.openai.com/api/docs/models) positions Astra for complex reasoning and coding. |
| GPT-6.2 Sol | 2 | 3 | 2 | 2 | 2 | 2 | [OpenAI model selection](https://developers.openai.com/api/docs/models) describes a cost/intelligence balance for everyday coding and agents; bounded extraction gets a higher task tier by judgment. |
| GPT-6 Luna | 1 | 2 | 1 | 1 | 1 | 1 | [OpenAI model selection](https://developers.openai.com/api/docs/models) positions Luna for high-volume cost-sensitive workloads; restrict complex tasks conservatively. |
| Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 | [Anthropic model guide](https://platform.claude.com/docs/en/about-claude/models/overview) identifies demanding reasoning and long-horizon work. |
| Claude Opus 5.5 | 3 | 3 | 3 | 3 | 3 | 3 | [Anthropic model guide](https://platform.claude.com/docs/en/about-claude/models/overview) positions Opus for long-running coding and knowledge work. |
| Claude Sonnet 5.5 | 2 | 3 | 2 | 2 | 2 | 2 | [Sonnet documentation](https://platform.claude.com/docs/en/models/sonnet-5-5/overview) supports speed/intelligence balance; extraction elevation is judgment. |
| Claude Haiku 5.5 | 1 | 2 | 1 | 1 | 1 | 1 | [Haiku documentation](https://platform.claude.com/docs/en/models/haiku-5-5/overview) explicitly targets classification, extraction and routing. |
| Gemini Carbon | 3 | 3 | 3 | 3 | 3 | 3 | [Google selection guide](https://aistudio.google.com/docs/choosing-a-model) positions Carbon for deep verification and extended asynchronous reasoning. |
| Gemini Helium | 2 | 3 | 2 | 2 | 2 | 2 | [Google selection guide](https://aistudio.google.com/docs/choosing-a-model) supports high-volume knowledge work and worker agents; conservatively below Carbon. |
| Gemini 3.8 Flash | 2 | 3 | 2 | 2 | 2 | 2 | [Published model description](https://aistudio.google.com/docs/pricing#gemini-3.8-flash) supports enterprise and agent workflows. Earlier generation; use current rates and review migration guidance. |
| Gemini 3.5 Flash-Lite | 1 | 2 | 1 | 1 | 1 | 1 | [Google selection guide](https://aistudio.google.com/docs/choosing-a-model) supports high-volume structured extraction; basic tier elsewhere is deliberately conservative. |
| Mistral Large 4 | 2 | 3 | 2 | 2 | 2 | 2 | [Model documentation](https://docs.mistral.ai/models/mistral-large-4-0) supports broad reasoning and tool use; cross-provider frontier equivalence is not established here. |
| Mistral Small 4 | 1 | 2 | 1 | 1 | 1 | 1 | [Model documentation](https://docs.mistral.ai/models/mistral-small-4-0) supports efficient general use; conservative for difficult tasks. |
| Ministral 3 (3B) | 1 | 2 | 1 | 1 | 1 | 1 | [Model documentation](https://docs.mistral.ai/models/ministral-3-3b-25-12) supports small-model use; classification tier requires user evaluation. |
| DeepSeek V4 Pro | 2 | 3 | 2 | 2 | 2 | 2 | [Provider API capability table](https://api-docs.deepseek.com/quick_start/pricing/) documents reasoning, JSON and tool support; broad tier-2 placement is judgment, not benchmark superiority. |
| DeepSeek V4.1 Flash | 2 | 3 | 2 | 2 | 2 | 2 | [Provider capability table](https://api-docs.deepseek.com/quick_start/pricing/) documents the current model and tool/JSON support; keep difficult reasoning below tier 3 without stronger comparative evidence. |
| Kimi K3.1 Pro on Together | 2 | 3 | 2 | 2 | 2 | 2 | [Together model card and benchmarks](https://www.together.ai/models/kimi-k3-1-pro) describe long-horizon coding and document research. Provider-reported benchmarks support capability, not identical quality on all tasks. |
| Muse Glimmer 30B on Together | 1 | 2 | 1 | 1 | 1 | 1 | [Together model documentation](https://www.together.ai/models/muse-glimmer) describes tool use and agentic training; Basic placements are conservative judgments for this small dense model. Validate before use. |
| Qwen3.5 9B on Together | 1 | 2 | 1 | 1 | 1 | 1 | [Together model card](https://www.together.ai/models/qwen3-5-9b) includes function-calling evaluations; conservatively limit recommendations to bounded work. |

## Judgment and validation limits

Generic provider descriptions do not prove a task acceptance rate. Tier assignments for summarisation, chat and RAG are especially dependent on context length, hallucination tolerance and output style. All non-frontier classification elevations and small-model placements are hypotheses to validate on labeled examples. The comparison table exposes tier, price and trade-off so the user can choose an option with more headroom.

Routing assumes 30% of chat, extraction, summarisation or RAG requests can be recognized as easy, with the remaining 70% on the original model. There is no extra routing classifier cost in this scenario; it assumes existing deterministic rules or labels. If an extra model call is needed to route, include its workload separately. We do not apply this hypothetical split to frontier, code or multi-step agent requirements. This app recommends pricing scenarios; it does not itself serve or route model requests.
