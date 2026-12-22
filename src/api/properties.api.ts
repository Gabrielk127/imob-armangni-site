import { getJson } from '@/lib/http'
import type { Property, PropertyLocation, PropertyUnit, Purpose } from '@/data/properties'

/** Formato devolvido por `/public/properties`. */
interface PublicAddress {
  precision?: 'EXACT' | 'APPROXIMATE'
  street?: string
  number?: string
  complement?: string | null
  neighborhood?: string
  city?: string
  state?: string
  postalCode?: string
  latitude?: number | null
  longitude?: number | null
  radiusMeters?: number
}

interface PublicUnit {
  id: string
  salePrice: number | null
  rentPrice: number | null
  condoFee?: number | null
  builtArea: number | null
  totalArea: number | null
  bedrooms: number | null
  suites: number | null
  bathrooms: number | null
  parkingSpaces: number | null
  images?: { url: string; thumbnailUrl?: string }[]
  features?: { name: string; value: string; group: string }[]
}

interface PublicPropertyListItem {
  id: string
  code: string
  title: string
  description: string | null
  videoUrl?: string | null
  purpose: 'SALE' | 'RENT' | 'SALE_AND_RENT'
  condoFee?: number | null
  isFeatured: boolean
  type: { id: string; name: string } | null
  condominium: { id: string; name: string } | null
  address: PublicAddress | null
  coverImage: string | null
  units: PublicUnit[]
}

interface PublicCondominium {
  id: string
  name: string
  description: string | null
  address: PublicAddress | null
  images: { url: string; thumbnailUrl?: string }[]
  amenities: { name: string; value: string; group: string }[]
}

interface PublicPropertyDetail
  extends Omit<PublicPropertyListItem, 'coverImage' | 'condominium'> {
  images: { url: string; thumbnailUrl?: string }[]
  condominium: PublicCondominium | null
}

export interface PublicListMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

/** Filtros aceitos por `/public/properties`. */
export interface PropertyQuery {
  page?: number
  limit?: number
  search?: string
  purpose?: 'SALE' | 'RENT' | 'SALE_AND_RENT'
  typeId?: string
  neighborhood?: string
  city?: string
  minPrice?: number
  maxPrice?: number
  minArea?: number
  maxArea?: number
  minBedrooms?: number
  minSuites?: number
  minParkingSpaces?: number
  isFeatured?: boolean
  sortBy?: 'price' | 'area' | 'title' | 'createdAt' | 'relevance'
  sortOrder?: 'asc' | 'desc'
}

// ── Tradução para o modelo que as telas já usam ──

/**
 * O site trabalha com uma finalidade só; um imóvel de venda e locação aparece
 * como venda. Os filtros continuam pegando os dois lados porque quem filtra é
 * a API.
 */
function toPurpose(purpose: PublicPropertyListItem['purpose']): Purpose {
  return purpose === 'RENT' ? 'aluguel' : 'venda'
}

function toPurposes(purpose: PublicPropertyListItem['purpose']): Purpose[] {
  if (purpose === 'SALE_AND_RENT') return ['venda', 'aluguel']
  return [toPurpose(purpose)]
}

function positiveOrNull(value: number | null | undefined): number | null {
  return value && value > 0 ? value : null
}

function priceOf(
  unit: PublicUnit,
  purpose: PublicPropertyListItem['purpose']
): number | null {
  if (purpose === 'RENT') return positiveOrNull(unit.rentPrice)
  if (purpose === 'SALE') return positiveOrNull(unit.salePrice)
  return positiveOrNull(unit.salePrice) ?? positiveOrNull(unit.rentPrice)
}

/** A API não garante ordem, então o site ordena por área (e valor no empate). */
function toUnits(
  units: PublicUnit[],
  purpose: PublicPropertyListItem['purpose'],
  imageIndexes: Map<string, number>
): PropertyUnit[] {
  return units
    .map((unit) => ({
      id: unit.id,
      price: priceOf(unit, purpose),
      salePrice: positiveOrNull(unit.salePrice),
      rentPrice: positiveOrNull(unit.rentPrice),
      condoFee: positiveOrNull(unit.condoFee),
      area: unit.builtArea || unit.totalArea || 0,
      builtArea: unit.builtArea ?? undefined,
      totalArea: unit.totalArea ?? undefined,
      bedrooms: unit.bedrooms ?? undefined,
      suites: unit.suites ?? undefined,
      bathrooms: unit.bathrooms ?? undefined,
      parking: unit.parkingSpaces ?? undefined,
      imageIndex: imageIndexes.get(unit.id),
    }))
    .sort((a, b) => a.area - b.area || (a.price ?? 0) - (b.price ?? 0))
}

/** Em localização aproximada a API não envia rua nem número. */
function addressLine(address: PublicAddress | null | undefined): string {
  if (!address) return ''
  return [address.street, address.number].filter(Boolean).join(', ')
}

