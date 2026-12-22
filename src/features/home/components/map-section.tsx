import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from '@/components/icons'
import { SectionHeading } from '@/components/section-heading'
import { buttonClass } from '@/components/ui/button'
import { LazyPropertiesMap, MapLoading, MAP_HEIGHT } from '@/components/properties-map'
import { usePropertiesList } from '@/hooks/use-properties-list'

/**
 * Mapa com todos os imóveis, logo abaixo da capa. Só busca os dados e baixa o
 * Leaflet quando a seção está perto de entrar na tela.
 */
export function MapSection() {
  const ref = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || near) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNear(true),
      { rootMargin: '400px 0px' }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [near])

  const { data } = usePropertiesList({ page: 1, limit: 100 }, { enabled: near })

  return (
    <section ref={ref} id="mapa" className="bg-surface/60 py-16 sm:py-24">
      <div className="container-page">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Explore no mapa"
            title="Veja onde estão nossos imóveis"
            description="Navegue por Londrina e região e encontre o imóvel no bairro que você procura."
            className="max-w-4xl"
          />
          <div>
            <Link
              to="/imoveis"
              search={{ ver: 'mapa' }}
              className={buttonClass({ variant: 'outline', size: 'sm', className: 'text-small' })}
            >
              Abrir mapa com filtros
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8">
          {near ? (
            <LazyPropertiesMap properties={data?.data} heightClass={MAP_HEIGHT.home} />
          ) : (
            <MapLoading className={`w-full rounded-3xl ${MAP_HEIGHT.home}`} />
          )}
        </div>
      </div>
    </section>
  )
}
