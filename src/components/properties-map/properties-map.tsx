import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import L from 'leaflet'
import 'leaflet.markercluster'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import type { Property } from '@/data/properties'
import { formatPrice } from '@/lib/format'
import { Maximize, Minimize, X } from '@/components/icons'
import { cn } from '@/lib/utils'
import { MapLoading } from './map-loading'

/**
 * Desenho do mapa: Stadia "Alidade Smooth", claro e discreto. Em localhost
 * funciona sem conta; em produção o Stadia libera pelo domínio cadastrado na
 * conta (sem chave no código). `VITE_MAP_TILES_URL` troca de provedor.
 */
const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env
const TILES_URL =
  env.VITE_MAP_TILES_URL ?? 'https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png'
const TILES_ATTRIBUTION =
  env.VITE_MAP_TILES_ATTRIBUTION ??
  '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

/** Centro de Londrina, para quando nenhum imóvel tem localização. */
const LONDRINA: L.LatLngTuple = [-23.3045, -51.1696]

/** "R$ 1,2 mi", "R$ 850 mil": cabe num marcador. */
function shortPrice(property: Property): string {
  const value = property.price
  if (!value || value < 1) return 'Consulte'
  const suffix = property.purpose === 'aluguel' ? '/mês' : ''
  if (value >= 1_000_000) {
    const mi = value / 1_000_000
    return `R$ ${mi.toLocaleString('pt-BR', { maximumFractionDigits: mi >= 10 ? 0 : 1 })} mi${suffix}`
  }
  if (value >= 10_000) return `R$ ${Math.round(value / 1000).toLocaleString('pt-BR')} mil${suffix}`
  return `R$ ${Math.round(value).toLocaleString('pt-BR')}${suffix}`
}

function pinIcon(property: Property, selected: boolean) {
  return L.divIcon({
    className: 'map-pin-wrap',
    html: `<span class="map-pin${selected ? ' is-selected' : ''}${property.location?.approximate ? ' is-approx' : ''}">${shortPrice(property)}</span>`,
    iconSize: undefined,
    iconAnchor: [0, 0],
  })
}

export interface PropertiesMapProps {
  properties: Property[]
  /** Altura do mapa fora da tela cheia. */
  heightClass: string
}

