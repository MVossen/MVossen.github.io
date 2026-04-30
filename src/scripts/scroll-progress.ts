interface SectionDot {
  element: HTMLElement
  sectionId: string
  positionPercentage: number
  passed: boolean
}

function measureFinishLineWidth(
  ctaCard: HTMLElement,
  progressRoot: HTMLElement,
): number {
  const cr = ctaCard.getBoundingClientRect()
  const br = progressRoot.getBoundingClientRect()
  const cardCx = cr.left + cr.width / 2
  return Math.max(0, cardCx - br.right)
}

export function initializeScrollProgress() {
  const progressRoot = document.getElementById('scroll-progress')
  const progressBar = document.getElementById('scroll-progress-bar')
  const dotsContainer = document.getElementById('scroll-progress-dots')
  const ctaCard = document.getElementById('contact-cta-card')
  const finishLine = document.getElementById('contact-cta-finish-line')
  const ctaBook = document.getElementById('contact-cta-book')

  if (!progressBar || !dotsContainer || !progressRoot) return

  const rootEl = progressRoot
  const barEl = progressBar
  const dotsEl = dotsContainer

  let maxScrollPercentage = 0
  const sectionDots: SectionDot[] = []

  let journeyComplete = false
  let ctaChargeStarted = false
  let ctaFullyCharged = false

  const sectionIds = ['gamification', 'why-us', 'how-us', 'proof', 'contact']

  function syncFinishLineWidth() {
    if (
      journeyComplete ||
      !ctaFullyCharged ||
      !finishLine ||
      !ctaCard ||
      !rootEl
    ) {
      return
    }
    const w = measureFinishLineWidth(ctaCard, rootEl)
    finishLine.style.transition = 'none'
    finishLine.style.width = `${w}px`
    void finishLine.offsetHeight
    finishLine.style.transition = ''
  }

  function runCtaChargeSequence() {
    if (
      journeyComplete ||
      ctaChargeStarted ||
      !finishLine ||
      !ctaCard ||
      !rootEl
    ) {
      return
    }

    ctaChargeStarted = true

    const w = measureFinishLineWidth(ctaCard, rootEl)

    if (w < 2) {
      finishLine.style.width = '0'
      finishLine.style.opacity = '0'
      ctaCard.classList.add('contact-cta-charged')
      ctaFullyCharged = true
      return
    }

    finishLine.style.width = '0'
    finishLine.style.opacity = '0'
    finishLine.style.transition = 'none'
    void finishLine.offsetHeight

    finishLine.style.transition =
      'width 0.85s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease'

    requestAnimationFrame(() => {
      finishLine.style.opacity = '1'
      finishLine.style.width = `${w}px`
    })

    const onLineDone = (ev: TransitionEvent) => {
      if (ev.propertyName !== 'width') return
      finishLine.removeEventListener('transitionend', onLineDone)
      ctaCard.classList.add('contact-cta-charged')
      ctaFullyCharged = true
    }

    finishLine.addEventListener('transitionend', onLineDone)
  }

  function spendJourneyEnergy() {
    if (journeyComplete) return
    journeyComplete = true
    rootEl.classList.add('scroll-progress-spent')
    ctaCard?.classList.remove('contact-cta-charged')
    if (finishLine) {
      finishLine.style.transition = 'opacity 1s ease'
      finishLine.style.opacity = '0'
    }
    barEl.style.opacity = '0'
    dotsEl.style.opacity = '0'
  }

  const initializeDots = () => {
    dotsEl.innerHTML = ''
    sectionDots.length = 0

    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight
    const scrollableHeight = documentHeight - windowHeight

    if (scrollableHeight <= 0) return

    sectionIds.forEach((sectionId) => {
      const section = document.getElementById(sectionId)
      if (!section) return

      let sectionTop = section.offsetTop
      let offsetParent = section.offsetParent as HTMLElement | null
      while (offsetParent && offsetParent !== document.body) {
        sectionTop += offsetParent.offsetTop
        offsetParent = offsetParent.offsetParent as HTMLElement | null
      }

      const scrollPosition = Math.max(0, sectionTop)
      const positionPercentage =
        scrollableHeight > 0 ? (scrollPosition / scrollableHeight) * 100 : 0
      const clampedPercentage = Math.max(0, Math.min(100, positionPercentage))

      const dot = document.createElement('div')
      dot.className =
        'absolute left-1/2 w-2 h-2 rounded-full bg-cyan-400 opacity-40 transition-all duration-300'
      dot.style.top = `${clampedPercentage}%`
      dot.style.transform = 'translateX(-50%)'

      dotsEl.appendChild(dot)

      sectionDots.push({
        element: dot,
        sectionId,
        positionPercentage: clampedPercentage,
        passed: false,
      })
    })
  }

  const updateProgress = () => {
    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight
    const scrollTop = window.scrollY || document.documentElement.scrollTop

    const scrollableHeight = documentHeight - windowHeight
    const currentScrollPercentage =
      scrollableHeight > 0 ? (scrollTop / scrollableHeight) * 100 : 0

    if (currentScrollPercentage > maxScrollPercentage) {
      maxScrollPercentage = currentScrollPercentage
    }

    barEl.style.height = `${maxScrollPercentage}%`

    if (!journeyComplete) {
      const opacity = 0.2 + (maxScrollPercentage / 100) * 0.8
      barEl.style.opacity = opacity.toString()
      dotsEl.style.opacity = '1'
    }

    sectionDots.forEach((dot) => {
      const section = document.getElementById(dot.sectionId)
      if (!section) return

      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const hasPassed = scrollTop + windowHeight * 0.5 >= sectionTop

      if (hasPassed && !dot.passed) {
        dot.passed = true
        dot.element.classList.remove('opacity-40')
        dot.element.classList.add('opacity-100', 'scale-125')
      }
    })
  }

  initializeDots()
  updateProgress()

  let ticking = false
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateProgress()
          ticking = false
        })
        ticking = true
      }
    },
    { passive: true },
  )

  window.addEventListener(
    'resize',
    () => {
      maxScrollPercentage = 0
      initializeDots()
      updateProgress()
      syncFinishLineWidth()
    },
    { passive: true },
  )

  if (ctaCard && finishLine && rootEl) {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some(
          (e) => e.isIntersecting && e.intersectionRatio >= 0.22,
        )
        if (hit && !journeyComplete) {
          requestAnimationFrame(() => runCtaChargeSequence())
        }
      },
      { threshold: [0, 0.15, 0.22, 0.35, 0.5] },
    )
    io.observe(ctaCard)
  }

  ctaBook?.addEventListener('click', (e) => {
    const href = ctaBook.getAttribute('href')
    if (href === '#' || href === '') {
      e.preventDefault()
    }
    spendJourneyEnergy()
  })
}
