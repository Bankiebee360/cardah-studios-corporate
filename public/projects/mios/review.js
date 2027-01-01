// Only fade new panels. Keep adjacent edges flush and native scrolling untouched.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      reveal.unobserve(entry.target)
      if (entry.boundingClientRect.top > innerHeight * .45) {
        entry.target.classList.add('entering')
      }
    }
  })
  document.querySelectorAll('body > img:not(:first-child)').forEach(panel => reveal.observe(panel))
}
