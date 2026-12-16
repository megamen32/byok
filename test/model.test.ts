import { expect, test } from 'bun:test'
import { generateText } from 'ai'
import { openByokModel } from '../src/index'
import { createBrowserModel } from '../src/browser'

const config = {
  apiFormat: 'chat-completions' as const, modelId: 'example/model', apiKey: 'fixture',
  baseUrl: 'https://example.org/v1/', reasoningEffort: 'default' as const, maxOutputTokens: 512,
}

test('a Node agent can call the model with the checked transport and close it', async () => {
  const seen: string[] = []
  const handle = await openByokModel(config, {
    lookup: async () => [{ address: '93.184.216.34', family: 4 }],
    fetch: (async (url, init) => {
      seen.push(String(url))
      expect(init?.redirect).toBe('manual')
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer fixture')
      return Response.json({ choices: [{ index: 0, message: { role: 'assistant', content: 'ok' }, finish_reason: 'stop' }] })
    }) as typeof fetch,
  })
  try {
    const result = await generateText({ model: handle.model, prompt: 'test', maxRetries: 0 })
    expect(result.text).toBe('ok')
    expect(seen).toEqual(['https://example.org/v1/chat/completions'])
  } finally { await handle.close() }
})

test('browser can use a gateway with no embedded key', async () => {
  const model = createBrowserModel({ ...config, apiKey: undefined }, (async (url, init) => {
    expect(String(url)).toBe('https://example.org/v1/chat/completions')
    expect(new Headers(init?.headers).has('authorization')).toBe(false)
    return Response.json({ choices: [{ index: 0, message: { role: 'assistant', content: 'ok' }, finish_reason: 'stop' }] })
  }) as typeof fetch)
  expect((await generateText({ model, prompt: 'test', maxRetries: 0 })).text).toBe('ok')
})
