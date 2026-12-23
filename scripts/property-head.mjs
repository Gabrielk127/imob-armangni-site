export const SITE = 'Armangni Negócios Imobiliários'

/** Escapa o que vai para dentro de um atributo HTML. */
export const attr = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

export function buildPublicApiUrl(apiBase, org, path, params = {}) {
  const base = (apiBase ?? '').replace(/\/$/, '')
  const query = new URLSearchParams(params)
  if (org) query.set('org', org)
  const suffix = query.size ? `?${query}` : ''
  return `${base}${path}${suffix}`
}

/** Primeiro parágrafo da descrição, ou uma frase montada com o que há. */
export function describeProperty(property) {
  const first = (property.description ?? '').split(/\n\s*\n/)[0]?.trim()
  if (first) return first

  const local = [property.address?.neighborhood, property.address?.city]
    .filter(Boolean)
    .join(', ')

  return [property.title, local && `em ${local}`].filter(Boolean).join(' ')
}

/**
 * Troca as meta tags do template pelo conteúdo do imóvel.
 *
 * O `index.html` do build não traz `description`/`og:title`/`og:description`
 * (elas são declaradas por rota, em `lib/seo.ts`), então aqui elas são
 * inseridas logo após o `<title>`, que é o único que já existe e precisa ser
 * substituído.
 */
export function renderPropertyHead(template, property, detail, siteUrl = '') {
  const name = property.title || `Imóvel ${property.code}`
  const title = `${name} — ${property.code} · ${SITE}`
  const description = describeProperty(detail ?? property)
  const image = detail?.images?.[0]?.url ?? property.coverImage
  const cleanSiteUrl = (siteUrl ?? '').replace(/\/$/, '')

  const tags = [
    `<meta name="description" content="${attr(description)}" />`,
    `<meta property="og:title" content="${attr(title)}" />`,
    `<meta property="og:description" content="${attr(description)}" />`,
    image ? `<meta property="og:image" content="${attr(image)}" />` : '',
    cleanSiteUrl
      ? `<meta property="og:url" content="${attr(`${cleanSiteUrl}/imovel/${property.code}`)}" />`
      : '',
    cleanSiteUrl
      ? `<link rel="canonical" href="${attr(`${cleanSiteUrl}/imovel/${property.code}`)}" />`
      : '',
  ].filter(Boolean)

  // Remove a descrição e as tags og padrão da home (título, descrição e
  // imagem) para que só as do imóvel fiquem na página.
  const cleaned = template
    .replace(/<meta\s+name=["']description["'][^>]*>\s*/gi, '')
    .replace(
      /<meta\s+property=["']og:(title|description|image(:[a-z]+)?|url)["'][^>]*>\s*/gi,
      ''
    )

  return cleaned.replace(
    /<title>[\s\S]*?<\/title>/,
    () => `<title>${attr(title)}</title>\n    ${tags.join('\n    ')}`
  )
}
