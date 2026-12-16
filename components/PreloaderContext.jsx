'use client'
import { createContext, useContext, useState, useEffect } from 'react'

const PreloaderContext = createContext({
  alreadyShown: false,
  checked: false,
  markShown: () => {},
})

// `enabled` is false when the light preloader is in use (lib/preloaderConfig.js):
// the animated intro never runs, so everything that waits on it starts as "shown".
export function PreloaderProvider({ children, enabled = true }) {
  const [alreadyShown, setAlreadyShown] = useState(!enabled)
  const [checked, setChecked] = useState(!enabled)

  useEffect(() => {
    if (!enabled) return
    setAlreadyShown(sessionStorage.getItem('preloaderShown') === 'true')
    setChecked(true)
  }, [enabled])

  const markShown = () => {
    sessionStorage.setItem('preloaderShown', 'true')
    document.documentElement.classList.remove('preloader-active')
    document.documentElement.classList.add('preloader-done')
    setAlreadyShown(true)
  }

  return (
    <PreloaderContext.Provider value={{ alreadyShown, checked, markShown }}>
      {children}
    </PreloaderContext.Provider>
  )
}

export const usePreloader = () => useContext(PreloaderContext)

export default PreloaderProvider
