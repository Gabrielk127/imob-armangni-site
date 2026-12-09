import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X,
  Star,
  RotateCcw,
  ChevronDown,
  Search,
} from '@/components/icons'
import { useNeighborhoods, usePropertyTypes } from '@/hooks/use-property-facets'

export interface FilterState {
  purpose?: string
  type?: string
  neighborhood?: string
  minPrice?: string
  maxPrice?: string
  minArea?: string
  maxArea?: string
  minBedrooms?: string
  minSuites?: string
  minParking?: string
  isFeatured?: boolean
}

interface ListingsFilterSidebarProps {
  currentFilters: FilterState
  onApply: (filters: FilterState) => void
  isMobileOpen?: boolean
  onMobileClose?: () => void
  mode?: 'desktop' | 'mobile' | 'both'
}

const PRICE_PRESETS: { label: string; min?: string; max?: string }[] = [
  { label: 'Até 500 mil', max: '500000' },
  { label: '500 mil – 1 mi', min: '500000', max: '1000000' },
  { label: '1 – 3 mi', min: '1000000', max: '3000000' },
  { label: 'Acima de 3 mi', min: '3000000' },
]

/** Só dígitos, sem zeros à esquerda, até 12 casas. */
const onlyDigits = (value: string) => value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12)
const formatThousands = (digits?: string) =>
  digits ? Number(digits).toLocaleString('pt-BR') : ''

/** Remove vazios e garante mínimo ≤ máximo antes de aplicar. */
function normalize(filters: FilterState): FilterState {
  const out: FilterState = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '' && value !== false) {
      ;(out as Record<string, unknown>)[key] = value
    }
  }
  const swap = (a: 'minPrice' | 'minArea', b: 'maxPrice' | 'maxArea') => {
    if (out[a] && out[b] && Number(out[a]) > Number(out[b])) {
      ;[out[a], out[b]] = [out[b], out[a]]
    }
  }
  swap('minPrice', 'maxPrice')
  swap('minArea', 'maxArea')
  return out
}

const sameFilters = (a: FilterState, b: FilterState) =>
  JSON.stringify(normalize(a), Object.keys(normalize(a)).sort()) ===
  JSON.stringify(normalize(b), Object.keys(normalize(b)).sort())

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">{title}</p>
      {children}
    </div>
  )
}

