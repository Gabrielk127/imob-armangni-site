import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import '@fontsource/poppins/latin-300.css'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/playfair-display/latin-400.css'
import '@fontsource/playfair-display/latin-500.css'
import '@fontsource/playfair-display/latin-400-italic.css'
import './index.css'
import { queryClient } from '@/lib/query-client'
import { loadTracking } from '@/lib/tracking'
import { routeTree } from './routeTree.gen'

const router = createRouter({
  routeTree,
  // O queryClient entra no contexto para os `loader` das rotas aquecerem o
  // mesmo cache que os componentes leem — ver `api/query-options.ts`.
  context: { queryClient },
  defaultPreload: 'intent',
  // Recomendado quando o React Query é o dono do cache: o router não guarda
  // cópia própria do resultado do loader.
  defaultPreloadStaleTime: 0,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

void loadTracking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
)
