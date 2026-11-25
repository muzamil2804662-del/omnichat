'use client'

import { Brain, ChevronDown, TriangleAlert, User } from 'lucide-react'
import type { ChatMessage } from '@/lib/openrouter'
import { Markdown } from './markdown'

export function MessageItem({ message, isStreaming }: { message: ChatMessage; isStreaming: boolean }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-secondary px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-secondary-foreground">
          {message.content}
        </div>
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted" aria-hidden="true">
          <User className="size-4 text-muted-foreground" />
        </div>
      </div>
    )
  }

  const isDeepSeek = message.model?.startsWith('deepseek/')
  const empty = !message.content && !message.reasoning && !message.error

  return (
    <article className="flex gap-3" aria-label="Assistant message">
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
          isDeepSeek ? 'bg-sky-500/15 text-sky-400' : 'bg-primary/15 text-primary'
        }`}
        aria-hidden="true"
      >
        {isDeepSeek ? 'DS' : 'AI'}
      </div>
      <div className="min-w-0 flex-1 text-sm">
        <div className="mb-1 font-mono text-xs text-muted-foreground">{message.model}</div>

        {message.reasoning && (
          <details className="group mb-3 rounded-lg border border-border bg-muted/40" open={isStreaming && !message.content}>
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-xs text-muted-foreground select-none">
              <Brain className="size-3.5" aria-hidden="true" />
              Reasoning
              <ChevronDown className="ml-auto size-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="border-t border-border px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
              {message.reasoning}
            </div>
          </details>
        )}

        {message.content && <Markdown content={message.content} />}

        {empty && isStreaming && (
          <div className="flex items-center gap-1 py-2" role="status" aria-label="Generating response">
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
          </div>
        )}

        {message.error && (
          <div role="alert" className="mt-2 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{message.error}</span>
          </div>
        )}
      </div>
    </article>
  )
}
