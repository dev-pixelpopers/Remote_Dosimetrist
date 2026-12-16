// reCAPTCHA v3, loaded on demand.
//
// The script is ~350 KB and was the single biggest piece of JavaScript on page
// load (it blocked the main thread for ~850 ms on mobile). Forms now call
// warmRecaptcha() when a visitor starts filling them in, and getRecaptchaToken()
// on submit loads it if that hasn't happened yet.

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY

let loadingPromise = null

function loadRecaptcha() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('reCAPTCHA can only load in the browser'))
  }

  if (!loadingPromise) {
    loadingPromise = new Promise((resolve, reject) => {
      const whenReady = () => window.grecaptcha.ready(() => resolve(window.grecaptcha))

      if (window.grecaptcha?.ready) {
        whenReady()
        return
      }

      const script = document.createElement('script')
      script.src = `https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`
      script.async = true
      script.onload = whenReady
      script.onerror = () => {
        loadingPromise = null // allow a retry on the next attempt
        reject(new Error('reCAPTCHA failed to load'))
      }
      document.body.appendChild(script)
    })
  }

  return loadingPromise
}

// Start loading in the background (e.g. on the form's first focus).
export function warmRecaptcha() {
  loadRecaptcha().catch(() => {})
}

// Loads reCAPTCHA if needed and returns a token for the given action.
export async function getRecaptchaToken(action) {
  const grecaptcha = await loadRecaptcha()
  return grecaptcha.execute(SITE_KEY, { action })
}