function toLocation(
  address: PublicAddress | null | undefined
): PropertyLocation | undefined {
  const lat = address?.latitude
  const lng = address?.longitude
  if (typeof lat !== 'number' || typeof lng !== 'number') return undefined
  const approximate = address?.precision === 'APPROXIMATE'
  return {
    lat,
    lng,
    approximate,
    radiusMeters: approximate ? (address?.radiusMeters ?? 1000) : undefined,
  }
}

function toParagraphs(description: string | null): string[] {
  if (!description) return []
  return description
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

function toProperty(
  item: PublicPropertyListItem,
  extra: {
    images?: string[]
    thumbnails?: string[]
    features?: string[]
    condoFeatures?: string[]
    imageIndexes?: Map<string, number>
  } = {}
): Property {
  const units = toUnits(item.units, item.purpose, extra.imageIndexes ?? new Map())
  const unit = units[0]
  const prices = units
    .map((u) => u.price)
    .filter((price): price is number => price !== null)
  const salePrices = units
    .map((u) => u.salePrice)
    .filter((price): price is number => price != null)
  const rentPrices = units
    .map((u) => u.rentPrice)
    .filter((price): price is number => price != null)
  const condoFees = units
    .map((u) => u.condoFee)
    .filter((fee): fee is number => fee != null)
  const itemCondoFee = positiveOrNull(item.condoFee)

  return {
    code: item.code,
    // o card usa `title` como rótulo curto (o tipo) e `subtitle` como chamada
    title: item.type?.name ?? 'Imóvel',
    subtitle: item.title,
    description: toParagraphs(item.description),
    purpose: toPurpose(item.purpose),
    purposes: toPurposes(item.purpose),
    type: (item.type?.name ?? '') as Property['type'],
    neighborhood: item.address?.neighborhood ?? '',
    city: item.address?.city ?? '',
    address: addressLine(item.address),
    price: prices.length > 0 ? Math.min(...prices) : null,
    salePrice: salePrices.length > 0 ? Math.min(...salePrices) : null,
    rentPrice: rentPrices.length > 0 ? Math.min(...rentPrices) : null,
    condoFee:
      condoFees.length > 0
        ? Math.min(...condoFees)
        : (itemCondoFee ?? undefined),
    area: unit?.area ?? 0,
    bedrooms: unit?.bedrooms,
    suites: unit?.suites,
    parking: unit?.parking,
    images: extra.images ?? (item.coverImage ? [item.coverImage] : []),
    thumbnails: extra.thumbnails,
    featured: item.isFeatured,
    videoUrl: item.videoUrl ?? undefined,
    features: extra.features ?? [],
    condoFeatures: extra.condoFeatures,
    condominium: item.condominium?.name ?? undefined,
    units,
    location: toLocation(item.address),
  }
}

// ── Chamadas ──

export const findAllProperties = async (
  query: PropertyQuery = {}
): Promise<{ data: Property[]; meta: PublicListMeta }> => {
  const response = await getJson<{
    data: PublicPropertyListItem[]
    meta: PublicListMeta
  }>('/public/properties', query as Record<string, string | number | boolean>)

  return {
    data: response.data.map((item) => toProperty(item)),
    meta: response.meta,
  }
}

export const findPropertyByCode = async (
  code: string
): Promise<Property | null> => {
  const detail = await getJson<PublicPropertyDetail>(
    `/public/properties/${encodeURIComponent(code)}`
  )

  // As fotos do imóvel primeiro, depois as das unidades. As duas listas andam
  // em paralelo — `images` para a galeria em tamanho grande e `thumbnails`
  // para a tira de seleção, que renderiza todas de uma vez num quadro de 112px.
  const all = [
    ...detail.images,
    ...detail.units.flatMap((unit) => unit.images ?? []),
  ]

  // onde começam as fotos de cada unidade dentro da galeria
  const imageIndexes = new Map<string, number>()
  let nextIndex = detail.images.length
  for (const unit of detail.units) {
    const count = unit.images?.length ?? 0
    if (count > 0) imageIndexes.set(unit.id, nextIndex)
    nextIndex += count
  }

  return toProperty(detail as unknown as PublicPropertyListItem, {
    images: all.map((image) => image.url),
    thumbnails: all.map((image) => image.thumbnailUrl ?? image.url),
    imageIndexes,
    // as unidades repetem atributos entre si — daí o Set
    // atributos booleanos entram só com o nome; os demais como "nome: valor"
    features: [...new Set(detail.units
      .flatMap((unit) => unit.features ?? [])
      .map((feature) =>
        feature.value === 'true' || feature.value === ''
          ? feature.name
          : `${feature.name}: ${feature.value}`
      ))],
    condoFeatures: detail.condominium?.amenities.map(
      (amenity) => amenity.name
    ),
  })
}

export const findPropertyTypes = async (): Promise<
  { id: string; name: string }[]
> => getJson<{ id: string; name: string }[]>('/public/property-types')

export const findNeighborhoods = async (): Promise<string[]> =>
  getJson<string[]>('/public/neighborhoods')
