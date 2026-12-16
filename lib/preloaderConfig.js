// Which preloader the site uses.
//
//  'light'    -> components/LightPreloader.jsx
//                CSS-only spinner, no GSAP, no video, no progress. It covers the page
//                only while the page's assets load (until the window "load" event).
//
//  'animated' -> components/Preloader.jsx
//                The original GSAP + video intro, unchanged. Switch back to it by
//                setting this to 'animated'.
export const PRELOADER = 'light'
