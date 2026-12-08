import { motion } from 'framer-motion'
import { ArrowRight, DollarSign, FileText, Home } from '@/components/icons'
import { ANUNCIAR_WHATSAPP_LINK } from '@/data/properties'
import { SectionHeading } from '@/components/section-heading'
import { fadeUp, staggerContainer, viewportOnce } from '@/lib/motion'

const services = [
  {
    icon: FileText,
    title: 'Imóvel sob encomenda',
    description:
      'Descreva a localização, o perfil e as características do imóvel desejado. Mapeamos as melhores oportunidades em Londrina.',
    action: 'Encomendar imóvel',
    href: '#contato',
    external: false,
  },
  {
    icon: DollarSign,
    title: 'Simulação e financiamento',
    description:
      'Assessoria completa na estruturação do crédito imobiliário com as melhores taxas das instituições parceiras.',
    action: 'Simular financiamento',
    href: '#contato',
    external: false,
  },
  {
    icon: Home,
    title: 'Avaliação e anúncio',
    description:
      'Avaliação de mercado criteriosa, produção audiovisual profissional e discrição na venda do seu patrimônio.',
    action: 'Cadastrar imóvel',
    href: ANUNCIAR_WHATSAPP_LINK,
    external: true,
  },
]

export function ValuationSection() {
  return (
    <section id="anunciar" className="relative bg-paper py-16 sm:py-24 md:py-32">
      <div className="container-page">
        <SectionHeading
          align="center"
          eyebrow="Assessoria completa"
          title="Cuidado em cada etapa do seu patrimônio."
          description="Acompanhamento personalizado na compra, na venda e na estruturação patrimonial em Londrina."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-10 grid sm:mt-16 grid-cols-1 gap-6 md:grid-cols-3"
        >
          {services.map((item) => (
            <motion.a
              key={item.title}
              href={item.href}
              {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              variants={fadeUp}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', damping: 22, stiffness: 200 }}
              className="group flex flex-col rounded-3xl border border-brand-200/70 bg-white p-6 sm:p-7 shadow-soft transition-shadow hover:shadow-[var(--shadow-float)]"
            >
              <div className="grid h-14 w-14 place-items-center rounded-2xl border border-brand-500/30 bg-brand-500/15 text-brand-700">
                <item.icon className="h-[22px] w-[22px]" />
              </div>
              <h3 className="mt-6 font-display text-xl text-ink">{item.title}</h3>
              <p className="mt-2 flex-1 text-small leading-relaxed text-muted">{item.description}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-small font-medium text-brand-800">
                {item.action}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </motion.a>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
