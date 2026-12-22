import { cn } from '@/lib/utils'

/** Aviso de carregamento no lugar do mapa (não depende do Leaflet). */
export function MapLoading({ className }: { className?: string }) {
  return (
    <div
      role="status"
      className={cn('grid place-items-center bg-surface text-muted', className)}
    >
      <div className="flex flex-col items-center gap-3">
        <span
          aria-hidden
          className="h-9 w-9 animate-spin rounded-full border-[3px] border-brand-200 border-t-brand-700"
        />
        <span className="text-small font-medium">Carregando mapa…</span>
      </div>
    </div>
  )
}
