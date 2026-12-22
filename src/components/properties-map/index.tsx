import { lazy, Suspense } from 'react'
import { cn } from '@/lib/utils'
import type { Property } from '@/data/properties'
import { MapLoading } from './map-loading'

export { MapLoading } from './map-loading'

/** Mesma altura do mapa, para a página não pular quando ele chega. */
export const MAP_HEIGHT = {
  listing: 'h-[68svh] min-h-[420px] lg:h-[min(720px,calc(100svh-9rem))]',
  home: 'h-[60svh] min-h-[380px] lg:h-[560px]',
}

// O Leaflet só é baixado quando um mapa vai aparecer na tela.
const PropertiesMap = lazy(() => import('./properties-map'))

interface LazyPropertiesMapProps {
  /** Enquanto `undefined`, mostra o carregamento. */
  properties: Property[] | undefined
  heightClass: string
}

export function LazyPropertiesMap({ properties, heightClass }: LazyPropertiesMapProps) {
  const loading = <MapLoading className={cn('w-full rounded-3xl', heightClass)} />
  if (!properties) return loading
  return (
    <Suspense fallback={loading}>
      <PropertiesMap properties={properties} heightClass={heightClass} />
    </Suspense>
  )
}
