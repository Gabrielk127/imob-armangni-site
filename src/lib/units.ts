import type { Property, PropertyUnit } from '@/data/properties'
import { formatArea, formatPrice } from '@/lib/format'

/** Anúncio com mais de uma planta/unidade (lançamentos, loteamentos). */
export function isMultiUnit(property: Property): boolean {
  return property.units.length > 1
}

/** "Planta" para o que é construído, "Lote" para terreno. */
export function unitNoun(property: Property): string {
  return /terreno|lote/i.test(property.type) ? 'Lote' : 'Planta'
}

export function unitName(property: Property, unit: PropertyUnit): string {
  return `${unitNoun(property)} ${property.units.indexOf(unit) + 1}`
}

type NumericKey = 'area' | 'bedrooms' | 'suites' | 'bathrooms' | 'parking'

function bounds(property: Property, key: NumericKey): [number, number] | null {
  const values = property.units
    .map((unit) => unit[key])
    // área zerada é dado faltando; zero vaga é informação
    .filter((value): value is number => value != null && (key !== 'area' || value > 0))
  if (values.length === 0) return null
  return [Math.min(...values), Math.max(...values)]
}

/** "1", "1 a 3", "até 2" — ou `null` quando nenhuma unidade tem o atributo. */
export function countRange(property: Property, key: NumericKey): string | null {
  const range = bounds(property, key)
  if (!range || range[1] === 0) return null
  if (range[0] === 0) return `até ${range[1]}`
  return range[0] === range[1] ? `${range[0]}` : `${range[0]} a ${range[1]}`
}

/** "32 m²" ou "31,97 a 51,52 m²". */
export function areaLabel(property: Property): string | null {
  const range = bounds(property, 'area')
  if (!range) return null
  const [min, max] = range
  return min === max ? formatArea(max) : `${min.toLocaleString('pt-BR')} a ${formatArea(max)}`
}

/** `property.price` já é o menor valor; avisa quando há unidades mais caras. */
export function hasStartingPrice(property: Property): boolean {
  if (!property.price) return false
  return property.units.some((unit) => unit.price !== property.price)
}

export function unitPriceLabel(property: Property, unit: PropertyUnit): string {
  return formatPrice({ price: unit.price, purpose: property.purpose })
}
