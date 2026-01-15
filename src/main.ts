import './style.css'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import 'swiper/css/autoplay'
import { Swiper } from 'swiper'
import { Autoplay, Pagination, Navigation } from 'swiper/modules'
import { setupCounter } from './counter.ts'

// Setup counter if element exists
const counterElement = document.querySelector<HTMLButtonElement>('#counter')
if (counterElement) {
  setupCounter(counterElement)
}

// Function to initialize Swiper carousels
function initializeSwiper() {
  // Initialize Impact Carousel (Before/After)
  const impactCarousel = document.querySelector<HTMLElement>('.impact-carousel')
  if (!impactCarousel) {
    console.warn('Impact carousel element not found')
  } else {
    new Swiper(impactCarousel, {
    modules: [Autoplay, Pagination, Navigation],
    slidesPerView: 1,
    spaceBetween: 30,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
    },
    pagination: {
      el: impactCarousel.querySelector('.swiper-pagination') as HTMLElement,
      clickable: true,
    },
    navigation: {
      nextEl: impactCarousel.querySelector('.swiper-button-next') as HTMLElement,
      prevEl: impactCarousel.querySelector('.swiper-button-prev') as HTMLElement,
    },
    breakpoints: {
      768: {
        slidesPerView: 1,
      },
    },
    })
  }

  // Initialize Companies Carousel
  const companiesCarousel = document.querySelector<HTMLElement>('.companies-carousel')
  if (!companiesCarousel) {
    console.warn('Companies carousel element not found')
  } else {
    new Swiper(companiesCarousel, {
    modules: [Autoplay, Pagination, Navigation],
    slidesPerView: 1,
    spaceBetween: 30,
    loop: true,
    autoplay: {
      delay: 6000,
      disableOnInteraction: false,
    },
    pagination: {
      el: companiesCarousel.querySelector('.swiper-pagination') as HTMLElement,
      clickable: true,
    },
    navigation: {
      nextEl: companiesCarousel.querySelector('.swiper-button-next') as HTMLElement,
      prevEl: companiesCarousel.querySelector('.swiper-button-prev') as HTMLElement,
    },
    breakpoints: {
      768: {
        slidesPerView: 2,
      },
      1024: {
        slidesPerView: 3,
      },
    },
    })
  }

  // Initialize Case Studies Carousel
  const caseStudiesCarousel = document.querySelector<HTMLElement>('.case-studies-carousel')
  if (!caseStudiesCarousel) {
    console.warn('Case studies carousel element not found')
  } else {
    new Swiper(caseStudiesCarousel, {
    modules: [Autoplay, Pagination, Navigation],
    slidesPerView: 1,
    spaceBetween: 30,
    loop: true,
    autoplay: {
      delay: 7000,
      disableOnInteraction: false,
    },
    pagination: {
      el: caseStudiesCarousel.querySelector('.swiper-pagination') as HTMLElement,
      clickable: true,
    },
    navigation: {
      nextEl: caseStudiesCarousel.querySelector('.swiper-button-next') as HTMLElement,
      prevEl: caseStudiesCarousel.querySelector('.swiper-button-prev') as HTMLElement,
    },
    breakpoints: {
      768: {
        slidesPerView: 2,
      },
      1024: {
        slidesPerView: 3,
      },
    },
    })
  }

  // Smooth scrolling for anchor links
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e: Event) => {
      e.preventDefault()
      const href = anchor.getAttribute('href')
      if (href) {
        const target = document.querySelector(href)
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          })
        }
      }
    })
  })
}

// Initialize when DOM is ready (handles both cases: already loaded or loading)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeSwiper)
} else {
  // DOM is already loaded, use requestAnimationFrame to ensure rendering is complete
  requestAnimationFrame(() => {
    initializeSwiper()
  })
}
