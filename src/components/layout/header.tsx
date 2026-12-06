import { useState, useEffect } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion'
import { Menu, X } from '@/components/icons'
import logoBranco from '@/images/logo-branco.png'
import { ANUNCIAR_WHATSAPP_LINK } from '@/data/properties'
import { cn } from '@/lib/utils'

type NavItem = {
  label: string
  to: '/' | '/imoveis'
  search?: Record<string, string>
  hash?: string
}

const navigation: NavItem[] = [
  { label: 'Destaques', to: '/imoveis', search: { destaque: 'true' } },
  { label: 'Comprar', to: '/imoveis', search: { finalidade: 'venda' } },
  { label: 'Alugar', to: '/imoveis', search: { finalidade: 'aluguel' } },
  { label: 'Imóveis', to: '/imoveis' },
  { label: 'Contato', to: '/', hash: 'contato' },
]

/** Logo oficial. `dark` = sobre fundo escuro (branco); senão inverte para grafite. */
export function Logo({ dark = true }: { dark?: boolean }) {
  return (
    <Link to="/" className="group flex items-center focus-visible:outline-offset-4">
      <img
        src={logoBranco}
        alt="Armangni Negócios Imobiliários"
        width={180}
        height={44}
        className={cn(
          'h-8 w-auto object-contain transition-[filter,opacity] duration-500 group-hover:opacity-90 sm:h-10',
          !dark && 'invert',
        )}
      />
    </Link>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  const { pathname } = useLocation()

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))

  // Só a home tem hero escuro em tela cheia: nas outras páginas o header já nasce claro.
  const overHero = pathname === '/' && !scrolled && !open
  const light = !overHero

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 22, stiffness: 110 }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 w-full transition-all duration-500',
          light
            ? 'border-b border-brand-200/70 bg-paper/85 py-3 shadow-soft backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent py-5',
        )}
      >
        <div className="container-page flex items-center justify-between">
          <Logo dark={!light} />

          <nav aria-label="Navegação principal" className="hidden items-center gap-9 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                search={item.search}
                hash={item.hash}
                className={cn(
                  'text-small tracking-wide transition-colors hover:text-brand-700',
                  light ? 'text-ink/80' : 'text-white/85 hover:text-brand-300',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={ANUNCIAR_WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'hidden h-10 items-center rounded-full border px-5 text-small font-medium transition-all sm:inline-flex',
                light
                  ? 'border-brand-700/50 text-brand-800 hover:bg-brand-700 hover:text-white'
                  : 'border-brand-300/60 bg-white/5 text-brand-200 backdrop-blur-md hover:bg-brand-300 hover:text-night-950',
              )}
            >
              Anuncie seu imóvel
            </a>

            <button
              type="button"
              aria-label={open ? 'Fechar menu' : 'Abrir menu de navegação'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className={cn(
                'grid h-11 w-11 place-items-center rounded-full transition-transform active:scale-95 md:hidden',
                light ? 'text-ink hover:bg-surface' : 'text-white hover:bg-white/10',
              )}
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-4 top-20 z-40 flex flex-col gap-5 rounded-3xl glass-light p-6 md:hidden"
          >
            <nav className="flex flex-col gap-4">
              {navigation.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  search={item.search}
                  hash={item.hash}
                  onClick={() => setOpen(false)}
                  className="font-display text-xl text-ink transition-colors hover:text-brand-700"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <a
              href={ANUNCIAR_WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-full bg-night-950 text-body font-medium text-white hover:bg-night-700"
            >
              Anuncie seu imóvel
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
