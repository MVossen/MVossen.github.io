const DELAY_MS = 8000

const BADGE_CONFIG: Record<
  string,
  { title: string; gradFrom: string; gradTo: string; stroke: string }
> = {
  '1': {
    title: 'Strategic Investigator',
    gradFrom: '#22d3ee',
    gradTo: '#0e7490',
    stroke: '#67e8f9',
  },
  '2': {
    title: 'Independent Thinker',
    gradFrom: '#a78bfa',
    gradTo: '#5b21b6',
    stroke: '#c4b5fd',
  },
  '3': {
    title: 'Deep Explorer',
    gradFrom: '#34d399',
    gradTo: '#047857',
    stroke: '#6ee7b7',
  },
}

function badgeMarkup(articleId: string): string {
  const cfg = BADGE_CONFIG[articleId]
  if (!cfg) return ''
  const gid = `article-badge-grad-${articleId}`
  return `
<svg viewBox="0 0 280 220" class="w-64 max-w-full h-auto mx-auto drop-shadow-lg" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${cfg.gradFrom}" />
      <stop offset="100%" stop-color="${cfg.gradTo}" />
    </linearGradient>
  </defs>
  <path d="M140 12 L248 52 L248 118 Q248 172 140 208 Q32 172 32 118 L32 52 Z" fill="url(#${gid})" stroke="${cfg.stroke}" stroke-width="2.5" />
  <text x="140" y="88" text-anchor="middle" fill="white" font-size="13" font-family="Space Grotesk, system-ui, sans-serif" font-weight="700">${escapeXml(cfg.title)}</text>
  <text x="140" y="118" text-anchor="middle" fill="rgba(255,255,255,0.9)" font-size="11" font-family="Inter, system-ui, sans-serif">2% of visitors hold.</text>
</svg>`.trim()
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function bindArticleBadgePopup(
  modal: HTMLElement,
  visual: HTMLElement,
  teamSection: Element,
) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  function clearTimer() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  function isOpen() {
    return !modal.classList.contains('hidden')
  }

  function openOrUpdateModal(articleId: string) {
    const cfg = BADGE_CONFIG[articleId]
    if (!cfg) return

    visual.innerHTML = badgeMarkup(articleId)
    modal.setAttribute(
      'aria-label',
      `${cfg.title} badge — you spent time exploring`,
    )

    modal.classList.remove('hidden')
    modal.classList.add('flex')
    modal.setAttribute('aria-hidden', 'false')
    document.body.style.overflow = 'hidden'

    const closeBtn = modal.querySelector<HTMLButtonElement>(
      'button[data-article-badge-dismiss]',
    )
    closeBtn?.focus()
  }

  function closeModal() {
    modal.classList.add('hidden')
    modal.classList.remove('flex')
    modal.setAttribute('aria-hidden', 'true')
    document.body.style.overflow = ''
  }

  teamSection.addEventListener('click', (e) => {
    const anchor = (e.target as HTMLElement).closest(
      'a[data-article-badge]',
    )
    if (!anchor || !teamSection.contains(anchor)) return

    const id = anchor.getAttribute('data-article-badge')
    if (!id || !BADGE_CONFIG[id]) return

    clearTimer()
    timeoutId = setTimeout(() => {
      timeoutId = null
      openOrUpdateModal(id)
    }, DELAY_MS)
  })

  modal.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    if (t.closest('[data-article-badge-dismiss]')) closeModal()
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) closeModal()
  })
}

export function initializeArticleBadgePopup() {
  const modal = document.getElementById('article-badge-modal')
  const visual = document.getElementById('article-badge-visual')
  const teamSection = document.querySelector('#team')

  if (!modal || !visual || !teamSection) return

  bindArticleBadgePopup(modal, visual, teamSection)
}
