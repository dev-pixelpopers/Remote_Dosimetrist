// Light preloader: plain server-rendered markup, animated with CSS only (see
// #light-preloader in app/globals.css). No client JS, no GSAP, no progress bar,
// and no absolutely positioned children: the spinner is centred with flexbox.
//
// It is hidden by the inline script in app/layout.jsx, which adds
// html.light-preloader-done on the window "load" event, so it only covers the
// page while assets are loading. Client-side navigations never show it.
export default function LightPreloader() {
  return (
    <div id="light-preloader" aria-hidden="true">
      <span className="light-preloader-spinner" />
    </div>
  )
}