/** Mapa dos imóveis: preço em cada ponto, grupos que se abrem ao aproximar. */
export default function PropertiesMap({ properties, heightClass }: PropertiesMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.MarkerClusterGroup | null>(null)
  const areasRef = useRef<L.LayerGroup | null>(null)
  const markersRef = useRef(new Map<string, L.Marker>())
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [tilesReady, setTilesReady] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const located = useMemo(() => properties.filter((p) => p.location), [properties])
  const selected = located.find((p) => p.code === selectedCode) ?? null

  // Cria o mapa uma vez.
  useEffect(() => {
    if (!containerRef.current) return
    const map = L.map(containerRef.current, {
      center: LONDRINA,
      zoom: 12,
      zoomControl: false,
      scrollWheelZoom: true,
      attributionControl: true,
    })
    L.control.zoom({ position: 'topright' }).addTo(map)
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')
    L.tileLayer(TILES_URL, { attribution: TILES_ATTRIBUTION, maxZoom: 19 })
      .once('load', () => setTilesReady(true))
      .addTo(map)
    // Se o provedor do desenho falhar, o aviso não fica preso na tela.
    const giveUp = window.setTimeout(() => setTilesReady(true), 8000)

    const layer = L.markerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 48,
      iconCreateFunction: (cluster) =>
        L.divIcon({
          className: 'map-pin-wrap',
          html: `<span class="map-cluster">${cluster.getChildCount()}</span>`,
          iconSize: L.point(44, 44),
        }),
    })
    map.addLayer(layer)
    areasRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    layerRef.current = layer

    const resize = new ResizeObserver(() => map.invalidateSize())
    resize.observe(containerRef.current)
    return () => {
      window.clearTimeout(giveUp)
      resize.disconnect()
      map.remove()
      mapRef.current = null
      layerRef.current = null
      areasRef.current = null
    }
  }, [])

  // Redesenha os pontos quando o resultado da busca muda.
  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    const areas = areasRef.current
    if (!map || !layer || !areas) return
    layer.clearLayers()
    areas.clearLayers()
    markersRef.current.clear()

    const bounds: L.LatLngTuple[] = []
    for (const property of located) {
      const { lat, lng, approximate, radiusMeters } = property.location!
      const marker = L.marker([lat, lng], {
        icon: pinIcon(property, false),
        keyboard: true,
        title: `${property.subtitle} · ${formatPrice(property)}`,
        riseOnHover: true,
      })
      marker.on('click', () => setSelectedCode(property.code))
      layer.addLayer(marker)
      markersRef.current.set(property.code, marker)
      if (approximate && radiusMeters) {
        L.circle([lat, lng], {
          radius: radiusMeters,
          color: '#8a7a67',
          weight: 1,
          fillOpacity: 0.08,
          interactive: false,
        }).addTo(areas)
      }
      bounds.push([lat, lng])
    }

    if (bounds.length > 1) map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 })
    else if (bounds.length === 1) map.setView(bounds[0], 15)
    else map.setView(LONDRINA, 12)

    setSelectedCode((code) => (code && located.some((p) => p.code === code) ? code : null))
  }, [located])

  // Destaca o ponto escolhido.
  useEffect(() => {
    for (const property of located) {
      markersRef.current.get(property.code)?.setIcon(pinIcon(property, property.code === selectedCode))
    }
  }, [selectedCode, located])

  // Tela cheia: a página por trás não rola e Esc fecha.
  useEffect(() => {
    if (!expanded) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setExpanded(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [expanded])

  const hidden = properties.length - located.length

  return (
    <div
      className={cn(
        'overflow-hidden bg-surface',
        expanded ? 'fixed inset-0 z-[60]' : 'relative rounded-3xl shadow-soft'
      )}
    >
      {/* A classe do elemento do Leaflet nunca muda: o React apagaria as dele. */}
      <div className={cn('w-full', expanded ? 'h-[100svh]' : heightClass)}>
        <div ref={containerRef} role="region" aria-label="Mapa dos imóveis" className="h-full w-full" />
      </div>

      {!tilesReady && <MapLoading className="absolute inset-0 z-[600]" />}

      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-label={expanded ? 'Sair da tela cheia' : 'Ver mapa em tela cheia'}
        title={expanded ? 'Sair da tela cheia' : 'Tela cheia'}
        className="absolute right-[10px] top-[86px] z-[500] grid h-[34px] w-[34px] place-items-center rounded-[4px] border-2 border-black/20 bg-white bg-clip-padding text-ink hover:bg-surface"
      >
        {expanded ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
      </button>

      {hidden > 0 && (
        <p className="pointer-events-none absolute left-3 top-3 z-[500] rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-medium text-muted shadow-soft">
          {hidden} {hidden === 1 ? 'imóvel sem localização' : 'imóveis sem localização'} no mapa
        </p>
      )}

      {selected && (
        <div className="absolute inset-x-3 bottom-8 z-[500] sm:left-auto sm:right-4 sm:bottom-9 sm:w-[340px]">
          <div className="relative flex gap-3 rounded-2xl bg-white p-2.5 shadow-[var(--shadow-float)]">
            <Link
              to="/imovel/$code"
              params={{ code: selected.code }}
              className="flex min-w-0 flex-1 gap-3"
            >
              <img
                src={selected.thumbnails?.[0] ?? selected.images[0]}
                alt=""
                className="h-[84px] w-[96px] shrink-0 rounded-xl bg-surface object-cover"
              />
              <div className="min-w-0 flex-1 py-0.5 pr-6">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-800">
                  {selected.type || selected.title}
                </div>
                <div className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink">{selected.subtitle}</div>
                <div className="mt-1 font-display text-base text-ink">{formatPrice(selected)}</div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSelectedCode(null)}
              aria-label="Fechar"
              className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
