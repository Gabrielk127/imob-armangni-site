import { motion } from 'framer-motion'
import { Crown, ShieldCheck, Sparkles } from '@/components/icons'
import { IMAGES, IMAGE_IDS, imgSrcSet } from '@/data/properties'
import { SearchPanel } from '@/components/search-panel'
import { fadeUp, spring, staggerContainer } from '@/lib/motion'

const stats = [
  { icon: Sparkles, label: 'Curadoria de alto padrão' },
  { icon: ShieldCheck, label: 'CRECI 8328-J' },
  { icon: Crown, label: 'Atendimento personalizado' },
]

export function Hero() {
  return (
    <section id="topo" className="relative min-h-[92vh] w-full overflow-hidden bg-night-950">
      <img
        src={IMAGES.heroPool}
        srcSet={imgSrcSet(IMAGE_IDS.heroPool)}
        sizes="100vw"
        alt="Residência de alto padrão com piscina"
        className="absolute inset-0 h-full w-full object-cover object-[center_40%]"
        fetchPriority="high"
        decoding="async"
      />
      <div className="absolute inset-0 bg-gradient-hero" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(10_10_11/0.35)_100%)]" />

      <div className="container-page relative z-10 flex flex-col items-center pb-20 pt-36 text-center md:pb-28 md:pt-44">
        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="max-w-3xl">
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-white/90"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-300" />
            Londrina · Gleba Palhano e região
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="mt-6 text-4xl leading-[1.05] text-white sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Encontre o endereço da sua <span className="italic text-brand-300">próxima história</span>.
          </motion.h1>

          <motion.p variants={fadeUp} className="mx-auto mt-6 max-w-xl text-body text-white/75 md:text-lead">
            Apartamentos, coberturas e casas em condomínios fechados, selecionados a dedo pela Armangni.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...spring, delay: 0.3 }}
          className="mt-12 w-full max-w-5xl"
        >
          <SearchPanel />
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          {stats.map((s) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              className="flex items-center gap-2 rounded-full glass px-5 py-2.5 text-small text-white/90"
            >
              <s.icon className="h-4 w-4 text-brand-300" />
              {s.label}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
