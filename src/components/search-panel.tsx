import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { ChevronDown, Hash, Home, MapPin, Search, type Icon } from '@/components/icons'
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

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const q = (code.trim() || query.trim())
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
    <form onSubmit={submit} className={cn('w-full rounded-3xl glass p-3 sm:p-4 md:p-5', className)}>
      <div
        role="tablist"
        aria-label="Finalidade da busca"
        className="mx-auto flex w-fit gap-1 rounded-2xl border border-white/10 bg-white/5 p-1 sm:mx-0"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={purpose === t.id}
            onClick={() => setPurpose(t.id)}
            className={cn(
              'relative rounded-xl px-5 py-2 text-small transition-colors',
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

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1fr_auto]">
        <Field icon={Home} label="Tipo de imóvel">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-11 w-full appearance-none bg-transparent pr-6 text-body text-white outline-none"
          >
            {['Todos', ...types.map((t) => t.name)].map((option) => (
              <option key={option} value={option} className="text-ink">
                {option === 'Todos' ? 'Todos os tipos' : option}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 text-white/60" />
        </Field>

        <Field icon={MapPin} label="Localização">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bairro, condomínio ou rua"
            className="h-11 w-full bg-transparent text-body text-white outline-none placeholder:text-white/50"
          />
        </Field>

        <Field icon={Hash} label="Código">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Ex.: AP0123"
            className="h-11 w-full bg-transparent text-body text-white outline-none placeholder:text-white/50"
          />
        </Field>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', damping: 18, stiffness: 320 }}
          className="inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-gradient-gold px-8 text-body font-medium text-night-950 shadow-gold sm:col-span-2 lg:col-span-1"
        >
          <Search className="h-5 w-5" />
          Buscar
        </motion.button>
      </div>
    </form>
  )
}

function Field({ icon: Icon, label, children }: { icon: Icon; label: string; children: ReactNode }) {
  return (
    <label className="relative block rounded-2xl border border-white/10 bg-white/5 px-4 pt-2 text-left transition-colors hover:bg-white/10">
      <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/60">
        <Icon className="h-3 w-3 text-brand-300" />
        {label}
      </span>
      {children}
    </label>
  )
}
