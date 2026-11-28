'use client'

import { useEffect, useState } from 'react'
import { WhatsAppIcon } from '@/components/icons/whatsapp'
import { cn } from '@/lib/utils'

interface FloatingBookingButtonProps {
  href: string
  /** Selector for the element that must scroll out of view before the button shows. */
  startSelector: string
  /** Selector for the element whose arrival hides the button (e.g. the page's own CTA). */
  endSelector: string
}

/**
 * Compact booking pill that docks at the bottom-right, on the same row and at
 * the same height as the floating cookie-preferences button (which sits at
 * right-3 / sm:right-4). It only appears while the reader is inside the
 * article: after `startSelector` scrolls away and before `endSelector` arrives.
 * It also steps aside while the cookie banner is open.
 */
export const FloatingBookingButton = ({
  href,
  startSelector,
  endSelector,
}: FloatingBookingButtonProps) => {
  const [isPastStart, setIsPastStart] = useState(false)
  const [isAtEnd, setIsAtEnd] = useState(false)
  const [isCookieBannerOpen, setIsCookieBannerOpen] = useState(false)

  useEffect(() => {
    const start = document.querySelector(startSelector)
    const end = document.querySelector(endSelector)
    if (!start || !end) return

    const startObserver = new IntersectionObserver(([entry]) => {
      // Past the start once it has left the viewport by scrolling up.
      setIsPastStart(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    const endObserver = new IntersectionObserver(([entry]) => {
      // Hide once the page's own CTA is on screen, and stay hidden below it.
      setIsAtEnd(entry.isIntersecting || entry.boundingClientRect.top < 0)
    })

    startObserver.observe(start)
    endObserver.observe(end)

    return () => {
      startObserver.disconnect()
      endObserver.disconnect()
    }
  }, [startSelector, endSelector])

  useEffect(() => {
    const root = document.documentElement
    const sync = () => setIsCookieBannerOpen(root.dataset.cookieBanner === 'open')
    sync()

    const observer = new MutationObserver(sync)
    observer.observe(root, { attributes: true, attributeFilter: ['data-cookie-banner'] })
    return () => observer.disconnect()
  }, [])

  const isShown = isPastStart && !isAtEnd && !isCookieBannerOpen

  return (
    <div
      className={cn(
        // Same baseline and height as the cookie button; leaves its 44px slot
        // plus a 12px/16px gap free on the right.
        'fixed bottom-4 right-[4.25rem] z-40 max-w-[calc(100vw-5.25rem)]',
        'sm:bottom-5 sm:right-[4.75rem]',
        'transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none',
        isShown
          ? 'visible translate-y-0 opacity-100'
          : 'pointer-events-none invisible translate-y-3 opacity-0'
      )}
      inert={!isShown}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'inline-flex h-11 max-w-full cursor-pointer items-center gap-2 rounded-full px-5',
          'bg-primary text-sm font-semibold text-background shadow-brand-lg',
          'transition-[background-color,box-shadow,transform] duration-200 ease-out',
          'hover:bg-primary/90 active:scale-95',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background'
        )}
      >
        <WhatsAppIcon className="size-4 shrink-0" />
        <span className="truncate">
          Agendar <span className="max-[359px]:hidden">consulta </span>pelo WhatsApp
        </span>
      </a>
    </div>
  )
}
