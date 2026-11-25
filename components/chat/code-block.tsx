'use client'

import { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Check, Copy, WrapText } from 'lucide-react'

export function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false)
  const [wrap, setWrap] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const lineCount = code.split('\n').length

  return (
    <div className="not-prose my-4 overflow-hidden rounded-lg border border-border bg-[#1e2127]">
      <div className="flex items-center justify-between border-b border-white/10 bg-black/30 px-3 py-1.5">
        <span className="font-mono text-xs uppercase tracking-wide text-zinc-400">
          {language || 'text'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setWrap((w) => !w)}
            aria-pressed={wrap}
            className="flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100"
          >
            <WrapText className="size-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Wrap</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100"
          >
            {copied ? (
              <Check className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={oneDark}
        showLineNumbers={lineCount > 3}
        wrapLongLines={wrap}
        customStyle={{
          margin: 0,
          padding: '1rem',
          background: 'transparent',
          fontSize: '0.8125rem',
          lineHeight: 1.6,
        }}
        lineNumberStyle={{ color: '#5c6370', minWidth: '2.25em' }}
        codeTagProps={{ style: { fontFamily: 'var(--font-mono), ui-monospace, monospace' } }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
