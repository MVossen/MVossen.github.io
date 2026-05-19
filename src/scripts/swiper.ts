import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import 'swiper/css/autoplay'
import { Swiper } from 'swiper'
import { Autoplay, Pagination, Navigation } from 'swiper/modules'

// Function to initialize Swiper carousels
export function initializeSwiper() {
    // Initialize Impact Carousel (Before/After)
    const impactHost = document.querySelector<HTMLElement>('.impact-carousel-host')
    const impactCarousel = impactHost?.querySelector<HTMLElement>('.impact-carousel')
    if (!impactHost || !impactCarousel) {
      console.warn('Impact carousel element not found')
    } else {
      new Swiper(impactCarousel, {
      modules: [Autoplay, Pagination, Navigation],
      slidesPerView: 1,
      // With slidesPerView 1, spaceBetween only adds margin between slides and can show a sliver of the next slide at the edge.
      spaceBetween: 0,
      loop: true,
      autoplay: {
        delay: 10000,
        disableOnInteraction: false,
      },
      pagination: {
        el: impactHost.querySelector(
          '.impact-carousel-pagination-wrap .swiper-pagination',
        ) as HTMLElement,
        clickable: true,
      },
      navigation: {
        nextEl: impactHost.querySelector('.swiper-button-next') as HTMLElement,
        prevEl: impactHost.querySelector('.swiper-button-prev') as HTMLElement,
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

    const testimonialsHost = document.querySelector<HTMLElement>('.testimonials-carousel-host')
    const testimonialsCarousel = testimonialsHost?.querySelector<HTMLElement>('.testimonials-carousel')
    if (!testimonialsHost || !testimonialsCarousel) {
      console.warn('Testimonials carousel element not found')
    } else {
      new Swiper(testimonialsCarousel, {
        modules: [Autoplay, Pagination],
        slidesPerView: 1,
        spaceBetween: 0,
        loop: true,
        autoplay: {
          delay: 7000,
          disableOnInteraction: false,
        },
        pagination: {
          el: testimonialsHost.querySelector(
            '.testimonials-carousel-pagination-wrap .swiper-pagination',
          ) as HTMLElement,
          clickable: true,
        },
      })
    }
  }