export type Purpose = 'venda' | 'aluguel'

export type PropertyType =
  | 'Apartamento'
  | 'Cobertura'
  | 'Casa em Condomínio'
  | 'Sobrado'
  | 'Terreno'
  | 'Studio'

/** Planta/unidade de um anúncio. */
export interface PropertyUnit {
  id: string
  price: number | null
  salePrice?: number | null
  rentPrice?: number | null
  condoFee?: number | null
  area: number
  builtArea?: number
  totalArea?: number
  bedrooms?: number
  suites?: number
  bathrooms?: number
  parking?: number
  /** Índice, em `Property.images`, da primeira foto desta unidade. */
  imageIndex?: number
}

export interface Property {
  code: string
  title: string
  subtitle: string
  description: string[]
  purpose: Purpose
  purposes?: Purpose[]
  type: PropertyType
  neighborhood: string
  city: string
  address: string
  /** Em anúncio com várias unidades, o menor valor entre elas. */
  price: number | null
  salePrice?: number | null
  rentPrice?: number | null
  condoFee?: number
  area: number
  bedrooms?: number
  suites?: number
  parking?: number
  images: string[]
  /**
   * Mesmas fotos de `images`, na largura de miniatura servida pela API.
   * Ausente nos dados de exemplo — quem consome cai de volta em `images`.
   */
  thumbnails?: string[]
  featured?: boolean
  videoUrl?: string
  features: string[]
  condoFeatures?: string[]
  condominium?: string
  /** Da menor para a maior área. Com mais de uma, o anúncio é multiunidade. */
  units: PropertyUnit[]
  /** Ponto no mapa. Ausente quando o anúncio esconde a localização. */
  location?: PropertyLocation
}

/**
 * Em `approximate` a API arredonda o ponto e manda o raio: o mapa mostra uma
 * área no bairro, nunca o endereço.
 */
export interface PropertyLocation {
  lat: number
  lng: number
  approximate: boolean
  radiusMeters?: number
}

const img = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

/** Larguras servidas no `srcset` — cobrem de celular a desktop 2x. */
const SRCSET_WIDTHS = [640, 960, 1400, 1920, 2560] as const

/**
 * `srcset` para as fotos de vitrine.
 *
 * O `src` sozinho entrega a mesma imagem para todo mundo: o hero pedia 2100px
 * de largura, e um celular baixava 250 kB onde 49 kB dariam o mesmo resultado
 * na tela. Como é o maior elemento da primeira dobra, esse peso caía direto no
 * LCP. Com o `srcset` o navegador escolhe a largura pelo viewport e pelo DPR.
 */
export const imgSrcSet = (id: string) =>
  SRCSET_WIDTHS.map((w) => `${img(id, w)} ${w}w`).join(', ')

/** Ids das fotos, para montar `srcset` além do `src` pronto em IMAGES. */
export const IMAGE_IDS = {
  heroNight: 'photo-1613490493576-7fde63acd811',
  heroLiving: 'photo-1618221195710-dd6b41faaea6',
  heroPool: 'photo-1600596542815-ffad4c1539a9',
} as const

export const IMAGES = {
  heroNight: img('photo-1613490493576-7fde63acd811', 2100),
  heroLiving: img('photo-1618221195710-dd6b41faaea6', 2100),
  heroPool: img('photo-1600596542815-ffad4c1539a9', 2100),
  broker: img('photo-1560250097-0b93528c311a', 1000),
  terrace: img('photo-1600585154526-990dced4db0d', 1200),
  condoHouse: img('photo-1600585154340-be6161a56a0c', 1200),
  sobrado: img('photo-1564013799919-ab600027ffc6', 1200),
  apartment: img('photo-1560448204-e02f11c3d0e2', 1200),
  cityA: img('photo-1449824913935-59a10b8d2000', 1200),
  cityB: img('photo-1486406146926-c627a92ad1ab', 1200),
  cityC: img('photo-1444723121867-7a241cacace9', 1200),
  cityD: img('photo-1477959858617-67f85cf4f1df', 1200),
}

export const neighborhoods = [
  { name: 'Gleba Palhano', image: IMAGES.cityB },
  { name: 'Jardim Higienópolis', image: IMAGES.cityA },
  { name: 'Jardim Piza', image: IMAGES.cityC },
  { name: 'Alphaville Londrina', image: IMAGES.cityD },
]

export const categories: { label: string; type: PropertyType; image: string }[] = [
  { label: 'Coberturas', type: 'Cobertura', image: IMAGES.terrace },
  { label: 'Casas em Condomínio', type: 'Casa em Condomínio', image: IMAGES.condoHouse },
  { label: 'Sobrados', type: 'Sobrado', image: IMAGES.sobrado },
  { label: 'Apartamentos', type: 'Apartamento', image: IMAGES.apartment },
]

export const testimonials = [
  {
    quote:
      'Uma das melhores experiências que já tive na compra de um imóvel. Corretores extremamente profissionais, que entendem de verdade o mercado de alto padrão. Fui acompanhado do início ao fim com total transparência.',
    author: 'Fernanda Savi',
    role: 'Compradora · Gleba Palhano',
  },
  {
    quote:
      'Confiei a venda da minha casa à equipe e o resultado superou as expectativas. Fotos impecáveis, divulgação estratégica e uma negociação conduzida com maestria e discrição.',
    author: 'Ricardo Almeida',
    role: 'Vendedor · Jardim Piza',
  },
  {
    quote:
      'Atendimento gentil, seguro e tranquilo, tanto na compra quanto na venda. Se você tem um imóvel de médio a alto padrão, procure um profissional desta imobiliária. Recomendo!',
    author: 'Marina Costa',
    role: 'Cliente · Jardim Higienópolis',
  },
]

export const WHATSAPP = '5543991708520'
export const PHONE = '(43) 99170-8520'
export const EMAIL = 'contato.armangni@gmail.com'
export const ADDRESS = 'Avenida Adhemar Pereira de Barros, 630 · Bela Suiça, Londrina - PR'
export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/armangni.imoveis/',
  facebook: 'https://www.facebook.com/imoveisarmangni/?locale=pt_BR',
  youtube: 'https://www.youtube.com/channel/UC9wtZuavR6-xkmxBVvbyr1g',
  linkedin: 'https://www.linkedin.com/company/armangni-neg%C3%B3cios-imobili%C3%A1rios/',
} as const

export const ANUNCIAR_WHATSAPP_LINK = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
  'Olá! Gostaria de anunciar meu imóvel com a Armangni Negócios Imobiliários.'
)}`
