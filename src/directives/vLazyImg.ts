import type { Directive } from 'vue'

const vLazyImg: Directive<HTMLImageElement, string> = {
  mounted(el, binding) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.src = binding.value
            el.onload = () => el.classList.add('loaded')
            el.onerror = () => {
              el.src = '/no-poster.svg'
              el.classList.add('loaded')
            }
            observer.unobserve(el)
          }
        })
      },
      { rootMargin: '200px' },
    )

    observer.observe(el)
    ;(el as HTMLImageElement & { _observer?: IntersectionObserver })._observer = observer
  },

  updated(el, binding) {
    if (binding.value !== binding.oldValue) {
      el.src = binding.value
    }
  },

  unmounted(el) {
    const obs = (el as HTMLImageElement & { _observer?: IntersectionObserver })._observer
    if (obs) obs.disconnect()
  },
}

export default vLazyImg