function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid gap-1 rounded-2xl bg-surface/80 p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const active = value === o.value
        return (
          <button
            key={o.value || 'any'}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`h-9 rounded-xl text-[13px] font-medium transition-all ${
              active ? 'bg-white text-ink shadow-[0_1px_3px_rgb(0_0_0/0.08)]' : 'text-muted hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

function SelectField({
  value,
  onChange,
  options,
  label,
}: {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  label: string
}) {
  return (
    <label className="relative block rounded-2xl bg-surface/80 transition-shadow focus-within:ring-2 focus-within:ring-brand-200">
      <span className="pointer-events-none absolute left-4 top-2 text-[11px] text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-14 w-full cursor-pointer appearance-none bg-transparent pl-4 pr-10 pt-4 text-small font-medium text-ink outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </label>
  )
}

function RangeField({
  min,
  max,
  onMin,
  onMax,
  prefix,
  suffix,
}: {
  min?: string
  max?: string
  onMin: (v?: string) => void
  onMax: (v?: string) => void
  prefix?: string
  suffix?: string
}) {
  const cell = (label: string, value: string | undefined, onChange: (v?: string) => void) => (
    <label className="block min-w-0 flex-1 px-4 py-2">
      <span className="block text-[11px] text-muted">{label}</span>
      <span className="flex items-baseline gap-1">
        {prefix && <span className="text-[13px] text-muted">{prefix}</span>}
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Qualquer"
          value={formatThousands(value)}
          onChange={(e) => onChange(onlyDigits(e.target.value) || undefined)}
          className="w-full min-w-0 bg-transparent text-small font-medium text-ink outline-none placeholder:font-normal placeholder:text-neutral-400"
        />
        {suffix && value && <span className="text-[13px] text-muted">{suffix}</span>}
      </span>
    </label>
  )
  return (
    <div className="flex items-stretch rounded-2xl bg-surface/80 transition-shadow focus-within:ring-2 focus-within:ring-brand-200">
      {cell('Mínimo', min, onMin)}
      <span className="my-3 w-px bg-neutral-300/70" />
      {cell('Máximo', max, onMax)}
    </div>
  )
}

const COUNT_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: '1', label: '1+' },
  { value: '2', label: '2+' },
  { value: '3', label: '3+' },
  { value: '4', label: '4+' },
]

export function ListingsFilterSidebar({
  currentFilters,
  onApply,
  isMobileOpen = false,
  onMobileClose,
  mode = 'both',
}: ListingsFilterSidebarProps) {
  const { data: types = [] } = usePropertyTypes()
  const { data: availableNeighborhoods = [] } = useNeighborhoods()

  // Rascunho local: nada é buscado até o clique em "Buscar".
  const [draft, setDraft] = useState<FilterState>(currentFilters)
  const appliedKey = JSON.stringify(normalize(currentFilters))

  useEffect(() => {
    setDraft(currentFilters)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedKey])

  // Ao abrir o painel no celular, parte sempre do que está aplicado.
  useEffect(() => {
    if (!isMobileOpen) return
    setDraft(currentFilters)
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onMobileClose?.()
    window.addEventListener('keydown', onKey)
    return () => {
      html.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobileOpen])

  const update = (updates: Partial<FilterState>) => setDraft((d) => ({ ...d, ...updates }))
  const dirty = !sameFilters(draft, currentFilters)

  const priceError =
    draft.minPrice && draft.maxPrice && Number(draft.minPrice) > Number(draft.maxPrice)
  const areaError =
    draft.minArea && draft.maxArea && Number(draft.minArea) > Number(draft.maxArea)

  const apply = (e?: FormEvent) => {
    e?.preventDefault()
    const next = normalize(draft)
    setDraft(next)
    onApply(next)
    onMobileClose?.()
  }

  const clear = () => {
    setDraft({})
    onApply({})
  }

  const activeCount = Object.keys(normalize(currentFilters)).length

  const form = (
    <div className="space-y-7">
      <Section title="Finalidade">
        <Segmented
          label="Finalidade"
          value={draft.purpose ?? ''}
          onChange={(v) => update({ purpose: v || undefined })}
          options={[
            { value: '', label: 'Todas' },
            { value: 'venda', label: 'Comprar' },
            { value: 'aluguel', label: 'Alugar' },
          ]}
        />
      </Section>

      <Section title="Imóvel">
        <div className="space-y-2">
          <SelectField
            label="Tipo"
            value={draft.type ?? ''}
            onChange={(v) => update({ type: v || undefined })}
            options={[{ value: '', label: 'Todos os tipos' }, ...types.map((t) => ({ value: t.name, label: t.name }))]}
          />
          <SelectField
            label="Bairro"
            value={draft.neighborhood ?? ''}
            onChange={(v) => update({ neighborhood: v || undefined })}
            options={[{ value: '', label: 'Todos os bairros' }, ...availableNeighborhoods.map((b) => ({ value: b, label: b }))]}
          />
        </div>
      </Section>

      <Section title="Preço">
        <RangeField
          prefix="R$"
          min={draft.minPrice}
          max={draft.maxPrice}
          onMin={(v) => update({ minPrice: v })}
          onMax={(v) => update({ maxPrice: v })}
        />
        <div className="grid grid-cols-2 gap-1.5">
          {PRICE_PRESETS.map((p) => {
            const active = (draft.minPrice ?? '') === (p.min ?? '') && (draft.maxPrice ?? '') === (p.max ?? '')
            return (
              <button
                key={p.label}
                type="button"
                onClick={() =>
                  active ? update({ minPrice: undefined, maxPrice: undefined }) : update({ minPrice: p.min, maxPrice: p.max })
                }
                className={`h-8 rounded-full px-3 text-[12px] font-medium transition-colors ${
                  active ? 'bg-night-950 text-white' : 'bg-surface/80 text-muted hover:text-ink'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>
        {priceError && <p className="text-[12px] text-amber-700">Mínimo maior que o máximo: vamos inverter ao buscar.</p>}
      </Section>

      <Section title="Área privativa">
        <RangeField
          suffix="m²"
          min={draft.minArea}
          max={draft.maxArea}
          onMin={(v) => update({ minArea: v })}
          onMax={(v) => update({ maxArea: v })}
        />
        {areaError && <p className="text-[12px] text-amber-700">Mínima maior que a máxima: vamos inverter ao buscar.</p>}
      </Section>

      <Section title="Cômodos">
        <div className="space-y-3">
          {([
            ['Dormitórios', 'minBedrooms'],
            ['Suítes', 'minSuites'],
            ['Vagas', 'minParking'],
          ] as const).map(([label, key]) => (
            <div key={key}>
              <span className="mb-1.5 block text-[13px] text-ink">{label}</span>
              <Segmented
                label={label}
                value={draft[key] ?? ''}
                onChange={(v) => update({ [key]: v || undefined })}
                options={COUNT_OPTIONS}
              />
            </div>
          ))}
        </div>
      </Section>

      <label className="relative flex cursor-pointer select-none items-center justify-between gap-3 rounded-2xl bg-surface/80 px-4 py-3.5">
        <span className="flex items-center gap-2 text-small text-ink">
          <Star className="h-4 w-4 text-brand-700" />
          Apenas destaques
        </span>
        <input
          type="checkbox"
          checked={draft.isFeatured ?? false}
          onChange={(e) => update({ isFeatured: e.target.checked || undefined })}
          className="peer sr-only"
        />
        <span className="relative h-6 w-11 shrink-0 rounded-full bg-neutral-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-night-950 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-300" />
      </label>
    </div>
  )

  const footer = (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={clear}
        className="inline-flex h-12 items-center gap-1.5 px-2 text-small font-medium text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
      >
        <RotateCcw className="h-4 w-4" />
        Limpar
      </button>
      <button
        type="submit"
        className="relative inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-night-950 text-small font-medium text-white transition-all hover:bg-night-800"
      >
        <Search className="h-4 w-4" />
        Buscar imóveis
        {dirty && (
          <span className="absolute right-4 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-brand-300" aria-label="Há filtros não aplicados" />
        )}
      </button>
    </div>
  )

  const header = (
    <div className="flex items-center gap-2.5">
      <h3 className="font-display text-xl font-medium text-ink">Filtros</h3>
      {activeCount > 0 && (
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-night-950 px-1.5 text-[12px] font-semibold text-white">
          {activeCount}
        </span>
      )}
    </div>
  )

  return (
    <>
      {(mode === 'desktop' || mode === 'both') && (
        <form
          onSubmit={apply}
          className="flex max-h-[calc(100svh-7.5rem)] flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-soft"
        >
          <div className="px-6 pb-2 pt-6">{header}</div>
          <div className="flex-1 overflow-y-auto px-6 py-5">{form}</div>
          <div className="border-t border-neutral-200/60 bg-white px-6 py-4">{footer}</div>
        </form>
      )}

      {(mode === 'mobile' || mode === 'both') && (
        <AnimatePresence>
          {isMobileOpen && (
            <div className="fixed inset-0 z-[60] lg:hidden">
              <motion.div
                className="absolute inset-0 bg-night-950/60 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onMobileClose}
              />
              <motion.form
                onSubmit={apply}
                role="dialog"
                aria-modal="true"
                aria-label="Filtros de busca"
                className="absolute inset-x-0 bottom-0 flex max-h-[92svh] flex-col rounded-t-[1.75rem] bg-white shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[420px] sm:rounded-none sm:rounded-l-[1.75rem]"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'tween', ease: [0.22, 1, 0.36, 1], duration: 0.45 }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.6 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 120 || info.velocity.y > 600) onMobileClose?.()
                }}
              >
                <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-neutral-300 sm:hidden" />
                <div className="flex items-center justify-between px-5 pb-3 pt-3 sm:pt-6">
                  {header}
                  <button
                    type="button"
                    onClick={onMobileClose}
                    aria-label="Fechar filtros"
                    className="grid h-11 w-11 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div
                  className="flex-1 overflow-y-auto overscroll-contain border-t border-neutral-200/70 px-5 py-5"
                  onPointerDownCapture={(e) => e.stopPropagation()}
                >
                  {form}
                </div>
                <div className="border-t border-neutral-200/70 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  {footer}
                </div>
              </motion.form>
            </div>
          )}
        </AnimatePresence>
      )}
    </>
  )
}

