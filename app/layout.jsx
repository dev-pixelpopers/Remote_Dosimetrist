import './globals.css'
import PreloaderProvider from '@/components/PreloaderContext'
import Preloader from '@/components/Preloader'
import LightPreloader from '@/components/LightPreloader'
import { PRELOADER } from '@/lib/preloaderConfig'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import DeferredPopup from '@/components/DeferredPopup'
import HashScrollAnchor from '@/components/HashScrollAnchor'
import Script from "next/script";
import { Montserrat } from 'next/font/google'

const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-montserrat',
  preload: true,
  adjustFontFallback: true,
  weight: ['400', '500', '600', '700', '800', '900'],
})

// See lib/preloaderConfig.js. The animated (GSAP + video) preloader is kept intact
// and can be switched back on there.
const useAnimatedPreloader = PRELOADER === 'animated'

const schema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Remote Dosimetrist",
  "url": process.env.NEXT_PUBLIC_SITE_URL,
  "inLanguage": "en",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={montserrat.variable} suppressHydrationWarning>
      <head>
        <meta name="google-site-verification" content="7_n7SeloGYX-tn3PCX6tDGelNFJxobTu6ChgyLQJC88" />
        {/* Google Tag Manager. GTM-M5C8BSRH already contains the GA4 Google tag
            (G-TD9VV5JEXC), so gtag.js is not loaded separately any more: doing both
            sent every page view twice. GTM starts on the visitor's first scroll,
            tap, click or key press, or 5s after the page has loaded, so it no
            longer competes with the page itself while it loads. */}
        <Script id="gtm" strategy="afterInteractive">
          {`
    (function () {
      var started = false;
      var events = ['scroll', 'pointerdown', 'keydown', 'touchstart', 'mousemove'];
      function start() {
        if (started) return;
        started = true;
        events.forEach(function (e) { window.removeEventListener(e, start); });
        (function(w,d,s,l,i){
          w[l]=w[l]||[];
          w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});
          var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),
          dl=l!='dataLayer'?'&l='+l:'';
          j.async=true;
          j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
          f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','GTM-M5C8BSRH');
      }
      events.forEach(function (e) { window.addEventListener(e, start, { passive: true }); });
      function startLater() { setTimeout(start, 5000); }
      if (document.readyState === 'complete') startLater();
      else window.addEventListener('load', startLater);
    })();
  `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema),
          }}
        />
        {useAnimatedPreloader ? (
          <>
            <script
              dangerouslySetInnerHTML={{
                __html: `try{document.documentElement.classList.add(sessionStorage.getItem('preloaderShown')==='true'?'preloader-done':'preloader-active')}catch(e){}`,
              }}
            />
            <noscript>
              <style>{`#site-preloader{display:none}`}</style>
            </noscript>
          </>
        ) : (
          <>
            {/* Light preloader: hide it as soon as every asset has loaded. */}
            <script
              dangerouslySetInnerHTML={{
                __html: `(function(){var d=document.documentElement;function h(){d.classList.add('light-preloader-done')}if(document.readyState==='complete'){h()}else{window.addEventListener('load',h)}})()`,
              }}
            />
            <noscript>
              <style>{`#light-preloader{display:none}`}</style>
            </noscript>
          </>
        )}
      </head>
      <body>
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-M5C8BSRH"
          height="0" width="0" style={{ display: "none", visibility: "hidden" }}></iframe></noscript>
        <PreloaderProvider enabled={useAnimatedPreloader}>
          {useAnimatedPreloader ? <Preloader /> : <LightPreloader />}
          <Header />
          <DeferredPopup />
          <HashScrollAnchor />
          {children}
          <Footer />
        </PreloaderProvider>
      </body>
    </html>
  )
}
