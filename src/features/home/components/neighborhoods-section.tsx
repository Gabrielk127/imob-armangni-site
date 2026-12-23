import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { ArrowUpRight, Building2, Home, Key } from '@/components/icons'
import { fadeUp, staggerContainer, viewportOnce } from '@/lib/motion'

const stats = [
  { icon: Building2, value: 'Londrina', label: 'e região' },
  { icon: Home, value: 'Alto', label: 'Padrão' },
  { icon: Key, value: '8328-J', label: 'CRECI' },
]

const propertyTypes = [
  { name: 'Apartamentos', type: 'Apartamento', desc: 'Plantas inteligentes nos bairros mais nobres.' },
  { name: 'Coberturas', type: 'Cobertura', desc: 'Vistas panorâmicas nos pontos mais altos da cidade.' },
  { name: 'Casas em condomínio', type: 'Casa em Condomínio', desc: 'Segurança, amplos terrenos e lazer privativo.' },
  { name: 'Sobrados', type: 'Sobrado', desc: 'Arquitetura imponente e conforto para a família.' },
]

/** Bairros em foco (padrão luxe-vista): imagem grande + números + tipos de imóvel. */
export function NeighborhoodsSection() {
  return (
    <section id="bairros" className="relative bg-surface/60 py-16 sm:py-24 md:py-32">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={viewportOnce}
          transition={{ type: 'spring', damping: 22, stiffness: 90 }}
          className="relative"
        >
          <div className="relative overflow-hidden rounded-[2rem] shadow-[var(--shadow-float)]">
            <img
              src="/images/londrina-aerea.webp"
              alt="Vista aérea de Londrina com o Lago Igapó e os edifícios da cidade"
              loading="lazy"
              decoding="async"
              className="h-[380px] w-full object-cover sm:h-[520px] lg:h-[640px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-night-950/65 via-transparent to-transparent" />
            <div className="absolute inset-x-5 bottom-5 rounded-2xl glass p-5 text-white sm:inset-x-6 sm:bottom-6">
              <div className="text-[11px] uppercase tracking-[0.25em] text-brand-200">Onde atuamos</div>
              <div className="mt-1 font-display text-2xl">Londrina e região</div>
              <div className="mt-1 text-small text-white/75">Dos edifícios aos condomínios fechados</div>
            </div>
          </div>
          <div aria-hidden className="absolute -right-6 -top-6 hidden h-32 w-32 rounded-full bg-gradient-gold opacity-40 blur-3xl lg:block" />
        </motion.div>

        <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={viewportOnce}>
          <motion.span variants={fadeUp} className="eyebrow block">
            Bairros em foco
          </motion.span>
          <motion.h2 variants={fadeUp} className="mt-3 text-[2rem] leading-[1.12] text-ink sm:text-4xl md:text-5xl">
            Endereços que definem o <span className="text-brand-700">alto padrão</span> em Londrina.
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-6 max-w-lg text-body text-muted">
            Atuamos nos principais bairros de Londrina, de apartamentos e coberturas a casas em condomínios
            fechados, com oportunidades selecionadas em Ibiporã, Rolândia e região.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-brand-200/70 bg-paper px-2 py-4 text-center shadow-soft sm:p-4">
                <s.icon className="mx-auto h-[18px] w-[18px] text-brand-700" />
                <div className="mt-2 font-display text-xl text-ink sm:text-2xl">{s.value}</div>
                <div className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted">{s.label}</div>
              </div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp} className="mt-8 space-y-3">
            {propertyTypes.map((t) => (
              <Link
                key={t.name}
                to="/imoveis"
                search={{ tipo: t.type }}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-brand-200/70 bg-paper p-4 sm:p-5 transition-colors hover:border-brand-600"
              >
                <div>
                  <div className="font-display text-lg text-ink">{t.name}</div>
                  <div className="text-small text-muted">{t.desc}</div>
                </div>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-ink/70 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
