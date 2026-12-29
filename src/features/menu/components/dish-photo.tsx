import { useState } from 'react'
import { UtensilsCrossed } from 'lucide-react'

import { cn } from '@/lib/utils'

interface DishPhotoProps {
  src: string
  /** Leave empty where the name is already next to the photo. */
  alt?: string
  className?: string
  iconClassName?: string
}

/** A dish's photo, or a calm branded panel when there is none or it is broken. */
export function DishPhoto({ src, alt = '', className, iconClassName }: DishPhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  if (!src || failedSrc === src) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gradient-to-br from-champagne/60 via-muted to-primary/15 text-primary/50 dark:from-champagne/10',
          className,
        )}
      >
        <UtensilsCrossed className={cn('h-8 w-8', iconClassName)} strokeWidth={1.5} />
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={cn('bg-muted object-cover', className)}
    />
  )
}
