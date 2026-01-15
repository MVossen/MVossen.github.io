import { initializeSwiper } from './scripts/swiper'
import { initializeScrolling } from './scripts/scrolling'

const initialize = () => {
  initializeSwiper()
  initializeScrolling()
}

// Initialize when DOM is ready (handles both cases: already loaded or loading)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize)
} else {
    initialize()
}
