import { MessageCircle } from '@/components/icons'
import type { Property, PropertyUnit } from '@/data/properties'
import { formatArea } from '@/lib/format'
import { countRange, unitName, unitNoun, unitPriceLabel } from '@/lib/units'

interface UnitsTableProps {
  property: Property
  activeUnitId: string | null
  onSelect: (unit: PropertyUnit) => void
  whatsappHref: (unit: PropertyUnit) => string
}

function UnitDot({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border transition-colors ${
        active ? 'border-night-950 bg-night-950' : 'border-brand-500 bg-white'
      }`}
    >
      {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
    </span>
  )
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

/** Compara as plantas de um anúncio; escolher uma atualiza preço e números da página. */
export function UnitsTable({ property, activeUnitId, onSelect, whatsappHref }: UnitsTableProps) {
  const { units } = property

  // Colunas sem nenhum dado só fariam ruído (ex.: quartos em loteamento).
  const showBedrooms = countRange(property, 'bedrooms') !== null
  const showBathrooms = countRange(property, 'bathrooms') !== null
  const showParking = countRange(property, 'parking') !== null
  const splitArea = units.some(
    (u) => u.totalArea && u.builtArea && u.totalArea !== u.builtArea
  )

  const area = (value?: number) => (value ? formatArea(value) : '—')

  return (
    <section
      id="unidades"
      aria-labelledby="unidades-titulo"
      className="@container scroll-mt-28 rounded-card bg-white p-5 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="unidades-titulo" className="font-display text-2xl font-light text-ink">
          Unidades disponíveis
        </h2>
        <p className="text-small text-muted">
          {units.length} {unitNoun(property).toLowerCase()}s · selecione para comparar
        </p>
      </div>

      {/* Pouco espaço: uma linha por planta */}
      <ul className="mt-5 space-y-2.5 @min-[620px]:hidden">
        {units.map((unit) => {
          const active = unit.id === activeUnitId
          const details = [
            unit.totalArea && unit.totalArea !== unit.area ? `${formatArea(unit.totalArea)} total` : null,
            showBedrooms && unit.bedrooms ? plural(unit.bedrooms, 'quarto', 'quartos') : null,
            unit.suites ? plural(unit.suites, 'suíte', 'suítes') : null,
            showBathrooms && unit.bathrooms ? plural(unit.bathrooms, 'banheiro', 'banheiros') : null,
            showParking && unit.parking ? plural(unit.parking, 'vaga', 'vagas') : null,
          ].filter(Boolean)
          return (
            <li
              key={unit.id}
              className={`overflow-hidden rounded-2xl transition-colors ${
                active ? 'bg-surface ring-1 ring-night-950' : 'bg-surface/60'
              }`}
            >
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(unit)}
                className="flex w-full items-start gap-3 p-4 text-left"
              >
                <span className="mt-1">
                  <UnitDot active={active} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-medium text-ink">
                      {unitName(property, unit)} · {area(unit.area)}
                    </span>
                    <span className="tabular text-small font-semibold text-ink">
                      {unitPriceLabel(property, unit)}
                    </span>
                  </span>
                  {details.length > 0 && (
                    <span className="mt-0.5 block text-small text-muted">{details.join(' · ')}</span>
                  )}
                </span>
              </button>
              {active && (
                <a
                  href={whatsappHref(unit)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center gap-2 border-t border-brand-200 px-4 py-2.5 text-small font-medium text-ink"
                >
                  <MessageCircle className="h-4 w-4" />
                  Perguntar sobre esta opção
                </a>
              )}
            </li>
          )
        })}
      </ul>

      {/* Coluna larga: tabela */}
      <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-brand-200/70 @min-[620px]:block">
        <table className="w-full text-left text-small tabular">
          <thead className="bg-surface/70 text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              <th scope="col" className="px-3 py-3 xl:px-4 font-medium">{unitNoun(property)}</th>
              <th scope="col" className="px-3 py-3 xl:px-4 font-medium">Área</th>
              {showBedrooms && <th scope="col" className="px-3 py-3 xl:px-4 font-medium">Quartos</th>}
              {showBathrooms && <th scope="col" className="px-3 py-3 xl:px-4 font-medium">Banheiros</th>}
              {showParking && <th scope="col" className="px-3 py-3 xl:px-4 font-medium">Vagas</th>}
              <th scope="col" className="px-3 py-3 xl:px-4 text-right font-medium">Valor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-200/70">
            {units.map((unit) => {
              const active = unit.id === activeUnitId
              return (
                <tr
                  key={unit.id}
                  onClick={() => onSelect(unit)}
                  className={`cursor-pointer transition-colors ${
                    active ? 'bg-surface' : 'hover:bg-surface/50'
                  }`}
                >
                  <th scope="row" className="p-0 font-medium text-ink">
                    {/* o clique sobe para a linha; o botão existe para o teclado */}
                    <button
                      type="button"
                      aria-pressed={active}
                      className="flex min-h-13 w-full items-center gap-3 whitespace-nowrap px-3 py-3 xl:px-4 text-left -outline-offset-2"
                    >
                      <UnitDot active={active} />
                      {unitName(property, unit)}
                    </button>
                  </th>
                  <td className="whitespace-nowrap px-3 py-3 xl:px-4 text-ink">
                    {area(unit.area)}
                    {splitArea && unit.totalArea && unit.totalArea !== unit.area ? (
                      <span className="block text-xs text-muted">{area(unit.totalArea)} total</span>
                    ) : null}
                  </td>
                  {showBedrooms && (
                    <td className="whitespace-nowrap px-3 py-3 xl:px-4 text-ink">
                      {unit.bedrooms ?? '—'}
                      {unit.suites ? (
                        <span className="block text-xs text-muted">
                          {plural(unit.suites, 'suíte', 'suítes')}
                        </span>
                      ) : null}
                    </td>
                  )}
                  {showBathrooms && <td className="px-3 py-3 xl:px-4 text-ink">{unit.bathrooms ?? '—'}</td>}
                  {showParking && <td className="px-3 py-3 xl:px-4 text-ink">{unit.parking ?? '—'}</td>}
                  <td className="whitespace-nowrap px-3 py-3 xl:px-4 text-right font-semibold text-ink">
                    {unitPriceLabel(property, unit)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
