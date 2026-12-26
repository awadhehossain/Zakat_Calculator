// Set theme and language before first paint so nothing flashes.
;(function () {
  var s = {}
  try {
    s = JSON.parse(localStorage.getItem('zakat-settings') || '{}').state || {}
  } catch (e) {}
  var dark = s.mode ? s.mode === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  var root = document.documentElement
  root.dataset.mode = dark ? 'dark' : 'light'
  root.lang = s.lang === 'en' ? 'en' : 'bn'
})()
