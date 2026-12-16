import { createAnthropic } from '@ai-sdk/anthropic'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { createOpenResponses } from '@ai-sdk/open-responses'
import type { ByokApiFormat } from './catalog.js'

export type BrowserModelConfig = {
  apiFormat: ByokApiFormat
  baseUrl: string
  modelId: string
  apiKey?: string
}

/** Use only with a trusted endpoint. Omit apiKey when a gateway holds the key. */
export function createBrowserModel(config: BrowserModelConfig, transport?: typeof globalThis.fetch) {
  const url = new URL(config.baseUrl)
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) || url.username || url.password || url.search || url.hash) {
    throw new Error('Expected an HTTPS provider base URL or localhost')
  }
  const baseURL = url.toString().replace(/\/+$/, '')
  const options = { apiKey: config.apiKey, fetch: transport }
  switch (config.apiFormat) {
    case 'anthropic': return createAnthropic({ ...options, baseURL })(config.modelId)
    case 'responses': return createOpenResponses({ ...options, name: 'byok', url: `${baseURL}/responses` })(config.modelId)
    case 'chat-completions': return createOpenAICompatible({ ...options, name: 'byok', baseURL }).chatModel(config.modelId)
    default: throw new Error('Unknown provider format')
  }
}
