export function bindMobileFullscreen() {
  const root = document.documentElement
  const request = root.requestFullscreen ?? root.webkitRequestFullscreen
  if (!matchMedia('(pointer: coarse)').matches || !request || navigator.standalone ||
      matchMedia('(display-mode: standalone)').matches) return

  let pending = true
  async function enter() {
    if (document.hidden || document.fullscreenElement || document.webkitFullscreenElement) return
    if ((document.fullscreenEnabled ?? document.webkitFullscreenEnabled) === false) return
    pending = false
    try {
      if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' })
      else root.webkitRequestFullscreen()
    } catch {
      // Keep playing in the normal viewport if the browser declines.
    }
  }

  function onFocus() {
    if (document.hidden) return
    pending = true
    if (navigator.userActivation?.isActive) enter()
  }

  window.addEventListener('focus', onFocus)
  window.addEventListener('pageshow', onFocus)
  document.addEventListener('visibilitychange', onFocus)
  // Run after the button handler so starting audio gets the same tap first.
  document.addEventListener('click', event => {
    if (pending || event.target.closest('#continue, #start, #film, #next, #resume, #replay')) enter()
  })
}
