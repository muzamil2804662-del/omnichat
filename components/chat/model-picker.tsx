'use client'

import useSWR from 'swr'
import { FALLBACK_MODELS, fetchModels, type ModelOption } from '@/lib/openrouter'

export function ModelPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { data } = useSWR('openrouter-models', fetchModels, {
    fallbackData: FALLBACK_MODELS,
    revalidateOnFocus: false,
  })
  const models = data ?? FALLBACK_MODELS
  const groups: Record<string, ModelOption[]> = {}
  for (const m of models) (groups[m.provider] ??= []).push(m)
  const hasValue = models.some((m) => m.id === value)

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="model" className="sr-only">
        Model
      </label>
      <select
        id="model"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 max-w-[180px] truncate rounded-lg border border-border bg-card px-2 text-sm outline-none focus:border-primary/60 sm:max-w-[260px]"
      >
        {!hasValue && <option value={value}>{value}</option>}
        {Object.entries(groups).map(([provider, list]) => (
          <optgroup key={provider} label={provider}>
            {list.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  )
}
