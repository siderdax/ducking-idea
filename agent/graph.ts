import { createDeepAgent } from 'deepagents'
import { ChatOpenAI } from '@langchain/openai'
import { SYSTEM_PROMPT } from './prompt'
import { tools, webPageMiddleware } from './tools'

const model = new ChatOpenAI({
  model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
  apiKey: process.env.OPENAI_API_KEY || 'not-configured',
  temperature: 0.3,
  configuration: {
    baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
  }
})

export const agent = createDeepAgent({
  model,
  tools,
  middleware: [webPageMiddleware],
  systemPrompt: SYSTEM_PROMPT
})
