interface SectionDot {
  element: HTMLElement
  sectionId: string
  positionPercentage: number
  passed: boolean
}

export function initializeScrollProgress() {
  const progressBar = document.getElementById('scroll-progress-bar')
  const dotsContainer = document.getElementById('scroll-progress-dots')
  
  if (!progressBar || !dotsContainer) return

  // Track the maximum scroll percentage reached
  let maxScrollPercentage = 0
  const sectionDots: SectionDot[] = []

  // Find all sections with IDs (matching navigation links)
  const sectionIds = ['gamification', 'why-us', 'how-us', 'proof', 'contact']
  
  const initializeDots = () => {
    // Clear existing dots
    dotsContainer.innerHTML = ''
    sectionDots.length = 0

    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight
    const scrollableHeight = documentHeight - windowHeight

    if (scrollableHeight <= 0) return

    // Create dots for each section
    sectionIds.forEach((sectionId, index) => {
      const section = document.getElementById(sectionId)
      if (!section) return

      const isLastDot = index === sectionIds.length - 1

      // Get section position relative to document
      // Use offsetTop which gives position relative to offsetParent (usually body)
      let sectionTop = section.offsetTop
      let offsetParent = section.offsetParent as HTMLElement | null
      while (offsetParent && offsetParent !== document.body) {
        sectionTop += offsetParent.offsetTop
        offsetParent = offsetParent.offsetParent as HTMLElement | null
      }
      
      // Calculate what scroll position would show this section
      // For sections in the initial viewport, the scroll position is 0
      // For sections below, it's the position needed to scroll to reach them
      const scrollPosition = Math.max(0, sectionTop)
      
      // Map scroll position to percentage of scrollable height
      // This matches the progress bar calculation: (scrollTop / scrollableHeight) * 100
      const positionPercentage = scrollableHeight > 0
        ? (scrollPosition / scrollableHeight) * 100
        : 0

      // Clamp to 0-100% to ensure dots stay within viewport
      const clampedPercentage = Math.max(0, Math.min(100, positionPercentage))

      // Create dot element (star for last dot, circle for others)
      const dot = document.createElement('div')
      dot.className = 'absolute left-1/2 transition-all duration-300'
      dot.style.top = `${clampedPercentage}%`
      dot.style.transform = 'translateX(-50%)'
      
      if (isLastDot) {
        // Create orange star for the last dot
        dot.innerHTML = `
          <svg class="w-3 h-3 text-orange-400 opacity-40 transition-all duration-300" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        `
        dot.classList.add('scroll-star')
      } else {
        // Regular cyan circle for other dots
        dot.className += ' w-2 h-2 rounded-full bg-cyan-400 opacity-40'
      }
      
      dotsContainer.appendChild(dot)

      sectionDots.push({
        element: dot,
        sectionId,
        positionPercentage: clampedPercentage,
        passed: false
      })
    })
  }

  const updateProgress = () => {
    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight
    const scrollTop = window.scrollY || document.documentElement.scrollTop
    
    // Calculate current scroll percentage
    const scrollableHeight = documentHeight - windowHeight
    const currentScrollPercentage = scrollableHeight > 0 
      ? (scrollTop / scrollableHeight) * 100 
      : 0
    
    // Update max scroll percentage if current is greater
    if (currentScrollPercentage > maxScrollPercentage) {
      maxScrollPercentage = currentScrollPercentage
    }
    
    // Update height and opacity based on max scroll percentage
    progressBar.style.height = `${maxScrollPercentage}%`
    
    // Update opacity: starts at 0.2, increases to 1.0 as user scrolls
    // Using a smooth curve for better visual effect
    const opacity = 0.2 + (maxScrollPercentage / 100) * 0.8
    progressBar.style.opacity = opacity.toString()

    // Check and update dots when sections are passed
    sectionDots.forEach(dot => {
      const section = document.getElementById(dot.sectionId)
      if (!section) return

      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const hasPassed = scrollTop + windowHeight * 0.5 >= sectionTop // Consider passed when section is 50% up the viewport

      if (hasPassed && !dot.passed) {
        dot.passed = true
        
        if (dot.sectionId === 'contact') {
          // Special animation for the star (last dot)
          const starSvg = dot.element.querySelector('svg')
          if (starSvg) {
            starSvg.classList.remove('opacity-40')
            starSvg.classList.add('opacity-100')

            starSvg.classList.remove('w-3')
            starSvg.classList.remove('h-3')
            starSvg.classList.add('w-5')
            starSvg.classList.add('h-5')
            // Add animation class and remove it after animation completes
            starSvg.classList.add('animate-star-pop')
            setTimeout(() => {
              starSvg.classList.remove('animate-star-pop')
            }, 600)
          }
        } else {
          // Regular animation for other dots
          dot.element.classList.remove('opacity-40')
          dot.element.classList.add('opacity-100', 'scale-125')
        }
      }
    })
  }

  // Initialize dots and progress
  initializeDots()
  updateProgress()

  // Update on scroll (throttled for performance)
  let ticking = false
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateProgress()
        ticking = false
      })
      ticking = true
    }
  }, { passive: true })

  // Update on resize (reinitialize dots and reset max)
  window.addEventListener('resize', () => {
    maxScrollPercentage = 0
    initializeDots()
    updateProgress()
  }, { passive: true })
}
