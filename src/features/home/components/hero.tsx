import { motion } from 'framer-motion'
import { Crown, ShieldCheck, Sparkles } from '@/components/icons'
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
        src="/images/hero.jpg"
        srcSet="/images/hero-1000.jpg 1000w, /images/hero.jpg 2000w"
        sizes="100vw"
        alt="Casa de alto padrão com piscina de borda infinita ao pôr do sol"
        className="absolute inset-0 h-full w-full object-cover object-[68%_center] sm:object-center"
        fetchPriority="high"
        decoding="async"
      />
      <div className="absolute inset-0 bg-night-950/30" />
      <div className="absolute inset-0 bg-gradient-hero" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(10_10_11/0.35)_100%)]" />

      <div className="container-page relative z-10 flex flex-col items-center pb-14 pt-28 text-center sm:pb-20 sm:pt-36 md:pb-28 md:pt-44">
        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="max-w-3xl">
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-[10px] uppercase tracking-[0.18em] text-white/90 sm:text-xs sm:tracking-[0.2em]"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-300" />
            Londrina<span className="hidden sm:inline"> · Gleba Palhano e região</span><span className="sm:hidden"> · Gleba Palhano</span>
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="mt-5 text-[2.35rem] leading-[1.06] text-white sm:mt-6 sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Encontre o endereço da sua <span className="italic text-brand-300">próxima história</span>.
          </motion.h1>

          <motion.p variants={fadeUp} className="mx-auto mt-5 max-w-xl text-body text-white/75 sm:mt-6 md:text-lead">
            Apartamentos, coberturas e casas em condomínios fechados, selecionados a dedo pela Armangni.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...spring, delay: 0.3 }}
          className="mt-8 w-full max-w-5xl sm:mt-12"
        >
          <SearchPanel />
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="scrollbar-none -mx-5 mt-8 flex w-[calc(100%+2.5rem)] snap-x gap-2.5 overflow-x-auto px-5 sm:mx-0 sm:mt-10 sm:w-auto sm:flex-wrap sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0"
        >
          {stats.map((s) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              className="flex shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full glass px-4 py-2 text-[13px] text-white/90 sm:px-5 sm:py-2.5 sm:text-small"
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
