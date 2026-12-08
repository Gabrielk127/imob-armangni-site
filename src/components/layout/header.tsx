import { useState, useEffect } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion'
import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, Menu, MessageCircle, Phone, X, Youtube } from '@/components/icons'
import logoBranco from '@/images/logo-branco.png'
import { ANUNCIAR_WHATSAPP_LINK, EMAIL, PHONE, SOCIAL_LINKS, WHATSAPP } from '@/data/properties'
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
  const overHero = pathname === '/' && !scrolled
  const light = !overHero

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      html.style.overflow = prev
      window.removeEventListener('keydown', onKey)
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

      <MobileDrawer open={open} onClose={() => setOpen(false)} />
    </>
  )
}

const socials = [
  { icon: Instagram, label: 'Instagram', href: SOCIAL_LINKS.instagram },
  { icon: Facebook, label: 'Facebook', href: SOCIAL_LINKS.facebook },
  { icon: Youtube, label: 'YouTube', href: SOCIAL_LINKS.youtube },
  { icon: Linkedin, label: 'LinkedIn', href: SOCIAL_LINKS.linkedin },
]

const EASE = [0.22, 1, 0.36, 1] as const

/** Menu lateral do celular: painel que desliza da direita com revelação em cortina e itens em cascata. */
function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <motion.button
            type="button"
            aria-label="Fechar menu"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 bg-night-950/55 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%', clipPath: 'inset(0 0 0 100% round 2rem 0 0 2rem)' }}
            animate={{ x: 0, clipPath: 'inset(0 0 0 0% round 2rem 0 0 2rem)' }}
            exit={{ x: '100%', clipPath: 'inset(0 0 0 100% round 2rem 0 0 2rem)' }}
            transition={{ duration: 0.6, ease: EASE }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.x > 90 || info.velocity.x > 500) onClose()
            }}
            className="absolute inset-y-0 right-0 flex w-[min(88vw,380px)] flex-col overflow-hidden rounded-l-[2rem] bg-gradient-night text-white shadow-[var(--shadow-float)]"
          >
            <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-500/25 blur-3xl" />
            <span aria-hidden className="pointer-events-none absolute -bottom-10 -right-4 select-none font-display text-[16rem] leading-none text-white/[0.04]">A</span>

            <div className="relative flex items-center justify-between px-6 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
              <img src={logoBranco} alt="Armangni" width={140} height={34} className="h-8 w-auto" />
              <motion.button
                type="button"
                onClick={onClose}
                aria-label="Fechar menu"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4, ease: EASE }}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 active:scale-95"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <motion.nav
              className="relative flex-1 overflow-y-auto px-6 pt-6"
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.18 } }, hidden: {} }}
            >
              <motion.span
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
                className="eyebrow mb-4 block text-brand-300"
              >
                Navegação
              </motion.span>
              <ul className="space-y-1">
                {navigation.map((item, i) => (
                  <motion.li
                    key={item.label}
                    variants={{
                      hidden: { opacity: 0, x: 40, filter: 'blur(6px)' },
                      show: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE } },
                    }}
                  >
                    <Link
                      to={item.to}
                      search={item.search}
                      hash={item.hash}
                      onClick={onClose}
                      className="group flex items-center justify-between border-b border-white/10 py-4"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="w-5 font-sans text-[11px] tabular text-brand-300/70">0{i + 1}</span>
                        <span className="font-display text-[1.75rem] leading-none text-white transition-colors group-active:text-brand-300">
                          {item.label}
                        </span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-white/40 transition-transform group-active:translate-x-0.5 group-active:-translate-y-0.5" />
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.nav>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ delay: 0.45, duration: 0.5, ease: EASE }}
              className="relative space-y-4 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6"
            >
              <a
                href={ANUNCIAR_WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="flex h-13 items-center justify-center gap-2 rounded-full border border-white/20 bg-gradient-gold py-3.5 font-medium text-night-950 shadow-gold"
              >
                Anuncie seu imóvel
              </a>
              <div className="grid grid-cols-2 gap-2 text-small">
                <a
                  href={`https://wa.me/${WHATSAPP}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 py-3"
                >
                  <MessageCircle className="h-4 w-4 text-brand-300" /> WhatsApp
                </a>
                <a href={`mailto:${EMAIL}`} className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 py-3">
                  <Mail className="h-4 w-4 text-brand-300" /> E-mail
                </a>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a href={`tel:+55${PHONE.replace(/\D/g, '')}`} className="flex items-center gap-2 whitespace-nowrap text-small text-white/70">
                  <Phone className="h-4 w-4 text-brand-300" /> {PHONE}
                </a>
                <div className="flex gap-2">
                  {socials.map(({ icon: Icon, label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/80"
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
