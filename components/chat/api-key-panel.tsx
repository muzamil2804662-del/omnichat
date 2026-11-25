'use client'

import { useState } from 'react'
import { Eye, EyeOff, KeyRound } from 'lucide-react'

export function ApiKeyPanel({
  apiKey,
  remember,
  onSave,
  onClose,
}: {
  apiKey: string
  remember: boolean
  onSave: (key: string, remember: boolean) => void
  onClose?: () => void
}) {
  const [draft, setDraft] = useState(apiKey)
  const [show, setShow] = useState(false)
  const [keep, setKeep] = useState(remember)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSave(draft.trim(), keep)
      }}
      className="rounded-xl border border-border bg-card p-4"
    >
      <div className="mb-3 flex items-center gap-2">
        <KeyRound className="size-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-medium">OpenRouter API key</h2>
      </div>
      <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
        Your key is sent directly from your browser to OpenRouter and never touches our servers. Get one at{' '}
        <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">
          openrouter.ai/keys
        </a>
        .
      </p>
      <label htmlFor="api-key" className="sr-only">
        API key
      </label>
      <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 focus-within:border-primary/60">
        <input
          id="api-key"
          type={show ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="sk-or-v1-…"
          className="h-9 flex-1 bg-transparent font-mono text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide key' : 'Show key'}
          className="text-muted-foreground hover:text-foreground"
        >
          {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
        </button>
      </div>
      <label className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="accent-primary" />
        Remember key on this device
      </label>
      <div className="mt-4 flex justify-end gap-2">
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted">
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={!draft.trim()}
          className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40"
        >
          Save key
        </button>
      </div>
    </form>
  )
}
