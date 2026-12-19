export const CHECKED = "2026-12-19";
export const tasks = [
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
] as const;
export const qualities = [
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
] as const;
export type Tier = 1 | 2 | 3;
export type Model = {
  id: string;
  provider: string;
  name: string;
  input: number;
  output: number;
  cache: number | null;
  write: number;
  minCache: number;
  batch: number;
  tiers: readonly Tier[];
  source: string;
};
const sources = {
  OpenAI: "https://developers.openai.com/api/docs/pricing",
  Anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  Google: "https://aistudio.google.com/docs/pricing",
  Mistral: "https://docs.mistral.ai/inference/pricing",
  DeepSeek: "https://api-docs.deepseek.com/quick_start/pricing/",
  Together: "https://www.together.ai/pricing",
};
// Task order matches `tasks`. Tiers are documented judgments, not quality guarantees.
const frontier = [3, 3, 3, 3, 3, 3] as const;
const medium = [2, 3, 2, 2, 2, 2] as const;
const small = [1, 2, 1, 1, 1, 1] as const;
function model(
  id: string,
  provider: keyof typeof sources,
  name: string,
  input: number,
  output: number,
  cache: number | null,
  tiers: readonly Tier[],
  batch = 0.5,
  minCache = 1024,
  write = input,
): Model {
  return {
    id,
    provider,
    name,
    input,
    output,
    cache,
    write,
    minCache,
    batch,
    tiers,
    source: sources[provider],
  };
}
export const models: Model[] = [
  model(
    "gpt-6.3-astra",
    "OpenAI",
    "GPT-6.3 Astra",
    8,
    40,
    0.4,
    frontier,
    0.5,
    1024,
    10,
  ),
  model(
    "gpt-6.2-sol",
    "OpenAI",
    "GPT-6.2 Sol",
    2,
    10,
    0.1,
    medium,
    0.5,
    1024,
    2.5,
  ),
  model(
    "gpt-6-luna",
    "OpenAI",
    "GPT-6 Luna",
    0.1,
    0.5,
    0.01,
    small,
    0.5,
    1024,
    0.125,
  ),
  model(
    "claude-fable-5-2",
    "Anthropic",
    "Claude Fable 5.2",
    8,
    40,
    0.2,
    frontier,
    0.5,
    512,
    10,
  ),
  model(
    "claude-opus-5-5",
    "Anthropic",
    "Claude Opus 5.5",
    4,
    20,
    0.2,
    frontier,
    0.5,
    512,
    5,
  ),
  model(
    "claude-sonnet-5-5",
    "Anthropic",
    "Claude Sonnet 5.5",
    2,
    10,
    0.1,
    medium,
    0.5,
    512,
    2.5,
  ),
  model(
    "claude-haiku-5-5",
    "Anthropic",
    "Claude Haiku 5.5",
    0.1,
    0.5,
    0.01,
    small,
    0.5,
    512,
    0.125,
  ),
  model(
    "gemini-4-carbon",
    "Google",
    "Gemini Carbon",
    4,
    20,
    0.2,
    frontier,
    0.5,
    4096,
  ),
  model(
    "gemini-helium",
    "Google",
    "Gemini Helium",
    1.5,
    7.5,
    0.075,
    medium,
    0.5,
    4096,
  ),
  model(
    "gemini-3.8-flash",
    "Google",
    "Gemini 3.8 Flash",
    0.75,
    3.75,
    0.075,
    medium,
  ),
  model(
    "gemini-3.5-flash-lite",
    "Google",
    "Gemini 3.5 Flash-Lite",
    0.3,
    2.5,
    0.03,
    small,
  ),
  model(
    "mistral-large-4",
    "Mistral",
    "Mistral Large 4",
    0.7,
    2.1,
    0.07,
    medium,
    0.5,
    64,
  ),
  model(
    "mistral-small-4",
    "Mistral",
    "Mistral Small 4",
    0.15,
    0.6,
    null,
    small,
  ),
  model("ministral-3b", "Mistral", "Ministral 3 (3B)", 0.1, 0.1, null, small),
  model(
    "deepseek-v4-pro",
    "DeepSeek",
    "DeepSeek V4 Pro",
    1.32,
    3.96,
    0.044,
    medium,
    1,
    64,
  ),
  model(
    "deepseek-flash",
    "DeepSeek",
    "DeepSeek V4.1 Flash",
    0.3,
    1.2,
    0.006,
    medium,
    1,
    64,
  ),
  model("kimi-k3.1-pro", "Together", "Kimi K3.1 Pro", 2, 10, 0.2, medium, 1),
  model(
    "muse-glimmer-30b",
    "Together",
    "Muse Glimmer 30B",
    0.35,
    1.5,
    0.04,
    small,
    1,
  ),
  model("qwen3.5-9b", "Together", "Qwen3.5 9B", 0.17, 0.25, null, small, 1),
];
export function getModel(id: string): Model {
  const found = models.find((m) => m.id === id);
  if (!found) throw new Error("Unknown model");
  return found;
}
export const providers = [...new Set(models.map((m) => m.provider))];
