import { initializeSwiper } from './scripts/swiper'
import { initializeScrolling } from './scripts/scrolling'
import { initializeScrollProgress } from './scripts/scroll-progress'
import { initializeServicesPackage } from './scripts/services-package'

const initialize = () => {
  initializeSwiper()
  initializeScrolling()
  initializeScrollProgress()
  initializeServicesPackage()
}

// Initialize when DOM is ready (handles both cases: already loaded or loading)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize)
} else {
    initialize()
}
