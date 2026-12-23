import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Hash, Home, Search } from '@/components/icons'
import type { Purpose } from '@/data/properties'
import { usePropertyTypes } from '@/hooks/use-property-facets'
import { cn } from '@/lib/utils'

const tabs: { id: Purpose; label: string }[] = [
  { id: 'venda', label: 'Comprar' },
  { id: 'aluguel', label: 'Alugar' },
]

/** Busca em vidro (padrão luxe-vista) ligada aos filtros reais de /imoveis. */
export function SearchPanel({ className }: { className?: string }) {
  const navigate = useNavigate()
  const { data: types = [] } = usePropertyTypes()
  const [purpose, setPurpose] = useState<Purpose>('venda')
  const [type, setType] = useState('Todos')
  const [query, setQuery] = useState('')
  const [code, setCode] = useState('')
  const [byCode, setByCode] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const q = byCode ? code.trim() : query.trim()
    void navigate({
      to: '/imoveis',
      search: {
        finalidade: purpose,
        ...(type !== 'Todos' ? { tipo: type } : {}),
        ...(q ? { q } : {}),
      },
    })
  }

  return (
    <form onSubmit={submit} className={cn('w-full', className)}>
      <div
        role="tablist"
        aria-label="Finalidade da busca"
        className="grid grid-cols-2 gap-1 rounded-full glass-night p-1 sm:flex sm:w-fit"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={purpose === t.id}
            onClick={() => setPurpose(t.id)}
            className={cn(
              'relative rounded-full px-6 py-2.5 text-small transition-colors sm:py-2',
              purpose === t.id ? 'text-night-950' : 'text-white/80 hover:text-white',
            )}
          >
            {purpose === t.id && (
              <motion.span
                layoutId="searchTab"
                transition={{ type: 'spring', damping: 22, stiffness: 220 }}
                className="absolute inset-0 rounded-full bg-gradient-gold shadow-gold"
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-2.5 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:items-stretch sm:gap-2 sm:rounded-2xl sm:rounded-full sm:glass-night sm:p-1.5">
        {/* Tipo */}
        <TypeSelect value={type} onChange={setType} options={['Todos', ...types.map((t) => t.name)]} />

        <span aria-hidden className="hidden w-px self-stretch bg-white/15 sm:block" />

        {/* Barra de pesquisa: texto livre ou código */}
        <div className="flex h-14 min-w-0 flex-1 items-center gap-2 rounded-full glass-night pl-5 pr-1.5 sm:bg-none sm:shadow-none sm:backdrop-blur-none sm:border-0 sm:bg-transparent">
          {byCode ? <Hash className="h-4 w-4 shrink-0 text-brand-300" /> : <Search className="h-4 w-4 shrink-0 text-brand-300" />}
          <label className="min-w-0 flex-1">
            <span className="sr-only">{byCode ? 'Código do imóvel' : 'Buscar imóvel'}</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.input
                key={byCode ? 'code' : 'text'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                value={byCode ? code : query}
                onChange={(e) => (byCode ? setCode(e.target.value.toUpperCase()) : setQuery(e.target.value))}
                placeholder={byCode ? 'Código, ex.: AP0123' : 'Bairro, condomínio, rua...'}
                inputMode={byCode ? 'text' : 'search'}
                autoCapitalize={byCode ? 'characters' : 'off'}
                className="h-11 w-full min-w-0 bg-transparent text-body text-white outline-none placeholder:text-white/50"
              />
            </AnimatePresence>
          </label>
          <button
            type="button"
            aria-pressed={byCode}
            onClick={() => setByCode((v) => !v)}
            className={cn(
              'inline-flex h-9 shrink-0 items-center gap-1 rounded-full border px-3 text-[12px] font-medium transition-colors',
              byCode
                ? 'border-brand-300 bg-brand-300 text-night-950'
                : 'border-white/15 bg-white/5 text-white/80 hover:text-white',
            )}
          >
            <Hash className="h-3.5 w-3.5" />
            {byCode ? 'Texto' : 'Código'}
          </button>
        </div>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', damping: 18, stiffness: 320 }}
          className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 bg-gradient-gold px-8 text-body font-medium text-night-950 shadow-gold sm:h-auto"
        >
          <Search className="h-5 w-5" />
          Buscar
        </motion.button>
      </div>
    </form>
  )
}


const label = (o: string) => (o === 'Todos' ? 'Todos os tipos' : o)

/** Dropdown próprio (o <select> nativo não aceita estilo): painel grafite animado, teclado e clique fora. */
function TypeSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!open) return
    setActive(Math.max(0, options.indexOf(value)))
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open, options, value])

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const pick = (o: string) => {
    onChange(o)
    setOpen(false)
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return setOpen(false)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return setOpen(true)
      setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
    }
    if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault()
      pick(options[active])
    }
  }

  return (
    <div ref={root} className="relative shrink-0 sm:w-56" onKeyDown={onKey}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label(value)}, tipo de imóvel`}
        onClick={() => setOpen((v) => !v)}
        className="flex h-14 w-full min-w-0 items-center gap-2 rounded-full glass-night pl-5 pr-4 text-left text-body text-white outline-none focus-visible:ring-2 focus-visible:ring-brand-300/60 sm:h-full sm:min-h-14 sm:border-0 sm:bg-transparent sm:bg-none sm:shadow-none sm:backdrop-blur-none"
      >
        <Home className="h-4 w-4 shrink-0 text-brand-300" />
        <span className="min-w-0 flex-1 truncate">{label(value)}</span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-white/60 transition-transform duration-300', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={list}
            role="listbox"
            aria-label="Tipo de imóvel"
            initial={{ opacity: 0, y: -8, scale: 0.97, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, scale: 0.98, filter: 'blur(4px)' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'top left' }}
            className="scrollbar-none absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 max-h-72 overflow-y-auto rounded-3xl border border-white/15 bg-gradient-night p-1.5 text-left shadow-[var(--shadow-float)] sm:-left-1.5 sm:right-auto sm:w-64"
          >
            {options.map((o, i) => {
              const selected = o === value
              return (
                <li
                  key={o}
                  data-i={i}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => pick(o)}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-3 rounded-full px-4 py-2.5 text-small transition-colors',
                    i === active ? 'bg-white/10 text-white' : 'text-white/75',
                    selected && 'text-brand-200',
                  )}
                >
                  <span className="truncate">{label(o)}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-brand-300" />}
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
