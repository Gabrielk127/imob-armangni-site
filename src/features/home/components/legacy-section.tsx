import { motion } from 'framer-motion'
import { Crown, FileSignature, ShieldCheck, Sparkles } from '@/components/icons'
import { SectionHeading } from '@/components/section-heading'
import { fadeUp, staggerContainer, viewportOnce } from '@/lib/motion'

const features = [
  {
    icon: Sparkles,
    title: 'Curadoria criteriosa',
    desc: 'Só entra na carteira o imóvel que nós mesmos recomendaríamos a um cliente exigente.',
  },
  {
    icon: Crown,
    title: 'Atendimento personalizado',
    desc: 'Um consultor dedicado acompanha você da primeira visita à entrega das chaves.',
  },
  {
    icon: FileSignature,
    title: 'Segurança jurídica',
    desc: 'Análise documental cuidadosa em cada etapa da negociação.',
  },
  {
    icon: ShieldCheck,
    title: 'Discrição absoluta',
    desc: 'Negociações de patrimônio conduzidas com sigilo e respeito à sua privacidade.',
  },
]

/** Experiência e segurança (padrão luxe-vista) com a narrativa da Armangni. */
export function LegacySection() {
  return (
    <section id="sobre" className="relative bg-surface/60 py-16 sm:py-24 md:py-32">
      <div className="container-page">
        <SectionHeading
          align="center"
          eyebrow="Experiência e segurança"
          title="Atendimento e discrição para negociar patrimônio."
          description="A Armangni Negócios Imobiliários nasceu para guiar investidores e famílias que exigem curadoria criteriosa, segurança jurídica e discrição ao negociar imóveis de valor."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-10 grid sm:mt-16 grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={fadeUp}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', damping: 22, stiffness: 200 }}
              className="rounded-3xl border border-brand-200/70 bg-white p-6 sm:p-7 shadow-soft transition-shadow hover:shadow-[var(--shadow-float)]"
            >
              <div className="grid h-14 w-14 place-items-center rounded-2xl border border-brand-500/30 bg-brand-500/15 text-brand-700">
                <f.icon className="h-[22px] w-[22px]" />
              </div>
              <h3 className="mt-6 font-display text-xl text-ink">{f.title}</h3>
              <p className="mt-2 text-small leading-relaxed text-muted">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
