import { buildPublicApiUrl, renderPropertyHead } from './scripts/property-head.mjs'

export const config = {
  matcher: '/imovel/:path*',
}

/**
 * Vercel Routing Middleware: garante `<head>` dinâmico (title, description,
 * og:*) também para imóveis cadastrados após o último build/prerender.
 *
 * Em caso de erro ou ausência de configuração, retorna `undefined` para que
 * a Vercel siga com o arquivo pré-renderizado (se existir) ou `/index.html`.
 */
export default async function middleware(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return
  }

  const apiUrl = process.env.VITE_API_URL
  if (!apiUrl) {
    return
  }

  const url = new URL(request.url)
  const match = url.pathname.match(/^\/imovel\/([^/]+?)\/?$/)
  if (!match) {
    return
  }

  try {
    const code = decodeURIComponent(match[1])
    if (!code || code.includes('.')) {
      return
    }

    const endpoint = buildPublicApiUrl(
      apiUrl,
      process.env.VITE_API_ORG,
      `/public/properties/${encodeURIComponent(code)}`
    )

    const [templateRes, detailRes] = await Promise.all([
      fetch(new URL('/index.html', url.origin), {
        signal: AbortSignal.timeout(2000),
      }),
      fetch(endpoint, {
        signal: AbortSignal.timeout(2000),
      }),
    ])

    if (!templateRes.ok || !detailRes.ok) {
      return
    }

    const [template, detail] = await Promise.all([
      templateRes.text(),
      detailRes.json(),
    ])

    const siteUrl = process.env.VITE_SITE_URL || url.origin
    const html = renderPropertyHead(template, detail, detail, siteUrl)

    return new Response(html, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    })
  } catch {
    return
  }
}
