export function initializeScrollProgress() {
  const progressBar = document.getElementById('scroll-progress-bar')
  
  if (!progressBar) return

  const updateProgress = () => {
    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight
    const scrollTop = window.scrollY || document.documentElement.scrollTop
    
    // Calculate scroll percentage
    const scrollableHeight = documentHeight - windowHeight
    const scrollPercentage = scrollableHeight > 0 
      ? (scrollTop / scrollableHeight) * 100 
      : 0
    
    // Update height
    progressBar.style.height = `${scrollPercentage}%`
    
    // Update opacity: starts at 0.2, increases to 1.0 as user scrolls
    // Using a smooth curve for better visual effect
    const opacity = 0.2 + (scrollPercentage / 100) * 0.8
    progressBar.style.opacity = opacity.toString()
  }

  // Initial update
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

  // Update on resize
  window.addEventListener('resize', updateProgress, { passive: true })
}
