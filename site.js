const one = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
one('.menu').onclick = (e) => e.currentTarget.setAttribute('aria-expanded', one('nav').classList.toggle('open'))
const dialog = one('dialog')
function watch(src) {
  if (!src) return
  const video = /\.(mp4|webm)$/i.test(src)
  const el = document.createElement(video ? 'video' : 'img')
  el.src = src
  if (video) {
    el.controls = true
    el.autoplay = true
    el.playsInline = true
  }
  dialog.querySelector('div').replaceChildren(el)
  dialog.showModal()
}
dialog.onclick = (e) => {
  if (e.target.matches('button,dialog')) dialog.close()
}
dialog.onclose = () => dialog.querySelector('div').replaceChildren()
for (const b of all('[data-watch]')) b.onclick = () => watch(b.dataset.watch)
// Play only the visible experiment. Respect an explicit pause and reduced motion settings.
for (const deck of all('.experiments')) {
  const panels = [...deck.querySelectorAll('figure')]
  const choices = [...deck.querySelectorAll('[data-choice]')]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let current = panels[0],
    resume = !motion.matches && !navigator.connection?.saveData,
    inView = false
  const sync = () => {
    const video = current.querySelector('video')
    if (!video) return
    if (!inView || document.hidden) {
      if (!video.paused) {
        resume = video.muted
        video.pause()
      }
    } else if (resume) {
      resume = false
      video.play().catch(() => {}) // Browsers may require the native play button.
    }
  }
  choices.forEach((button, i) => {
    button.onclick = () => {
      if (panels[i] !== current) {
        current.querySelector('video')?.pause()
        current.hidden = true
        current = panels[i]
        current.hidden = false
        choices.forEach((item) => item.setAttribute('aria-pressed', item === button))
      }
      const video = current.querySelector('video')
      if (video) {
        resume = false
        video.play().catch(() => {})
      }
    }
  })
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.35
        sync()
      },
      { threshold: [0, 0.35] },
    ).observe(deck.querySelector('.film-list'))
    document.addEventListener('visibilitychange', sync)
  }
}
for (const b of all('[data-dir]'))
  b.onclick = () => {
    const items = [...b.parentNode.querySelectorAll(':scope > div')]
    const i = items.findIndex((x) => !x.hidden)
    items[i].querySelector('video')?.pause()
    items[i].hidden = true
    items[(i + Number(b.dataset.dir) + items.length) % items.length].hidden = false
  }
if (one('.filters'))
  one('.filters').oninput = () => {
    const q = one('.filters input').value.toLowerCase().trim()
    const filters = all('[data-filter]')
    for (const el of all('.paper'))
      el.hidden =
        !el.textContent.toLowerCase().includes(q) ||
        filters.some(
          (f) =>
            f.value &&
            !(f.dataset.filter === 'topic' ? el.dataset.topic.split(',') : [el.dataset[f.dataset.filter]]).includes(
              f.value,
            ),
        )
    one('#empty').hidden = !!one('.paper:not([hidden])')
  }
