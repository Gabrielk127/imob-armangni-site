import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X,
  Filter,
  Building2,
  Home,
  DollarSign,
  Ruler,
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

function Section({ icon: Icon, title, children }: { icon: typeof Home; title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3 border-t border-neutral-200/70 pt-5 first:border-t-0 first:pt-0">
      <legend className="contents">
        <span className="flex items-center gap-2 text-small font-medium text-ink">
          <Icon className="h-4 w-4 text-brand-700" />
          {title}
        </span>
      </legend>
      {children}
    </fieldset>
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
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-full border border-neutral-200 bg-white pl-4 pr-10 text-small font-medium text-ink outline-none transition-colors hover:border-neutral-300 focus:border-brand-600 focus:ring-2 focus:ring-brand-200"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </div>
  )
}

function MaskedNumber({
  label,
  value,
  onChange,
  prefix,
  suffix,
  placeholder,
}: {
  label: string
  value?: string
  onChange: (digits?: string) => void
  prefix?: string
  suffix?: string
  placeholder: string
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] text-muted">{label}</span>
      <span className="flex h-11 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 transition-colors focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-200 hover:border-neutral-300">
        {prefix && <span className="text-small text-muted">{prefix}</span>}
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={placeholder}
          value={formatThousands(value)}
          onChange={(e) => onChange(onlyDigits(e.target.value) || undefined)}
          className="min-w-0 flex-1 bg-transparent text-small font-medium text-ink outline-none placeholder:font-normal placeholder:text-neutral-400"
        />
        {suffix && <span className="text-small text-muted">{suffix}</span>}
      </span>
    </label>
  )
}

function CountPicker({
  label,
  value,
  onChange,
}: {
  label: string
  value?: string
  onChange: (value?: string) => void
}) {
  const options = [
    { v: '', l: 'Todos' },
    { v: '1', l: '1+' },
    { v: '2', l: '2+' },
    { v: '3', l: '3+' },
    { v: '4', l: '4+' },
  ]
  return (
    <div>
      <span className="mb-1.5 block text-[13px] text-muted">{label}</span>
      <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label={label}>
        {options.map((o) => {
          const active = (value ?? '') === o.v
          return (
            <button
              key={o.v || 'any'}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.v || undefined)}
              className={`h-10 rounded-full border text-[13px] font-medium transition-colors ${
                active
                  ? 'border-night-950 bg-night-950 text-white'
                  : 'border-neutral-200 bg-white text-muted hover:border-neutral-400 hover:text-ink'
              }`}
            >
              {o.l}
            </button>
          )
        })}
      </div>
    </div>
  )
}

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
    <div className="space-y-5">
      <Section icon={Building2} title="Finalidade">
        <div className="grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
          {[
            { id: '', label: 'Todas' },
            { id: 'venda', label: 'Comprar' },
            { id: 'aluguel', label: 'Alugar' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => update({ purpose: item.id || undefined })}
              className={`h-9 rounded-full text-small font-medium transition-colors ${
                (draft.purpose ?? '') === item.id
                  ? 'bg-night-950 text-white shadow-xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </Section>

      <Section icon={Home} title="Tipo e localização">
        <SelectField
          label="Tipo de imóvel"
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
      </Section>

      <Section icon={DollarSign} title="Faixa de preço">
        <div className="flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((p) => {
            const active = (draft.minPrice ?? '') === (p.min ?? '') && (draft.maxPrice ?? '') === (p.max ?? '')
            return (
              <button
                key={p.label}
                type="button"
                onClick={() =>
                  active ? update({ minPrice: undefined, maxPrice: undefined }) : update({ minPrice: p.min, maxPrice: p.max })
                }
                className={`h-8 rounded-full border px-3 text-[13px] font-medium transition-colors ${
                  active
                    ? 'border-night-950 bg-night-950 text-white'
                    : 'border-neutral-200 bg-white text-muted hover:border-neutral-400 hover:text-ink'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <MaskedNumber label="Mínimo" prefix="R$" placeholder="0" value={draft.minPrice} onChange={(v) => update({ minPrice: v })} />
          <MaskedNumber label="Máximo" prefix="R$" placeholder="Sem limite" value={draft.maxPrice} onChange={(v) => update({ maxPrice: v })} />
        </div>
        {priceError && <p className="text-[13px] text-amber-700">O mínimo está maior que o máximo — vamos inverter ao buscar.</p>}
      </Section>

      <Section icon={Ruler} title="Área privativa">
        <div className="grid grid-cols-2 gap-2.5">
          <MaskedNumber label="Mínima" suffix="m²" placeholder="0" value={draft.minArea} onChange={(v) => update({ minArea: v })} />
          <MaskedNumber label="Máxima" suffix="m²" placeholder="Sem limite" value={draft.maxArea} onChange={(v) => update({ maxArea: v })} />
        </div>
        {areaError && <p className="text-[13px] text-amber-700">A mínima está maior que a máxima — vamos inverter ao buscar.</p>}
      </Section>

      <Section icon={Building2} title="Cômodos">
        <CountPicker label="Dormitórios" value={draft.minBedrooms} onChange={(v) => update({ minBedrooms: v })} />
        <CountPicker label="Suítes" value={draft.minSuites} onChange={(v) => update({ minSuites: v })} />
        <CountPicker label="Vagas de garagem" value={draft.minParking} onChange={(v) => update({ minParking: v })} />
      </Section>

      <Section icon={Star} title="Outros">
        <label className="flex cursor-pointer select-none items-center justify-between gap-3">
          <span className="text-small text-ink">Apenas imóveis em destaque</span>
          <input
            type="checkbox"
            checked={draft.isFeatured ?? false}
            onChange={(e) => update({ isFeatured: e.target.checked || undefined })}
            className="peer sr-only"
          />
          <span className="relative h-6 w-11 shrink-0 rounded-full bg-neutral-200 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-night-950 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-300" />
        </label>
      </Section>
    </div>
  )

  const footer = (
    <div className="flex gap-2.5">
      <button
        type="button"
        onClick={clear}
        className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-neutral-200 px-5 text-small font-medium text-muted transition-colors hover:border-neutral-400 hover:text-ink"
      >
        <RotateCcw className="h-4 w-4" />
        Limpar
      </button>
      <button
        type="submit"
        className="relative inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-gold text-small font-semibold text-night-950 shadow-gold transition-transform hover:-translate-y-0.5 active:translate-y-0"
      >
        <Search className="h-4 w-4" />
        Buscar imóveis
        {dirty && (
          <span className="absolute right-3 top-2.5 h-2 w-2 rounded-full bg-night-950" aria-label="Há filtros não aplicados" />
        )}
      </button>
    </div>
  )

  const header = (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-surface text-ink">
        <Filter className="h-4 w-4" />
      </span>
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
          className="flex max-h-[calc(100svh-7.5rem)] flex-col overflow-hidden rounded-3xl bg-white shadow-soft"
        >
          <div className="border-b border-neutral-200/70 px-5 py-4">{header}</div>
          <div className="flex-1 overflow-y-auto px-5 py-5">{form}</div>
          <div className="border-t border-neutral-200/70 bg-white p-4">{footer}</div>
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

