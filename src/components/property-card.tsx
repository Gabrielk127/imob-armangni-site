import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  BedDouble,
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Ruler,
  ShowerHead,
} from '@/components/icons'
import type { Property } from '@/data/properties'
import { formatPrice } from '@/lib/format'
import { areaLabel, countRange, hasStartingPrice, isMultiUnit, unitNoun } from '@/lib/units'
import { PhotoPlaceholder } from '@/components/photo-placeholder'
import { usePrefetchProperty } from '@/hooks/use-prefetch-property'

export function PropertyCard({ property }: { property: Property }) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const prefetch = usePrefetchProperty()
  const images = property.images ?? []
  const total = Math.max(1, images.length)

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setCurrentIdx((prev) => (prev - 1 + total) % total)
  }

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setCurrentIdx((prev) => (prev + 1) % total)
  }

  // com várias unidades, cada número vira a faixa entre a menor e a maior
  const area = areaLabel(property)
  const bedrooms = countRange(property, 'bedrooms')
  const suites = countRange(property, 'suites')
  const parking = countRange(property, 'parking')

  const stats = [
    area ? { icon: Ruler, value: area } : null,
    bedrooms ? { icon: BedDouble, value: `${bedrooms} ${bedrooms === '1' ? 'qto' : 'qtos'}` } : null,
    suites ? { icon: ShowerHead, value: `${suites} ${/^(até )?1$/.test(suites) ? 'suíte' : 'suítes'}` } : null,
    parking ? { icon: Car, value: `${parking} ${/^(até )?1$/.test(parking) ? 'vaga' : 'vagas'}` } : null,
  ].filter(Boolean) as { icon: typeof Ruler; value: string }[]

  const onPreload = () => {
    if (property.code) prefetch(property.code)
  }

  return (
    <article
      data-card
      onMouseEnter={onPreload}
      onTouchStart={onPreload}
      onFocus={onPreload}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition-[transform,box-shadow] duration-500 ease-[var(--ease-out)] hover:-translate-y-1.5 hover:shadow-[var(--shadow-float)]"
    >
      {/* Imagem e Mini-Carrossel Interno */}
      <div className="group/carousel relative block aspect-[4/3] w-full overflow-hidden bg-surface">
        <Link
          to="/imovel/$code"
          params={{ code: property.code }}
          className="block h-full w-full"
          tabIndex={-1}
        >
          <div
            className="flex h-full transition-transform duration-500 ease-[var(--ease-out)]"
            style={{
              width: `${total * 100}%`,
              transform: `translateX(-${(currentIdx / total) * 100}%)`,
            }}
          >
            {images.length > 0 ? (
              images.map((imgUrl, idx) => (
                <div key={idx} className="h-full" style={{ width: `${100 / total}%` }}>
                  <img
                    src={imgUrl}
                    alt={`${property.title} — foto ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-105"
                  />
                </div>
              ))
            ) : (
              <PhotoPlaceholder />
            )}
          </div>
        </Link>

        <div aria-hidden className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-t from-night-950/45 via-transparent to-transparent opacity-70" />

        {/* Badge do Código do Imóvel (Texto >= 13px em caixa mista, sem tracking excessivo) */}
        <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2">
          <span className="rounded-full glass px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-white">
            Cód. {property.code}
          </span>
          {property.featured && (
            <span className="rounded-full bg-gradient-gold px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-night-950">
              Destaque
            </span>
          )}
        </div>

        {isMultiUnit(property) && (
          <span className="pointer-events-none absolute bottom-4 left-4 z-10 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-medium text-night-950">
            <Building2 className="h-3.5 w-3.5 text-brand-700" />
            {property.units.length} {unitNoun(property).toLowerCase()}s
          </span>
        )}

        {/* Botões do Mini-Carrossel Interno */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto anterior"
              className="absolute left-2.5 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-night-950/10 bg-white/95 text-night-950 opacity-0 transition-all duration-200 group-hover/carousel:opacity-100 hover:scale-105 active:scale-95 focus-visible:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Próxima foto"
              className="absolute right-2.5 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-night-950/10 bg-white/95 text-night-950 opacity-0 transition-all duration-200 group-hover/carousel:opacity-100 hover:scale-105 active:scale-95 focus-visible:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Indicadores do carrossel */}
        {total > 1 && (
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5" aria-hidden>
            {images.slice(0, 6).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setCurrentIdx(idx)
                }}
                aria-label={`Ir para foto ${idx + 1}`}
                className={`transition-all duration-300 ${
                  idx === currentIdx
                    ? 'h-1.5 w-4 rounded-full bg-white'
                    : 'h-1.5 w-1.5 rounded-full bg-white/70 hover:bg-white'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Conteúdo do Card */}
      <Link
        to="/imovel/$code"
        params={{ code: property.code }}
        className="flex flex-1 flex-col p-6 focus-visible:outline-offset-2"
      >
        {/* Localização */}
        <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-700" />
          <span className="truncate">
            {property.condominium
              ? `${property.condominium} · `
              : property.neighborhood
                ? `${property.neighborhood} · `
                : ''}
            {property.city || 'Londrina'}
          </span>
        </p>

        <h3 className="mt-2 line-clamp-1 font-display text-xl text-ink">{property.title}</h3>
        {property.subtitle && <p className="mt-1 line-clamp-1 text-small text-muted">{property.subtitle}</p>}

        <p
          className={`mt-4 font-display tracking-tight text-ink ${
            !property.price || property.price <= 0 ? 'text-xl italic text-muted' : 'text-3xl'
          }`}
        >
          {hasStartingPrice(property) && (
            <span className="block text-small tracking-normal text-muted">A partir de</span>
          )}
          {formatPrice(property)}
        </p>

        <div className="min-h-5 flex-1" />
        <ul className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-brand-200/70 pt-5 text-small text-muted">
          {stats.map(({ icon: Icon, value }) => (
            <li key={value} className="flex items-center gap-1.5 tabular">
              <Icon className="h-[18px] w-[18px] shrink-0 text-brand-700" />
              <span className="font-medium text-ink/80">{value}</span>
            </li>
          ))}
        </ul>
      </Link>

      <span aria-hidden className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-gold opacity-0 transition-opacity group-hover:opacity-100" />
    </article>
  )
}
