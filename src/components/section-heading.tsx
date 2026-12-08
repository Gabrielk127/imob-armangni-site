import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { fadeUp, staggerContainer, viewportOnce } from '@/lib/motion'

interface SectionHeadingProps {
  /** rótulo pequeno em caixa alta acima do título */
  eyebrow?: string
  /** alias antigo de `eyebrow` */
  category?: string
  title: string
  description?: string
  align?: 'center' | 'left'
  dark?: boolean
  /** traço dourado sob o título */
  underline?: boolean
  className?: string
}

export function SectionHeading({
  eyebrow,
  category,
  title,
  description,
  align = 'left',
  dark = false,
  underline = true,
  className,
}: SectionHeadingProps) {
  const centered = align === 'center'
  const label = eyebrow ?? category

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      className={cn('max-w-2xl', centered ? 'mx-auto text-center' : 'text-left', className)}
    >
      {label && (
        <motion.span variants={fadeUp} className={cn('eyebrow block', dark && 'text-brand-300')}>
          {label}
        </motion.span>
      )}
      <motion.h2
        variants={fadeUp}
        className={cn(
          'mt-3 text-[2rem] leading-[1.12] sm:text-4xl md:text-5xl',
          underline && 'gold-underline',
          dark ? 'text-white' : 'text-ink',
        )}
      >
        {title}
      </motion.h2>
      {description && (
        <motion.p
          variants={fadeUp}
          className={cn('mt-6 text-body leading-relaxed sm:mt-7', centered && 'mx-auto', dark ? 'text-white/70' : 'text-muted')}
        >
          {description}
        </motion.p>
      )}
    </motion.div>
  )
}
