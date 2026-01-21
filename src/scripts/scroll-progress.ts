export function initializeScrollProgress() {
  const progressBar = document.getElementById('scroll-progress-bar')
  
  if (!progressBar) return

  // Track the maximum scroll percentage reached
  let maxScrollPercentage = 0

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

  // Update on resize (reset max on resize to recalculate)
  window.addEventListener('resize', () => {
    maxScrollPercentage = 0
    updateProgress()
  }, { passive: true })
}
