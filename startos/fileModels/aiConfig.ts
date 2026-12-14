import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  LLM_PROVIDER: z.string().catch('openai'),
  LLM_MODEL: z.string().catch(''),
  OPENAI_API_KEY: z.string().catch(''),
  ANTHROPIC_API_KEY: z.string().catch(''),
  GEMINI_API_KEY: z.string().catch(''),
  OPENROUTER_API_KEY: z.string().catch(''),
  NOD_TRUST_MODEL: z.string().catch('selected'),
})

export const aiConfig = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'ai-config.json' },
  shape,
)