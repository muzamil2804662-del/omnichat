'use client'

import { useEffect, useRef, useState } from 'react'
import { Brain, KeyRound, Plus, Sparkles } from 'lucide-react'
import { streamChat, type ChatMessage } from '@/lib/openrouter'
import { ApiKeyPanel } from './api-key-panel'
import { Composer } from './composer'
import { MessageItem } from './message-item'
import { ModelPicker } from './model-picker'

const KEY_STORAGE = 'openrouter-api-key'
const MODEL_STORAGE = 'openrouter-model'

const SUGGESTIONS = [
  'Write a debounce hook in TypeScript with tests',
  'Explain Python decorators with code examples',
  'Compare SQL JOIN types with a sample query',
  'Build a Rust function that reverses a linked list',
]

export function ChatApp() {
  const [apiKey, setApiKey] = useState('')
  const [remember, setRemember] = useState(true)
  const [showKeyPanel, setShowKeyPanel] = useState(false)
  const [model, setModel] = useState('deepseek/deepseek-chat')
  const [reasoning, setReasoning] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [streamingId, setStreamingId] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const savedKey = localStorage.getItem(KEY_STORAGE)
    const savedModel = localStorage.getItem(MODEL_STORAGE)
    if (savedKey) setApiKey(savedKey)
    if (savedModel) setModel(savedModel)
  }, [])

  useEffect(() => {
    if (messages.length === 0) return
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [messages])

  function saveKey(key: string, keep: boolean) {
    setApiKey(key)
    setRemember(keep)
    if (keep) localStorage.setItem(KEY_STORAGE, key)
    else localStorage.removeItem(KEY_STORAGE)
    setShowKeyPanel(false)
  }

  function changeModel(id: string) {
    setModel(id)
    localStorage.setItem(MODEL_STORAGE, id)
  }

  function updateMessage(id: string, patch: (m: ChatMessage) => Partial<ChatMessage>) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch(m) } : m)))
  }

  async function send(text: string) {
    if (!apiKey) return
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', content: text }
    const assistantMsg: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: '', reasoning: '', model }
    const history = [...messages, userMsg]
      .filter((m) => !m.error || m.content)
      .map(({ role, content }) => ({ role, content }))

    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setStreamingId(assistantMsg.id)
    const controller = new AbortController()
    abortRef.current = controller

    try {
      await streamChat({
        apiKey,
        model,
        messages: history,
        reasoning,
        signal: controller.signal,
        handlers: {
          onContent: (chunk) => updateMessage(assistantMsg.id, (m) => ({ content: m.content + chunk })),
          onReasoning: (chunk) => updateMessage(assistantMsg.id, (m) => ({ reasoning: (m.reasoning ?? '') + chunk })),
        },
      })
    } catch (e) {
      if (!controller.signal.aborted) {
        updateMessage(assistantMsg.id, () => ({ error: e instanceof Error ? e.message : 'Something went wrong' }))
      }
    } finally {
      setStreamingId(null)
      abortRef.current = null
    }
  }

  function stop() {
    abortRef.current?.abort()
  }

  function newChat() {
    stop()
    setMessages([])
  }

  const needsKey = !apiKey

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" aria-hidden="true" />
          </div>
          <h1 className="hidden font-semibold sm:block">DualChat</h1>
        </div>
        <div className="flex items-center gap-2">
          <ModelPicker value={model} onChange={changeModel} />
          <button
            type="button"
            onClick={() => setReasoning((r) => !r)}
            aria-pressed={reasoning}
            title="Request reasoning tokens from supported models"
            className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-sm transition-colors ${
              reasoning ? 'border-primary/60 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            <Brain className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Reasoning</span>
          </button>
          <button
            type="button"
            onClick={() => setShowKeyPanel((s) => !s)}
            aria-label="API key settings"
            className={`flex size-9 items-center justify-center rounded-lg border border-border hover:bg-muted ${
              apiKey ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <KeyRound className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={newChat}
            aria-label="New chat"
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
          {(showKeyPanel || needsKey) && (
            <ApiKeyPanel
              apiKey={apiKey}
              remember={remember}
              onSave={saveKey}
              onClose={apiKey ? () => setShowKeyPanel(false) : undefined}
            />
          )}

          {messages.length === 0 ? (
            <section className="flex flex-col items-center pt-10 text-center">
              <h2 className="text-balance text-2xl font-semibold">DeepSeek and ChatGPT, one chat.</h2>
              <p className="mt-2 max-w-md text-pretty text-sm text-muted-foreground">
                Switch models anytime via OpenRouter. Code in responses is syntax-highlighted with one-click copy.
              </p>
              <div className="mt-8 grid w-full gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={needsKey}
                    onClick={() => send(s)}
                    className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </section>
          ) : (
            messages.map((m) => <MessageItem key={m.id} message={m} isStreaming={m.id === streamingId} />)
          )}
        </div>
      </main>

      <footer className="px-4 pb-4">
        <div className="mx-auto max-w-3xl">
          <Composer onSend={send} onStop={stop} isStreaming={streamingId !== null} disabled={needsKey} />
          <p className="mt-2 text-center text-xs text-muted-foreground">Responses may be inaccurate. Usage is billed to your OpenRouter account.</p>
        </div>
      </footer>
    </div>
  )
}
