import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Hash, Home, Search } from '@/components/icons'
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
    <form onSubmit={submit} className={cn('w-full rounded-[1.75rem] glass p-2.5 sm:rounded-3xl sm:p-4 md:p-5', className)}>
      <div
        role="tablist"
        aria-label="Finalidade da busca"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/5 p-1 sm:mx-0 sm:flex sm:w-fit"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={purpose === t.id}
            onClick={() => setPurpose(t.id)}
            className={cn(
              'relative rounded-xl px-5 py-2.5 text-small transition-colors sm:py-2',
              purpose === t.id ? 'text-night-950' : 'text-white/80 hover:text-white',
            )}
          >
            {purpose === t.id && (
              <motion.span
                layoutId="searchTab"
                transition={{ type: 'spring', damping: 22, stiffness: 220 }}
                className="absolute inset-0 rounded-xl bg-paper shadow-soft"
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-2.5 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:items-stretch sm:gap-2 sm:rounded-2xl sm:border sm:border-white/10 sm:bg-white/5 sm:p-1.5">
        {/* Tipo */}
        <label className="relative flex h-14 min-w-0 shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 pl-4 pr-9 sm:w-56 sm:border-0 sm:bg-transparent sm:pr-8">
          <Home className="h-4 w-4 shrink-0 text-brand-300" />
          <span className="sr-only">Tipo de imóvel</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full min-w-0 appearance-none truncate bg-transparent text-body text-white outline-none"
          >
            {['Todos', ...types.map((t) => t.name)].map((option) => (
              <option key={option} value={option} className="text-ink">
                {option === 'Todos' ? 'Todos os tipos' : option}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-white/60" />
        </label>

        <span aria-hidden className="hidden w-px self-stretch bg-white/15 sm:block" />

        {/* Barra de pesquisa: texto livre ou código */}
        <div className="flex h-14 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 pl-4 pr-1.5 sm:border-0 sm:bg-transparent">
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
                : 'border-white/20 bg-white/5 text-white/80 hover:text-white',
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
          className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-gradient-gold px-8 text-body font-medium text-night-950 shadow-gold sm:h-auto sm:rounded-xl"
        >
          <Search className="h-5 w-5" />
          Buscar
        </motion.button>
      </div>
    </form>
  )
}

