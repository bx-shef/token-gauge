type Metrika = ((...args: unknown[]) => void) & { a?: unknown[][], l?: number }

const host = window as Window & {
  BxConsent?: { onAnalytics: (callback: () => void) => void }
  ym?: Metrika
}

export function initializeAnalytics() {
  const id = import.meta.env.VITE_METRIKA_ID || '109399587'
  if (!/^\d+$/.test(id) || id === '0') return

  host.BxConsent?.onAnalytics(() => {
    if (host.ym) return
    const ym: Metrika = (...args) => { (ym.a ??= []).push(args) }
    ym.l = Date.now()
    host.ym = ym
    const script = document.createElement('script')
    script.async = true
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${id}`
    document.head.appendChild(script)
    ym(Number(id), 'init', { webvisor: false, clickmap: false, trackLinks: false, accurateTrackBounce: true })
  })
}
