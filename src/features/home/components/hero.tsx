import { SearchPanel } from '@/components/search-panel'


export function Hero() {
  return (
    <section id="topo" className="relative z-10 min-h-svh w-full bg-night-950">
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="/images/hero-jardim-1536.webp"
          srcSet="/images/hero-jardim-640.webp 640w, /images/hero-jardim-1000.webp 1000w, /images/hero-jardim-1536.webp 1536w"
          sizes="100vw"
          alt="Casa contemporânea de concreto com sala aberta para o jardim e espelho d’água com carpas"
          className="absolute inset-0 h-full w-full object-cover object-[60%_center] sm:object-center"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-night-950/30" />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(10_10_11/0.35)_100%)]" />
      </div>

      <div className="container-page relative z-10 flex min-h-svh flex-col items-center justify-center pb-12 pt-24 text-center sm:pb-16 sm:pt-28">
        <div className="max-w-3xl">
          <span
            className="inline-flex items-center gap-2 rounded-full glass-night px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] text-white/90 sm:text-xs sm:tracking-[0.2em]"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-300" />
            Londrina<span className="hidden sm:inline"> · Gleba Palhano e região</span><span className="sm:hidden"> · Gleba Palhano</span>
          </span>

          {/* Sem animação de entrada: o título é o maior elemento da primeira
              dobra, e esperar o JS para mostrá-lo atrasava o LCP em segundos. */}
          <h1
            className="mt-5 font-serif font-normal tracking-[-0.015em] text-[2.35rem] leading-[1.06] text-white sm:mt-6 sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Encontre o endereço da sua <span className="italic text-brand-300">próxima história</span>.
          </h1>

        </div>

        <div className="hero-search-in relative z-20 mt-8 w-full max-w-5xl sm:mt-12">
          <SearchPanel />
        </div>

      </div>
    </section>
  )
}
