# @bezrabotnyi/byok

Reusable **Bring Your Own Key** layer for Node.js AI applications.

It provides:

- SSRF-safe external provider URLs: HTTPS-only, blocks localhost/private ranges, public-IP validation through the system resolver, pinned DNS transport, no redirects.
- AI SDK adapters for Anthropic Messages, OpenAI-compatible Chat Completions and Responses APIs.
- Provider/model presets with live `models.dev` metadata support and local fallbacks.
- Context/output limits and input/output token prices.
- A small cost estimator.

## Install from GitHub

```bash
bun add @bezrabotnyi/byok@github:megamen32/byok#v1.9.0
```

## Run a model

```ts
import { runByokModel } from '@bezrabotnyi/byok'

const text = await runByokModel({
  apiFormat: 'anthropic',
  baseUrl: 'https://api.minimax.io/anthropic/v1',
  apiKey: process.env.MINIMAX_API_KEY!,
  modelId: 'MiniMax-M3',
  reasoningEffort: 'default',
  maxOutputTokens: 4096,
}, {
  system: 'Answer concisely.',
  prompt: 'Hello!',
})
```

## Give an AI SDK agent a model

In browsers import only the browser entry. Omit the key for an application gateway that authenticates upstream. Use a user-supplied key only in a trusted UI with a provider that accepts direct browser requests. The browser adapter does not store keys.

```ts
import { createBrowserModel } from '@bezrabotnyi/byok/browser'
import { ToolLoopAgent } from 'ai'

const model = createBrowserModel({
  apiFormat: 'chat-completions', baseUrl: 'https://example.org/v1', modelId: 'my-model',
})
const agent = new ToolLoopAgent({ model, tools })
```

In Node, use `const { model, close } = await openByokModel(config)` from `@bezrabotnyi/byok` and `await close()` in `finally` after the agent finishes. This keeps the checked Node transport for all calls. Both factories return a model for the caller's loop; configure generation settings on the agent.

## Presets and prices

```ts
import {
  MODELS_DEV_URL,
  buildByokPresetsFromModelsDev,
  estimateCostUsd,
} from '@bezrabotnyi/byok/catalog'

const catalog = await fetch(MODELS_DEV_URL).then(r => r.json())
const presets = buildByokPresetsFromModelsDev(catalog)

const minimax = presets.find(p => p.id === 'minimax')!
const estimatedUsd = estimateCostUsd(10_000, 2_000, minimax)
```

Pricing metadata is an estimate, not billing authority. Providers can change prices; refresh from `models.dev` or verify against the provider before relying on it for billing.

## Security note

API keys are caller-owned values. This package does not persist them. Do not expose server-side keys to browser bundles.

## License

MIT

## DNS behaviour

BYOK uses the operating system resolver (`dns.lookup`), respecting host/network
DNS configuration and regional CDN answers. It does not select1.1.1.1,8.8.8.8
or any other external DNS server and does not edit host DNS settings.
HTTPS, public-IP validation, connection-time public-address filtering and
redirect rejection remain in place. A caller can still supply an explicit
`dependencies.lookup` for its own tested environment; it is never imposed.

Release1.8.5 (including the committed distribution) fixes MiniMax reachability where forced public DNS selected an
unreachable CDN route while the host resolver returned a reachable public IP.
