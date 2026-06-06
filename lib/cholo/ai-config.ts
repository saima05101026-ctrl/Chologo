import { createOpenRouter } from '@openrouter/ai-sdk-provider'

/** Valid OpenRouter slug — override via OPENROUTER_MODEL in .env.local */
export const OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL ?? 'google/gemini-2.5-flash'

/** Keeps free-tier OpenRouter accounts within credit limits (default SDK max is 65535). */
export const OPENROUTER_MAX_OUTPUT_TOKENS = Number(
  process.env.OPENROUTER_MAX_OUTPUT_TOKENS ?? 2048
)

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
})

export function openRouterModel(options?: { maxTokens?: number }) {
  return openrouter(OPENROUTER_MODEL, {
    maxTokens: options?.maxTokens ?? OPENROUTER_MAX_OUTPUT_TOKENS,
  })
}
