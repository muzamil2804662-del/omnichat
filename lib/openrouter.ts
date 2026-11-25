export type Role = 'user' | 'assistant'

export type ChatMessage = {
  id: string
  role: Role
  content: string
  reasoning?: string
  model?: string
  error?: string
}

export type ModelOption = {
  id: string
  name: string
  provider: 'DeepSeek' | 'OpenAI'
}

export const FALLBACK_MODELS: ModelOption[] = [
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3', provider: 'DeepSeek' },
  { id: 'deepseek/deepseek-r1', name: 'DeepSeek R1', provider: 'DeepSeek' },
  { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o mini', provider: 'OpenAI' },
]

const OPENROUTER_URL = 'https://openrouter.ai/api/v1'

type RawModel = { id: string; name?: string }

export async function fetchModels(): Promise<ModelOption[]> {
  const res = await fetch(`${OPENROUTER_URL}/models`)
  if (!res.ok) throw new Error('Could not load models')
  const json = (await res.json()) as { data: RawModel[] }
  const models = json.data
    .filter((m) => m.id.startsWith('deepseek/') || m.id.startsWith('openai/'))
    .map<ModelOption>((m) => ({
      id: m.id,
      name: (m.name ?? m.id).replace(/^(DeepSeek|OpenAI):\s*/i, ''),
      provider: m.id.startsWith('deepseek/') ? 'DeepSeek' : 'OpenAI',
    }))
    .sort((a, b) => a.provider.localeCompare(b.provider) || a.name.localeCompare(b.name))
  return models.length ? models : FALLBACK_MODELS
}

type StreamHandlers = {
  onContent: (chunk: string) => void
  onReasoning: (chunk: string) => void
}

export async function streamChat({
  apiKey,
  model,
  messages,
  reasoning,
  signal,
  handlers,
}: {
  apiKey: string
  model: string
  messages: { role: Role; content: string }[]
  reasoning: boolean
  signal: AbortSignal
  handlers: StreamHandlers
}) {
  const res = await fetch(`${OPENROUTER_URL}/chat/completions`, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'Dual Chat',
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      ...(reasoning ? { reasoning: { enabled: true } } : {}),
    }),
  })

  if (!res.ok || !res.body) {
    let message = `Request failed (${res.status})`
    try {
      const err = await res.json()
      message = err?.error?.message ?? message
    } catch {}
    throw new Error(message)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    let newlineIndex: number
    while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, newlineIndex).trim()
      buffer = buffer.slice(newlineIndex + 1)
      if (!line.startsWith('data:')) continue
      const data = line.slice(5).trim()
      if (data === '[DONE]') return
      try {
        const json = JSON.parse(data)
        if (json.error) throw new Error(json.error.message ?? 'Stream error')
        const delta = json.choices?.[0]?.delta
        if (delta?.reasoning) handlers.onReasoning(delta.reasoning)
        if (delta?.content) handlers.onContent(delta.content)
      } catch (e) {
        if (e instanceof SyntaxError) continue
        throw e
      }
    }
  }
}
