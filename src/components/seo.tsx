import { useEffect } from 'react'
import { env } from '@/config/env'

interface SeoProps {
  title?: string
  description?: string
  /** Public pages are indexable; app/auth pages pass noindex. */
  noindex?: boolean
  canonical?: string
}

function setMeta(name: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/**
 * Lightweight, dependency-free head manager. Sets <title> + meta on mount and
 * restores the base title on unmount. Public pages use it for SEO; private
 * pages pass `noindex`.
 */
export function Seo({ title, description, noindex, canonical }: SeoProps) {
  useEffect(() => {
    const base = env.appName
    const prev = document.title
    document.title = title ? `${title} · ${base}` : base
    if (description) setMeta('description', description)
    setMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow')

    let link: HTMLLinkElement | null = null
    if (canonical) {
      link = document.head.querySelector('link[rel="canonical"]')
      if (!link) {
        link = document.createElement('link')
        link.setAttribute('rel', 'canonical')
        document.head.appendChild(link)
      }
      link.setAttribute('href', canonical)
    }

    return () => {
      document.title = prev
    }
  }, [title, description, noindex, canonical])

  return null
}
